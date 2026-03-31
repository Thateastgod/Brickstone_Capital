
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
    const session = await getSession();
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
            include: {
                referrals: {
                    select: {
                        id: true,
                        username: true,
                        created_at: true,
                        kycStatus: true
                    },
                    orderBy: { created_at: 'desc' }
                }
            }
        });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const referrals = user.referrals.map(ref => ({
            id: ref.id,
            username: ref.username,
            joinedAt: ref.created_at,
            status: ref.kycStatus === 'VERIFIED' ? 'Verified' : 'Pending'
        }));

        const stats = {
            totalReferrals: referrals.length,
            activeReferrals: referrals.filter(r => r.status === 'Verified').length,
            totalEarned: referrals.length * 50 // Mock earnings: $50 per referral
        };

        return NextResponse.json({
            referralCode: user.referral_code,
            stats,
            referrals
        });

    } catch (error) {
        console.error('Affiliate API Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
