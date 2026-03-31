export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET() {
    const session = await getSession();
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;

    try {
        const investments = await prisma.investment.findMany({
            where: {
                user_id: userId,
                is_active: true
            },
            include: {
                deal: {
                    include: {
                        investments: {
                            select: {
                                invested_amount: true
                            }
                        }
                    }
                }
            },
            orderBy: { updated_at: 'desc' }
        });

        const holdings = investments.map((inv: any) => {
            const deal = inv.deal;

            // Default values if deal is missing
            let status = 'Open';
            let fundingGoal = 0;
            let roi = 0;
            let timeRemaining = 0;
            let canWithdraw = false;

            if (deal) {
                fundingGoal = deal.funding_target;
                roi = deal.base_roi;

                // Calculate progress
                const totalFunded = deal.investments.reduce((sum: number, inv: any) => sum + inv.invested_amount, 0);
                const progress = deal.funding_target > 0 ? (totalFunded / deal.funding_target) * 100 : 0;
                const isFullyFunded = progress >= 100 || deal.status === 'RETURNING';

                // Map Deal Status to Portfolio Status
                if (isFullyFunded) {
                    status = 'Returning';

                    if (deal.start_date) {
                        const start = new Date(deal.start_date);
                        const now = new Date();
                        const diffTime = Math.abs(now.getTime() - start.getTime());
                        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                        if (diffDays > 30) {
                            status = 'Yielding';
                            canWithdraw = true;
                        }
                    }
                } else {
                    status = 'Open';
                }

                // Calculate Time Remaining
                // Logic: Count down from when the project start_date (kick-off) is set.
                // If it hasn't kicked off yet, show the full duration.
                const projectDurationDays = (deal as any).duration_days || 365;
                
                if (deal.start_date) {
                    const kickOffDate = new Date(deal.start_date);
                    const investmentEndDate = new Date(kickOffDate);
                    investmentEndDate.setDate(investmentEndDate.getDate() + projectDurationDays);

                    const now = new Date();
                    const diffTime = investmentEndDate.getTime() - now.getTime();
                    timeRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                    
                    if (timeRemaining < 0) timeRemaining = 0;
                } else {
                    timeRemaining = projectDurationDays;
                }
            } else {
                // Fallback for legacy data
                if (inv.deal_name.includes('Seattle')) status = 'Yielding';
                else if (inv.deal_name.includes('Miami')) status = 'Returning';
            }

            const currValue = inv.invested_amount * (roi / 100);

            return {
                id: inv.id,
                title: deal ? deal.name : inv.deal_name,
                type: (deal ? deal.category : inv.category).replace(/_/g, ' ').replace('AND', '&'),
                invested: inv.invested_amount,
                fundingGoal,
                currValue,
                status,
                timeRemaining,
                canWithdraw,
                roi,
                startDate: deal?.start_date || inv.created_at
            };
        });

        return NextResponse.json({ holdings });

    } catch (error) {
        console.error('Portfolio API Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
