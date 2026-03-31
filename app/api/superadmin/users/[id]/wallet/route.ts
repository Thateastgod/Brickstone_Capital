export const dynamic = 'force-dynamic';


import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await context.params;
        const body = await request.json();
        const { type, amount, description } = body;
        // type: 'CREDIT' | 'DEBIT'
        // amount: number (positive)
        // description: string (audit reason)

        if (!amount || amount <= 0) {
            return NextResponse.json({ error: 'Invalid amount' }, { status: 400 });
        }

        const user = await prisma.user.findUnique({
            where: { id },
            include: { wallets: true }
        });

        if (!user || !user.wallets[0]) {
            return NextResponse.json({ error: 'User wallet not found' }, { status: 404 });
        }

        const walletId = user.wallets[0].id;
        const finalAmount = type === 'DEBIT' ? -amount : amount;

        // Atomic Transaction: Update Wallet + Create Ledger + Create Audit Log
        await prisma.$transaction([
            prisma.wallet.update({
                where: { id: walletId },
                data: { available_capital: { increment: finalAmount } }
            }),
            prisma.profitLedger.create({
                data: {
                    user_id: id,
                    type: `ADMIN_${type}`, // ADMIN_CREDIT, ADMIN_DEBIT
                    amount: finalAmount, // Store actual signed change
                    investment_id: null, // General adjustment
                }
            }),
            prisma.auditLog.create({
                data: {
                    admin_id: id, // Mock: Using target ID if no session. In prod, use session.user.id
                    action: `WALLET_${type}`,
                    target_resource: 'Wallet',
                    target_id: walletId,
                    details: JSON.stringify({ amount: finalAmount, reason: description }),
                    ip_address: '127.0.0.1'
                }
            })
        ]);

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error('Wallet Adjustment Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
