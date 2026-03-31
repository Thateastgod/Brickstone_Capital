export const dynamic = 'force-dynamic';


import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const search = searchParams.get('search') || '';
        const role = searchParams.get('role');
        const status = searchParams.get('status'); // 'ACTIVE', 'SUSPENDED', 'FROZEN', 'CLOSED'
        const kyc = searchParams.get('kyc');
        const country = searchParams.get('country');
        const risk = searchParams.get('risk');

        const where: any = {};

        if (search) {
            where.OR = [
                { username: { contains: search } },
                { email: { contains: search } },
                { investor_id: { contains: search } }
            ];
        }

        if (role) where.role = role;
        if (status) where.account_status = status;
        if (kyc) where.kycStatus = kyc;
        if (country) where.country = country;
        if (risk) where.risk_level = risk;

        const users = await prisma.user.findMany({
            where,
            include: {
                wallets: true,
                account_officer: { select: { username: true } },
                _count: {
                    select: { investments: true, tickets: true }
                }
            },
            orderBy: { created_at: 'desc' }
        });

        // Format for table
        const formattedUsers = users.map(user => ({
            id: user.id,
            investorId: user.investor_id,
            name: user.username,
            email: user.email,
            role: user.role,
            kycStatus: user.kycStatus,
            accountStatus: user.account_status,
            riskLevel: user.risk_level,
            country: user.country || 'N/A',
            officer: user.account_officer?.username || 'Unassigned',
            balance: user.wallets[0]?.available_capital || 0,
            joinedAt: user.created_at,
            flags: {
                frozen: user.account_status === 'FROZEN',
                suspended: user.account_status === 'SUSPENDED',
                withdrawalLocked: user.withdrawal_locked,
                investingLocked: user.investing_locked
            },
            counts: {
                investments: user._count.investments,
                tickets: user._count.tickets
            }
        }));

        return NextResponse.json({ users: formattedUsers });

    } catch (error) {
        console.error('Admin Users API Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

