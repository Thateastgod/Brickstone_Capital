export const dynamic = 'force-dynamic';


import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createSession } from '@/lib/auth';

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
    try {
        // In a real app, verify the requester is a SUPER_ADMIN via session/middleware

        const { id } = await context.params;

        const user = await prisma.user.findUnique({
            where: { id }
        });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // Create a session for this user (Impersonation)
        const sessionPayload = {
            username: user.username,
            investorId: user.investor_id,
            email: user.email,
            id: user.id,
            role: user.role
        };

        await createSession(sessionPayload);

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error('Impersonation Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
