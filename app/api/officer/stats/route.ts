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
            include: {
                wallets: true
            }
        });

        // Calculate simple AUM (Assets Under Management)
        let totalAUM = 0;
        let pendingKycCount = 0;

        assignedUsers.forEach(user => {
            if (user.kycStatus === 'PENDING') pendingKycCount++;
            user.wallets.forEach(wallet => {
                totalAUM += wallet.available_capital;
                // Simplified equivalent assuming all USD for demo stats
            });
        });

        return NextResponse.json({ 
            total_clients: assignedUsers.length,
            aum: totalAUM,
            pending_kyc: pendingKycCount
        });

    } catch (error) {
        console.error('Officer Stats Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

