export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';

import { prisma } from '@/lib/prisma';

export async function GET() {
    const session = await getSession();
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: {
            id: true,
            username: true,
            email: true,
            investor_id: true,
            kycStatus: true,
            kyc_document_url: true,
            kyc_document_type: true,
            twoFactorEnabled: true,
            document_delivery_method: true,
            created_at: true,
            first_name: true,
            last_name: true,
            phone: true,
            date_of_birth: true,
            country: true,
            address_street: true,
            address_city: true,
            address_state: true,
            address_zip: true,
            contract_status: true,
            signed_contract_url: true,
            account_officer: {
                select: {
                    id: true,
                    username: true,
                    email: true,
                    first_name: true,
                    last_name: true,
                    phone: true
                }
            }
        },
    });

    if (!user) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json(user);
}
