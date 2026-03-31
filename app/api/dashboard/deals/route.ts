export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET() {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const deals = await prisma.deal.findMany({
            where: {
                status: {
                    in: ['OPEN', 'RUNNING', 'RETURNING']
                }
            },
            include: {
                investments: {
                    select: {
                        invested_amount: true,
                        user_id: true
                    }
                }
            },
            orderBy: {
                created_at: 'desc'
            }
        });

        const formattedDeals = deals.map(deal => {
            const totalFunded = deal.investments.reduce((sum, inv) => sum + inv.invested_amount, 0);
            const userInvested = deal.investments
                .filter(inv => inv.user_id === session.user.id)
                .reduce((sum, inv) => sum + inv.invested_amount, 0);

            let progress = deal.funding_target > 0 ? (totalFunded / deal.funding_target) * 100 : 0;
            
            // If deal is in database as RETURNING, or it has hit its target progress
            const isFullyFunded = progress >= 100 || deal.status === 'RETURNING';
            
            if (isFullyFunded) {
                progress = 100;
            }

            // Ensure tiny progress is visible (e.g., 0.1 instead of 0)
            const displayProgress = Number(progress.toFixed(1));

            // Determine accent color
            const accentColor = deal.category === 'LAND_DEV' || deal.category === 'FIX_AND_FLIP' ? 'red' : 'blue';

            // Logic: 
            // 1. If fully funded, status is ALWAYS 'Returning' (mapped for frontend)
            // 2. If not fully funded, status is 'Open'
            const displayStatus = isFullyFunded ? 'Returning' : 'Open';

            return {
                id: deal.id,
                title: deal.name,
                category: deal.category,
                location: 'USA',
                duration: deal.duration || '12-18 Months',
                roi: deal.base_roi,
                fundingGoal: deal.funding_target,
                minimum: deal.min_investment,
                funded: Math.min(displayProgress, 100),
                totalRaised: totalFunded,
                accentColor: accentColor,
                status: displayStatus,
                image_url: deal.image_url,
                userInvestedAmount: userInvested,
                isFullyFunded: isFullyFunded // Helper for filtering
            };
        }).filter(deal => {
            // "for others when the funding objective has been met, the deal just disappears"
            if (deal.isFullyFunded && deal.userInvestedAmount === 0) {
                return false;
            }
            return true;
        });

        return NextResponse.json({ deals: formattedDeals });

    } catch (error) {
        console.error('User Deals API Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
