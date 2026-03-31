export const dynamic = 'force-dynamic';


import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
    try {
        const wallets = await prisma.wallet.findMany({
            include: {
                user: {
                    select: {
                        id: true,
                        username: true,
                        email: true,
                        investor_id: true,
                        is_active: true,
                        kycStatus: true
                    }
                }
            },
            orderBy: { available_capital: 'desc' }
        });

        const formattedWallets = wallets.map(wallet => ({
            id: wallet.id,
            userId: wallet.user.id,
            investorId: wallet.user.investor_id,
            username: wallet.user.username,
            kycStatus: wallet.user.kycStatus,
            balance: wallet.available_capital,
            currency: wallet.currency,
            status: wallet.user.is_active ? 'Active' : 'Frozen', // Simplification for now
            lastUpdated: new Date().toISOString() // Placeholder
        }));

        return NextResponse.json({ wallets: formattedWallets });

    } catch (error) {
        console.error('Admin Finance Wallets API Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

