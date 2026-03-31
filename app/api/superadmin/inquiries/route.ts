import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
    try {
        // Simple auth check (will use proper admin session in production)
        // const auth = await verifyAuth(request);
        // if (!auth || auth.role !== 'SUPER_ADMIN') {
        //     return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        // }

        const inquiries = await prisma.contactInquiry.findMany({
            orderBy: {
                created_at: 'desc'
            }
        });

        return NextResponse.json(inquiries);
    } catch (error) {
        console.error('Error fetching inquiries:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function PATCH(request: Request) {
    try {
        const { id, status } = await request.json();

        if (!id || !status) {
            return NextResponse.json(
                { error: 'ID and status are required' },
                { status: 400 }
            );
        }

        const inquiry = await prisma.contactInquiry.update({
            where: { id },
            data: { status }
        });

        return NextResponse.json(inquiry);
    } catch (error) {
        console.error('Error updating inquiry:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
