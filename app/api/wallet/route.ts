export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET() {
    const session = await getSession();
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const wallet = await prisma.wallet.findUnique({
            where: { user_id: session.user.id },
            select: {
                available_capital: true,
                currency: true,
            }
        });

        if (!wallet) {
            // Lazy create wallet if it doesn't exist
            const newWallet = await prisma.wallet.create({
                data: {
                    user_id: session.user.id,
                    available_capital: 100000, // Give some default capital for testing
                    currency: 'USD'
                }
            });

            return NextResponse.json({
                available_capital: newWallet.available_capital,
                currency: newWallet.currency,
            });
        }

        return NextResponse.json({
            available_capital: wallet.available_capital,
            currency: wallet.currency,
        });
    } catch (error) {
        console.error('Wallet fetch error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

