export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const deals = await prisma.deal.findMany({
            include: {
                investments: {
                    select: {
                        invested_amount: true
                    }
                }
            },
            orderBy: { created_at: 'desc' }
        });

        const formattedDeals = deals.map(deal => {
            const totalFunded = deal.investments.reduce((acc, inv) => acc + inv.invested_amount, 0);
            const progress = deal.funding_target > 0 ? (totalFunded / deal.funding_target) * 100 : 0;

            return {
                id: deal.id,
                name: deal.name,
                category: deal.category,
                status: deal.status,
                target: deal.funding_target,
                funded: totalFunded,
                progress: Math.min(progress, 100),
                roi: deal.base_roi,
                minInvestment: deal.min_investment,
                startDate: deal.start_date,
                endDate: deal.end_date
            };
        });

        return NextResponse.json({ deals: formattedDeals });

    } catch (error) {
        console.error('Admin Deals API Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();

        const deal = await prisma.deal.create({
            data: {
                name: body.name,
                description: body.description,
                category: body.category,
                duration: body.duration,
                duration_days: parseInt(body.durationDays) || 365,
                funding_target: parseFloat(body.target),
                min_investment: parseFloat(body.minInvestment),
                base_roi: parseFloat(body.roi),
                status: body.status || 'DRAFT',
                image_url: body.image_url || '/placeholder-property.jpg',
                start_date: body.startDate ? new Date(body.startDate) : null,
                end_date: body.endDate ? new Date(body.endDate) : null
            }
        });

        return NextResponse.json({ deal });
    } catch (error) {
        console.error('Create Deal Error:', error);
        return NextResponse.json({ error: 'Failed to create deal' }, { status: 500 });
    }
}
