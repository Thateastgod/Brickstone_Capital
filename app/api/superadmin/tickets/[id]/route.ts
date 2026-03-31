export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { sendTicketReplyNotification } from '@/lib/email';

// GET: Fetch ticket details and messages
export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await context.params;
        console.log('Fetching ticket with ID:', id);
        const ticket = await prisma.ticket.findUnique({
            where: { id },
            include: {
                user: {
                    select: {
                        id: true,
                        username: true,
                        first_name: true,
                        last_name: true,
                        email: true
                    }
                },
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

        return NextResponse.json({ ticket });
    } catch (error) {
        console.error('Fetch Ticket Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

// POST: Reply to ticket
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await context.params;
        const body = await request.json();

        // 1. Create the message
        const message = await prisma.ticketMessage.create({
            data: {
                ticket_id: id,
                sender_id: session.user.id,
                message: body.message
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

        // 2. Update ticket status if provided (e.g. close ticket)
        if (body.status) {
            await prisma.ticket.update({
                where: { id },
                data: { status: body.status }
            });
        } else if (session.user.role !== 'USER') {
            // Auto-set to IN_PROGRESS if admin replies
            await prisma.ticket.update({
                where: { id },
                data: { status: 'IN_PROGRESS' }
            });
        }

        // 3. Send email notification to the ticket owner if admin/support is replying
        if (session.user.role !== 'USER') {
            const ticket = await prisma.ticket.findUnique({
                where: { id },
                include: {
                    user: {
                        select: { email: true, username: true }
                    }
                }
            });

            if (ticket && ticket.user) {
                sendTicketReplyNotification(ticket.user.email, ticket.user.username, ticket.subject)
                    .catch(err => console.error('Failed to send ticket reply notification:', err));
            }
        }

        return NextResponse.json({ message });
    } catch (error) {
        console.error('Reply Ticket Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
