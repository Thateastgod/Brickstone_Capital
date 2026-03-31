export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET() {
    try {
        const session = await getSession();
        if (!session || !session.user || (session.user.role !== 'SUPER_ADMIN' && session.user.role !== 'COMPLIANCE')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Fetch users who have some compliance activity
        const users = await prisma.user.findMany({
            where: {
                OR: [
                    { kycStatus: { in: ['PENDING', 'VERIFIED', 'REJECTED'] } },
                    { contract_status: { in: ['PENDING_VERIFICATION', 'VERIFIED'] } }
                ]
            },
            orderBy: { updated_at: 'desc' }
        });

        const formattedUsers = users.map(user => ({
            id: user.id,
            name: user.username,
            email: user.email,
            investorId: user.investor_id,
            status: user.kycStatus,
            contractStatus: user.contract_status,
            submittedDate: user.updated_at,
            kycDocumentUrl: user.kyc_document_url,
            kycDocumentType: user.kyc_document_type,
            signedContractUrl: user.signed_contract_url,
            riskScore: 'Low',
            country: user.country || 'N/A',
            deliveryMethod: user.document_delivery_method || 'EMAIL'
        }));

        return NextResponse.json({ users: formattedUsers });

    } catch (error) {
        console.error('Admin Compliance API Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const session = await getSession();
        if (!session || !session.user || (session.user.role !== 'SUPER_ADMIN' && session.user.role !== 'COMPLIANCE')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { userId, action, target = 'KYC', notes } = body;

        if (!userId || !['APPROVE', 'REJECT'].includes(action)) {
            return NextResponse.json({ error: 'Invalid Request' }, { status: 400 });
        }

        let updateData = {};
        let newStatus = '';

        if (target === 'CONTRACT') {
            newStatus = action === 'APPROVE' ? 'VERIFIED' : 'NOT_UPLOADED'; // Rejecting contract resets it
            updateData = { contract_status: newStatus };
        } else {
            newStatus = action === 'APPROVE' ? 'VERIFIED' : 'REJECTED';
            updateData = { kycStatus: newStatus };
        }

        // Update User Status
        await prisma.user.update({
            where: { id: userId },
            data: updateData
        });

        // Log the action
        await prisma.auditLog.create({
            data: {
                admin_id: session.user.id,
                action: `${target}_${action}`,
                target_resource: 'User',
                target_id: userId,
                details: JSON.stringify({ notes }),
            }
        });

        return NextResponse.json({ success: true, status: newStatus });

    } catch (error) {
        console.error('KYC Action Error:', error);
        return NextResponse.json({ error: 'Failed to update status' }, { status: 500 });
    }
}
