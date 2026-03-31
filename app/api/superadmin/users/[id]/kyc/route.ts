export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendKycStatusNotification } from '@/lib/email';

// POST: Approve or Decline KYC
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await context.params;
        const body = await request.json();
        const { action } = body; // 'VERIFY' or 'DECLINE'

        if (!['VERIFY', 'DECLINE'].includes(action)) {
            return NextResponse.json({ error: 'Invalid action. Must be VERIFY or DECLINE' }, { status: 400 });
        }

        const user = await prisma.user.findUnique({
            where: { id },
            select: { email: true, username: true, kycStatus: true }
        });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const newStatus = action === 'VERIFY' ? 'VERIFIED' : 'UNVERIFIED';

        const updatedUser = await prisma.user.update({
            where: { id },
            data: {
                kycStatus: newStatus,
                // Clear document on decline so they can re-upload
                ...(action === 'DECLINE' ? { kyc_document_type: null, kyc_document_url: null } : {})
            },
            select: {
                kycStatus: true,
                kyc_document_type: true,
                kyc_document_url: true
            }
        });

        // Send email notification
        const isApproved = action === 'VERIFY';
        sendKycStatusNotification(user.email, user.username, isApproved)
            .catch(err => console.error('Failed to send KYC notification email:', err));

        return NextResponse.json({
            success: true,
            message: `KYC ${isApproved ? 'approved' : 'declined'} successfully`,
            user: updatedUser
        });

    } catch (error) {
        console.error('KYC Review Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
