export const dynamic = 'force-dynamic';


import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

// GET: List all Account Officers
export async function GET() {
    try {
        const officers = await prisma.user.findMany({
            where: {
                role: 'OFFICER'
            },
            include: {
                _count: {
                    select: { assigned_users: true }
                }
            },
            orderBy: { created_at: 'desc' }
        });

        return NextResponse.json({ officers });
    } catch (error) {
        console.error('Fetch Officers Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

// POST: Create a new Account Officer
export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { username, email, password, first_name, last_name, phone } = body;

        if (!username || !email || !password) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Check if user exists
        const existing = await prisma.user.findFirst({
            where: {
                OR: [{ email }, { username }]
            }
        });

        if (existing) {
            return NextResponse.json({ error: 'User already exists' }, { status: 409 });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        // Generate a random investor ID for internal consistency
        const investorId = 'OFF-' + Math.random().toString(36).substr(2, 6).toUpperCase();

        const officer = await prisma.user.create({
            data: {
                username,
                email,
                password_hash: hashedPassword,
                investor_id: investorId,
                role: 'OFFICER',
                first_name,
                last_name,
                phone,
                wallets: {
                    create: {
                        available_capital: 0,
                        currency: 'USD'
                    }
                }
            }
        });

        return NextResponse.json({ officer });
    } catch (error) {
        console.error('Create Officer Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

