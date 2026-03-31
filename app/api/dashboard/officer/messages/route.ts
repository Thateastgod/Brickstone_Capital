export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { decrypt } from '@/lib/auth';
import { cookies } from 'next/headers';

// GET all messages between the User and their assigned Officer
export async function GET() {
    try {
        const sessionCookie = (await cookies()).get('session')?.value;
        if (!sessionCookie) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const session = await decrypt(sessionCookie);
        if (!session || !session.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const userId = session.user.id;

        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { account_officer_id: true }
        });

        if (!user || !user.account_officer_id) {
            return NextResponse.json({ messages: [] }); // No officer assigned yet
        }

        const officerId = user.account_officer_id;

        const messages = await prisma.officerMessage.findMany({
            where: {
                OR: [
                    { sender_id: userId, receiver_id: officerId },
                    { sender_id: officerId, receiver_id: userId }
                ]
            },
            orderBy: { created_at: 'asc' }
        });

        return NextResponse.json({ messages, officerId });
    } catch (error: any) {
        console.error('User Fetch Messages Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

// POST a new message from User to Officer
export async function POST(request: Request) {
    try {
        const sessionCookie = (await cookies()).get('session')?.value;
        if (!sessionCookie) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const session = await decrypt(sessionCookie);
        if (!session || !session.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const userId = session.user.id;
        const body = await request.json();

        if (!body.content || typeof body.content !== 'string') {
            return NextResponse.json({ error: 'Invalid message content' }, { status: 400 });
        }

        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { account_officer_id: true }
        });

        if (!user || !user.account_officer_id) {
            return NextResponse.json({ error: 'No active officer assigned' }, { status: 403 });
        }

        const newMessage = await prisma.officerMessage.create({
            data: {
                sender_id: userId,
                receiver_id: user.account_officer_id,
                content: body.content
            }
        });

        return NextResponse.json({ message: newMessage });
    } catch (error: any) {
        console.error('User Send Message Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

