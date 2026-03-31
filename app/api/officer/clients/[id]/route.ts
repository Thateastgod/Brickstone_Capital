export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { decrypt } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await context.params;
        const sessionCookie = (await cookies()).get('session')?.value;
        if (!sessionCookie) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const session = await decrypt(sessionCookie);
        if (!session || !session.user || session.user.role !== 'OFFICER') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const officerId = session.user.id;

        // Ensure this client actually belongs to the officer
        const client = await prisma.user.findFirst({
            where: { 
                id: id,
                account_officer_id: officerId
            },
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
                phone: true,
                created_at: true,
                wallets: {
                    select: {
                        available_capital: true,
                        currency: true
                    }
                }
            }
        });

        if (!client) {
            return NextResponse.json({ error: 'Client not found or unassigned' }, { status: 404 });
        }

        const primaryWallet = client.wallets[0] || { available_capital: 0, currency: 'USD' };
        
        return NextResponse.json({ 
            client: {
                ...client,
                total_balance: primaryWallet.available_capital,
                currency: primaryWallet.currency
            }
        });

    } catch (error) {
        console.error('Officer Fetch Client Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
