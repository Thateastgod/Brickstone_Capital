export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function POST(request: Request) {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { twoFactorEnabled, requestKyc, documentDeliveryMethod } = body;

        const updateData: any = {};

        if (typeof twoFactorEnabled === 'boolean') {
            updateData.twoFactorEnabled = twoFactorEnabled;
        }

        if (documentDeliveryMethod) {
            updateData.document_delivery_method = documentDeliveryMethod;
        }

        // If user requests KYC verification (flow simulation)
        // we might just set it to PENDING if it was UNVERIFIED
        if (requestKyc) {
            // In a real app, this would check current status, etc.
            // For now, we'll just allow setting it to PENDING if submitting a form
            updateData.kycStatus = 'PENDING';
        }

        if (Object.keys(updateData).length === 0) {
            return NextResponse.json({ error: 'No settings to update' }, { status: 400 });
        }

        const updatedUser = await prisma.user.update({
            where: { id: session.user.id },
            data: updateData,
            select: {
                id: true,
                username: true,
                email: true,
                investor_id: true,
                kycStatus: true,
                twoFactorEnabled: true,
            }
        });

        return NextResponse.json({ ok: true, user: updatedUser });
    } catch (error) {
        console.error('Update settings error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

