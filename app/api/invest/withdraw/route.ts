export const dynamic = 'force-dynamic';


import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function POST(req: Request) {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { investmentId } = body;

        if (!investmentId) {
            return NextResponse.json({ error: 'Investment ID is required' }, { status: 400 });
        }

        const userId = session.user.id;

        // Start transaction
        const result = await prisma.$transaction(async (tx: any) => {
            // 1. Fetch Investment with Deal
            const investment = await tx.investment.findUnique({
                where: { id: investmentId },
                include: { deal: true }
            });

            if (!investment) {
                throw new Error('Investment not found');
            }

            if (investment.user_id !== userId) {
                throw new Error('Unauthorized access to investment');
            }

            if (!investment.is_active) {
                throw new Error('Investment is already closed');
            }

            const deal = investment.deal;
            if (!deal) {
                throw new Error('Associated deal not found');
            }

            // 2. Check Eligibility (30 days from start_date)
            // If start_date is null, maybe use created_at or throw error?
            // Assuming start_date is the "kick off".
            const startDate = deal.start_date ? new Date(deal.start_date) : new Date(investment.created_at);
            const now = new Date();

            const diffTime = now.getTime() - startDate.getTime();
            const daysHeld = diffTime / (1000 * 60 * 60 * 24);

            if (daysHeld < 30) {
                throw new Error(`Investment must be held for at least 30 days. Current: ${Math.floor(daysHeld)} days.`);
            }

            // 3. Calculate Financials
            const principal = investment.invested_amount;
            const roi = deal.base_roi || 0;

            // Daily Profit Calculation: Invested * (APY/100) * (Days / 365)
            const grossProfit = principal * (roi / 100) * (daysHeld / 365);

            // Fee: 50% of Profit
            const fee = grossProfit * 0.50;

            // Net Payout
            const netPayout = principal + grossProfit - fee;

            // 4. Update Wallet
            const updatedWallet = await tx.wallet.update({
                where: { user_id: userId },
                data: {
                    available_capital: { increment: netPayout }
                }
            });

            // 5. Close Investment
            const updatedInvestment = await tx.investment.update({
                where: { id: investmentId },
                data: {
                    is_active: false,
                    profit_earned_total: grossProfit - fee // Record the actual realized profit
                }
            });

            // 6. Log (Optional but good)
            // await tx.auditLog.create(...) // Skip for now as per schema constraints/time

            return {
                payout: netPayout,
                profit: grossProfit,
                fee,
                daysHeld
            };
        });

        return NextResponse.json({
            success: true,
            message: 'Withdrawal successful',
            data: result
        });

    } catch (error: any) {
        console.error('Withdrawal Error:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 400 });
    }
}

