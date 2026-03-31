export const dynamic = 'force-dynamic';


import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const tickets = await prisma.ticket.findMany({
            include: {
                user: {
                    select: {
                        id: true,
                        username: true,
                        email: true,
                        investor_id: true
                    }
                }
            },
            orderBy: { created_at: 'desc' }
        });

        const formattedTickets = tickets.map(ticket => ({
            id: ticket.id,
            subject: ticket.subject,
            message: ticket.message,
            status: ticket.status,
            priority: 'Medium', // Placeholder as schema doesn't have priority yet
            createdAt: ticket.created_at,
            user: {
                name: ticket.user.username,
                email: ticket.user.email,
                investorId: ticket.user.investor_id
            }
        }));

        return NextResponse.json({ tickets: formattedTickets });

    } catch (error) {
        console.error('Admin Tickets API Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

