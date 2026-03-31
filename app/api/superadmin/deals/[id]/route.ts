export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendNewDealEmail } from '@/lib/email';

// GET: Fetch single deal for editing
export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await context.params;
        const deal = await prisma.deal.findUnique({
            where: { id }
        });

        if (!deal) {
            return NextResponse.json({ error: 'Deal not found' }, { status: 404 });
        }

        return NextResponse.json({ deal });
    } catch (error) {
        console.error('Fetch Deal Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

// PUT: Update deal
export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await context.params;
        const body = await request.json();

        // Get existing deal to check if status is changing to OPEN
        const existingDeal = await prisma.deal.findUnique({ where: { id } });

        const deal = await prisma.deal.update({
            where: { id },
            data: {
                name: body.name,
                description: body.description,
                category: body.category,
                duration: body.duration,
                duration_days: parseInt(body.durationDays) || 365,
                funding_target: parseFloat(body.target),
                min_investment: parseFloat(body.minInvestment),
                base_roi: parseFloat(body.roi),
                status: body.status,
                image_url: body.imageUrl || body.image_url,
                start_date: body.status === 'RETURNING' && !existingDeal?.start_date 
                    ? new Date() 
                    : (body.startDate ? new Date(body.startDate) : existingDeal?.start_date),
                end_date: body.endDate ? new Date(body.endDate) : existingDeal?.end_date
            }
        });

        // If deal just got published (status changed to OPEN), notify all active users
        if (body.status === 'OPEN' && existingDeal && existingDeal.status !== 'OPEN') {
            const users = await prisma.user.findMany({
                where: { role: 'USER', is_active: true },
                select: { email: true }
            });

            // Send emails in background — don't block the response
            Promise.allSettled(
                users.map(user =>
                    sendNewDealEmail(
                        user.email,
                        deal.name,
                        deal.category,
                        deal.base_roi,
                        deal.min_investment,
                        deal.duration || 'TBD'
                    )
                )
            ).then(results => {
                const failed = results.filter(r => r.status === 'rejected').length;
                if (failed > 0) console.warn(`Failed to send ${failed} new deal notification emails.`);
                console.log(`New deal emails sent: ${results.length - failed}/${results.length}`);
            });
        }

        return NextResponse.json({ deal });
    } catch (error) {
        console.error('Update Deal Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

// DELETE: Remove deal
export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await context.params;
        await prisma.deal.delete({ where: { id } });
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Delete Deal Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
