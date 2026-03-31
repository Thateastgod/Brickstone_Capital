export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { sendInvestmentConfirmationEmail } from '@/lib/email';

export async function POST(req: Request) {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { dealId, amount, paymentType = 'FULL', commitmentAmount } = body;

        if (!dealId || !amount || amount <= 0) {
            return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
        }

        let upfrontDeduction = amount;
        if (paymentType === 'INSTALLMENT') {
            if (!commitmentAmount || commitmentAmount < 500) {
                return NextResponse.json({ error: 'Minimum commitment is $500 for installment plans.' }, { status: 400 });
            }
            if (commitmentAmount >= amount) {
                return NextResponse.json({ error: 'Commitment cannot be greater than or equal to total investment amount.' }, { status: 400 });
            }
            upfrontDeduction = commitmentAmount;
        }

        const userId = session.user.id;

        // Start a transaction
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const result = await prisma.$transaction(async (tx: any) => {
            // 1. Get User Wallet
            const wallet = await tx.wallet.findUnique({
                where: { user_id: userId }
            });

            if (!wallet) {
                throw new Error('Wallet not found');
            }

            if (wallet.available_capital < upfrontDeduction) {
                throw new Error('Insufficient funds');
            }

            // 2. Check Deal (Optional: check if active, if funding target met, etc.)
            const deal = await tx.deal.findUnique({
                where: { id: dealId }
            });

            if (!deal) {
                throw new Error('Deal not found');
            }

            if (deal.status !== 'OPEN' && deal.status !== 'RUNNING') {
                throw new Error('Deal is not open for investment');
            }

            // 3. Deduct from Wallet
            const updatedWallet = await tx.wallet.update({
                where: { user_id: userId },
                data: {
                    available_capital: { decrement: upfrontDeduction }
                }
            });

            // 4. Create Investment
            const investment = await tx.investment.create({
                data: {
                    user_id: userId,
                    deal_id: dealId,
                    deal_name: deal.name,
                    category: deal.category,
                    invested_amount: amount,
                    payment_plan: paymentType,
                    amount_paid: upfrontDeduction,
                    commitment_paid: paymentType === 'INSTALLMENT' ? upfrontDeduction : 0,
                    is_active: true
                }
            });

            // 5. If Installment, create 4 installments
            if (paymentType === 'INSTALLMENT') {
                const remainingBalance = amount - upfrontDeduction;
                const weeklyAmount = remainingBalance / 4;
                
                const installments = [];
                for (let i = 1; i <= 4; i++) {
                    const dueDate = new Date();
                    dueDate.setDate(dueDate.getDate() + (i * 7));
                    
                    installments.push({
                        investment_id: investment.id,
                        amount: weeklyAmount,
                        due_date: dueDate,
                        status: 'PENDING'
                    });
                }
                
                await tx.installment.createMany({
                    data: installments
                });
            }

            // 6. Create Transaction Record
            await tx.transaction.create({
                data: {
                    user_id: userId,
                    type: paymentType === 'INSTALLMENT' ? 'INSTALLMENT_PAYMENT' : 'INVESTMENT',
                    amount: upfrontDeduction,
                    status: 'COMPLETED',
                    description: paymentType === 'INSTALLMENT' ? `Commitment fee for ${deal.name}` : `Full investment in ${deal.name}`
                }
            });

            // 7. Check if deal is now fully funded
            const totalInvested = await tx.investment.aggregate({
                where: { deal_id: dealId },
                _sum: { invested_amount: true }
            });

            const currentTotal = totalInvested._sum.invested_amount || 0;
            if (currentTotal >= deal.funding_target) {
                await tx.deal.update({
                    where: { id: dealId },
                    data: { 
                        status: 'RETURNING',
                        start_date: new Date()
                    }
                });
            }

            return { investment, updatedWallet, deal };
        });

        // Send investment confirmation email in the background
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { email: true, username: true }
        });

        if (user) {
            sendInvestmentConfirmationEmail(
                user.email,
                user.username,
                result.deal.name,
                result.deal.category,
                amount,
                paymentType,
                upfrontDeduction
            ).catch(err => console.error('Failed to send investment confirmation email:', err));
        }

        return NextResponse.json({
            success: true,
            message: 'Investment successful',
            investment: result.investment,
            newBalance: result.updatedWallet.available_capital
        });

    } catch (error: any) {
        console.error('Investment Error:', error);
        const message = error.message || 'Internal Server Error';
        // Return 400 for known logic errors, 500 for others
        const status = message === 'Insufficient funds' || message === 'Deal not found' ? 400 : 500;
        return NextResponse.json({ error: message }, { status });
    }
}
