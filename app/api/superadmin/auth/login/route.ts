export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { createSession } from '@/lib/auth';

export async function POST(request: Request) {
    try {
        const { email, password } = await request.json();

        if (!email || !password) {
            return NextResponse.json({ error: 'Missing credentials' }, { status: 400 });
        }

        console.log('Login attempt for:', email);

        const user = await prisma.user.findUnique({
            where: { email }
        });

        if (!user) {
            console.log('User not found:', email);
            return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
        }

        console.log('User found, Role:', user.role);

        // 1. Check if user has Admin/Staff Role
        const isAdmin = user.role === 'SUPER_ADMIN' || user.role === 'ADMIN' || user.role === 'OFFICER' || user.role === 'COMPLIANCE';
        
        if (!isAdmin) {
            console.log('Role denied: USER cannot access admin portal');
            return NextResponse.json({ error: 'Access Denied' }, { status: 403 });
        }

        // 2. Verify Password
        const validPassword = await bcrypt.compare(password, user.password_hash);
        console.log('Password comparison result:', validPassword);

        if (!validPassword) {
            console.log('Authentication failed: Invalid password for', email);
            return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
        }

        // 3. Create Session
        await createSession({
            id: user.id,
            email: user.email,
            username: user.username,
            investorId: user.investor_id,
            role: user.role
        });

        // 4. Create Audit Log for Login
        await prisma.auditLog.create({
            data: {
                admin_id: user.id,
                action: 'ADMIN_LOGIN',
                target_resource: 'System',
                details: JSON.stringify({ ip: 'dynamic', userAgent: 'Browser' }),
            }
        });

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error('Admin Login Error:', error);
        return NextResponse.json({ error: 'Server Error' }, { status: 500 });
    }
}
