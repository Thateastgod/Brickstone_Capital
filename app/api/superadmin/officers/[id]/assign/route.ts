export const dynamic = 'force-dynamic';


import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// POST: Assign users to this officer
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await context.params; // Officer ID
        const { userIds } = await request.json(); // Array of User IDs to assign

        if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
            return NextResponse.json({ error: 'Invalid user IDs provided' }, { status: 400 });
        }

        // Verify the officer exists and has the correct role
        const officer = await prisma.user.findUnique({
            where: { id }
        });

        if (!officer || officer.role !== 'OFFICER') {
            return NextResponse.json({ error: 'Officer not found or invalid role' }, { status: 404 });
        }

        // Perform bulk update
        await prisma.user.updateMany({
            where: {
                id: { in: userIds }
            },
            data: {
                account_officer_id: id
            }
        });

        return NextResponse.json({ success: true, count: userIds.length });
    } catch (error) {
        console.error('Assignment Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
