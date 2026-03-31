export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { decrypt } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function GET() {
    try {
        const sessionCookie = (await cookies()).get('session')?.value;
        if (!sessionCookie) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const session = await decrypt(sessionCookie);
        if (!session || !session.user || session.user.role !== 'OFFICER') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const officerId = session.user.id;

        const assignedUsers = await prisma.user.findMany({
            where: { account_officer_id: officerId },
            select: {
                id: true,
                username: true,
                first_name: true,
                last_name: true,
                email: true,
                investor_id: true,
                kycStatus: true,
                risk_level: true,
                country: true,
                created_at: true,
                wallets: {
                    select: {
                        available_capital: true,
                        currency: true
                    }
                }
            },
            orderBy: { created_at: 'desc' }
        });

        // Format
        const formattedUsers = assignedUsers.map(user => {
            const primaryWallet = user.wallets[0] || { available_capital: 0, currency: 'USD' };
            return {
                ...user,
                total_balance: primaryWallet.available_capital,
                currency: primaryWallet.currency
            };
        });

        return NextResponse.json({ clients: formattedUsers });

    } catch (error) {
        console.error('Officer Clients Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

