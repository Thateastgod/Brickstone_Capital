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
        console.log('Dashboard API: Starting for user', userId);
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                username: true,
                investor_id: true,
                wallets: {
                    select: { available_capital: true }
                }
            }
        });
        console.log('Dashboard API: User found:', !!user);

        if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

        // 1. availableCapital
        const availableCapital = user.wallets[0]?.available_capital || 0;

        // 2. totalReturnsEarned
        // We calculate this from the Investment table to ensure it captures the full lifetime profit
        // (Ledger might only contain recent transactions or be partial in this seeded state)
        // 2. totalReturnsEarned
        // Calculate Gross Profit dynamically for all investments (Active & Closed)
        // Logic: Invested * (ROI / 100) * (Days Held / 365)
        // Only for deals that have started (RETURNING, CLOSED, or explicit start_date)
        const allInvestments = await prisma.investment.findMany({
            where: { user_id: userId },
            include: { deal: true }
        });

        let totalReturnsEarned = 0;

        allInvestments.forEach((inv: any) => {
            const deal = inv.deal;
            if (!deal) {
                // Fallback for legacy
                totalReturnsEarned += inv.profit_earned_total;
                return;
            }

            // Determine if deal has kicked off
            // meaningful statuses: RETURNING (active), CLOSED. 
            // OPEN/RUNNING are usually "funding phase" -> 0 returns? 
            // User script set status to RETURNING for "Yielding".
            // Let's assume returns start if deal.start_date is passed or status is RETURNING/CLOSED

            const isGenerating = deal.status === 'RETURNING' || deal.status === 'CLOSED' || (deal.start_date && new Date(deal.start_date) < new Date());

            if (isGenerating) {
                const startDate = deal.start_date ? new Date(deal.start_date) : new Date(inv.created_at);
                const endDate = (!inv.is_active || deal.status === 'CLOSED') ? new Date(inv.updated_at) : new Date();

                // Ensure endDate >= startDate
                if (endDate >= startDate) {
                    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
                    const daysHeld = diffTime / (1000 * 60 * 60 * 24);

                    const grossProfit = inv.invested_amount * (deal.base_roi / 100) * (daysHeld / 365);
                    totalReturnsEarned += grossProfit;
                }
            }
        });

        // 3. activeInvestmentsCount
        const activeInvestmentsCount = await prisma.investment.count({
            where: {
                user_id: userId,
                is_active: true
            }
        });

        // 4. Calculate Principals
        const investmentsPrincipalAgg = await prisma.investment.aggregate({
            where: { user_id: userId },
            _sum: { invested_amount: true }
        });
        const investedPrincipal = investmentsPrincipalAgg._sum.invested_amount || 0;

        // 5. Total Portfolio Value = Principal + Returns + Cash
        const totalPortfolioValue = investedPrincipal + totalReturnsEarned + availableCapital;

        // 6. YTD Percent calculation
        const currentYear = new Date().getFullYear();
        const startOfYear = new Date(currentYear, 0, 1);

        const ytdProfitAgg = await prisma.profitLedger.aggregate({
            where: {
                user_id: userId,
                type: 'PROFIT_CREDIT',
                occurred_at: {
                    gte: startOfYear
                }
            },
            _sum: { amount: true }
        });
        const ytdProfit = ytdProfitAgg._sum.amount || 0;

        const capitalBase = availableCapital + investedPrincipal;

        let ytdPercent = 0;
        if (capitalBase > 0) {
            ytdPercent = (ytdProfit / capitalBase) * 100;
        }
        ytdPercent = Math.round(ytdPercent * 10) / 10;

        // 7. Asset Distribution
        // Since category is now on the Deal model, we fetch investments with deal info
        console.log('Dashboard API: Fetching investments for distribution');
        // 7. Asset Distribution
        // Group by category directly from Investment table
        const distribution = await prisma.investment.groupBy({
            by: ['category'],
            where: { user_id: userId },
            _sum: { invested_amount: true }
        });

        const assetDistribution = {
            privateEquity: 0,
            fixAndFlip: 0,
            commercial: 0,
            landDev: 0
        };

        distribution.forEach((d: any) => {
            const amt = d._sum.invested_amount || 0;
            const cat = d.category;

            if (cat === 'PRIVATE_EQUITY') assetDistribution.privateEquity += amt;
            else if (cat === 'FIX_AND_FLIP') assetDistribution.fixAndFlip += amt;
            else if (cat === 'COMMERCIAL') assetDistribution.commercial += amt;
            else if (cat === 'LAND_DEV') assetDistribution.landDev += amt;
        });

        return NextResponse.json({
            username: user.username,
            investorId: user.investor_id,
            totalPortfolioValue,
            totalReturnsEarned,
            activeInvestmentsCount,
            availableCapital,
            ytdPercent,
            assetDistribution
        });

    } catch (error: any) {
        console.error('Dashboard Overview Error:', error);
        console.error('Stack:', error?.stack);
        return NextResponse.json({ error: 'Internal Server Error', details: error?.message }, { status: 500 });
    }
}

