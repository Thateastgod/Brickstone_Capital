export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

// GET: List all tickets for the user
export async function GET() {
    const session = await getSession();
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const tickets = await prisma.ticket.findMany({
            where: { user_id: session.user.id },
            orderBy: { created_at: 'desc' },
        });

        return NextResponse.json({ tickets });
    } catch (error) {
        console.error('Fetch tickets error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// POST: Create a new ticket
export async function POST(request: Request) {
    const session = await getSession();
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { subject, message } = await request.json();

        if (!subject || !message) {
            return NextResponse.json(
                { error: 'Subject and message are required' },
                { status: 400 }
            );
        }

        const ticket = await prisma.ticket.create({
            data: {
                user_id: session.user.id,
                subject,
                message,
                status: 'OPEN',
            },
        });

        return NextResponse.json({ ticket });
    } catch (error) {
        console.error('Create ticket error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

