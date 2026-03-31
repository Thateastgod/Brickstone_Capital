export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { decrypt } from '@/lib/auth';
import { cookies } from 'next/headers';
import { sendOfficerMessageNotification } from '@/lib/email';

// GET all messages between the Officer and a specific Client
export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
    try {
        const { id: clientId } = await context.params;
        const sessionCookie = (await cookies()).get('session')?.value;
        if (!sessionCookie) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const session = await decrypt(sessionCookie);
        if (!session || !session.user || session.user.role !== 'OFFICER') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const officerId = session.user.id;

        // Verify the client is assigned to this exact officer
        const checkClient = await prisma.user.findFirst({
            where: { id: clientId, account_officer_id: officerId }
        });

        if (!checkClient) {
            return NextResponse.json({ error: 'Unauthorized or unassigned' }, { status: 403 });
        }

        const messages = await prisma.officerMessage.findMany({
            where: {
                OR: [
                    { sender_id: officerId, receiver_id: clientId },
                    { sender_id: clientId, receiver_id: officerId }
                ]
            },
            orderBy: { created_at: 'asc' }
        });

        // Mark unread messages from client as read
        await prisma.officerMessage.updateMany({
            where: {
                sender_id: clientId,
                receiver_id: officerId,
                read: false
            },
            data: { read: true }
        });

        return NextResponse.json({ messages });
    } catch (error) {
        console.error('Officer Fetch Messages Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

// POST a new message from Officer to Client
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
    try {
        const { id: clientId } = await context.params;
        const sessionCookie = (await cookies()).get('session')?.value;
        if (!sessionCookie) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const session = await decrypt(sessionCookie);
        if (!session || !session.user || session.user.role !== 'OFFICER') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const officerId = session.user.id;
        const body = await request.json();

        if (!body.content || typeof body.content !== 'string') {
            return NextResponse.json({ error: 'Invalid message content' }, { status: 400 });
        }

        // Verify the client is assigned to this exact officer before allowing message mapping
        const checkClient = await prisma.user.findFirst({
            where: { id: clientId, account_officer_id: officerId },
            select: { id: true, email: true, username: true }
        });

        if (!checkClient) {
            return NextResponse.json({ error: 'Unauthorized or unassigned' }, { status: 403 });
        }

        const newMessage = await prisma.officerMessage.create({
            data: {
                sender_id: officerId,
                receiver_id: clientId,
                content: body.content
            }
        });

        // Send email notification to the client in the background
        sendOfficerMessageNotification(checkClient.email, checkClient.username)
            .catch(err => console.error('Failed to send officer message notification:', err));

        return NextResponse.json({ message: newMessage });
    } catch (error) {
        console.error('Officer Send Message Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
