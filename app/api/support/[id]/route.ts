export const dynamic = 'force-dynamic';


import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

// GET: Fetch ticket details and messages for the user
export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await context.params;
        const ticket = await prisma.ticket.findUnique({
            where: { id },
            include: {
                messages: {
                    include: {
                        sender: {
                            select: {
                                id: true,
                                username: true,
                                role: true
                            }
                        }
                    },
                    orderBy: {
                        created_at: 'asc'
                    }
                }
            }
        });

        if (!ticket) {
            return NextResponse.json({ error: 'Ticket not found' }, { status: 404 });
        }

        // Security check: Ensure the ticket belongs to the user
        if (ticket.user_id !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        return NextResponse.json({ ticket });
    } catch (error) {
        console.error('Fetch Ticket Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

// POST: User reply to ticket
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await context.params;
        const { message } = await request.json();

        // 1. Verify ownership first
        const ticket = await prisma.ticket.findUnique({
            where: { id },
            select: { user_id: true }
        });

        if (!ticket) {
            return NextResponse.json({ error: 'Ticket not found' }, { status: 404 });
        }

        if (ticket.user_id !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        // 2. Create the message
        const ticketMessage = await prisma.ticketMessage.create({
            data: {
                ticket_id: id,
                sender_id: session.user.id,
                message: message
            },
            include: {
                sender: {
                    select: {
                        id: true,
                        username: true,
                        role: true
                    }
                }
            }
        });

        // 3. Update ticket status (e.g. if it was closed, maybe re-open or keep as open)
        // Usually if a user replies, we might want to ensure it's OPEN
        await prisma.ticket.update({
            where: { id },
            data: { status: 'OPEN' }
        });

        return NextResponse.json({ message: ticketMessage });
    } catch (error) {
        console.error('Reply Ticket Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
