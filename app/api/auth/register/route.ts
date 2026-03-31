export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { createSession } from '@/lib/auth';
import { sendWelcomeEmail } from '@/lib/email';

function generateInvestorId() {
    const digits = '0123456789';
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

    const d1 = digits[Math.floor(Math.random() * digits.length)];
    const d2 = digits[Math.floor(Math.random() * digits.length)];
    const l1 = letters[Math.floor(Math.random() * letters.length)];
    const l2 = letters[Math.floor(Math.random() * letters.length)];
    const d3 = digits[Math.floor(Math.random() * digits.length)];
    const d4 = digits[Math.floor(Math.random() * digits.length)];

    return `${d1}${d2}${l1}${l2}${d3}${d4}`;
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { username, email, password, phone, country, fullName, address, referralCode } = body;

        if (!username || !email || !password) {
            return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
        }

        // Check existing
        const existingUsername = await prisma.user.findFirst({
            where: { username }
        });

        if (existingUsername) {
            return NextResponse.json({ error: 'Username is already taken' }, { status: 409 });
        }

        const existingEmail = await prisma.user.findFirst({
            where: { email }
        });

        if (existingEmail) {
            return NextResponse.json({ error: 'Email is already registered' }, { status: 409 });
        }

        if (phone) {
            const existingPhone = await prisma.user.findFirst({
                where: { phone }
            });
            if (existingPhone) {
                return NextResponse.json({ error: 'Phone number is already in use' }, { status: 409 });
            }
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Generate unique Investor ID
        let investorId = generateInvestorId();
        let isUnique = false;
        while (!isUnique) {
            const check = await prisma.user.findUnique({ where: { investor_id: investorId } });
            if (!check) isUnique = true;
            else investorId = generateInvestorId();
        }

        let first_name = undefined;
        let last_name = undefined;
        if (fullName) {
            const nameParts = fullName.trim().split(' ');
            first_name = nameParts[0];
            last_name = nameParts.length > 1 ? nameParts.slice(1).join(' ') : null;
        }

        let referred_by_id = undefined;
        if (referralCode) {
            const referrer = await prisma.user.findUnique({ where: { referral_code: referralCode } });
            if (referrer) {
                referred_by_id = referrer.id;
            } else {
                return NextResponse.json({ error: 'Invalid referral code' }, { status: 400 });
            }
        }

        // Create User and Wallet
        const user = await prisma.user.create({
            data: {
                username,
                email,
                password_hash: hashedPassword,
                investor_id: investorId,
                first_name,
                last_name,
                phone,
                country,
                address_street: address,
                referred_by_id,
                wallets: {
                    create: {
                        available_capital: 0,
                        currency: 'USD'
                    }
                }
            }
        });

        // Create Session
        const sessionUser = {
            username: user.username,
            investorId: user.investor_id,
            email: user.email,
            id: user.id
        };
        await createSession(sessionUser);

        // Send welcome email
        await sendWelcomeEmail(user.email, user.username);

        return NextResponse.json({ user: sessionUser });

    } catch (error) {
        console.error('Registration error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
