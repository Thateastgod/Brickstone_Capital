export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { put } from '@vercel/blob';

export async function POST(req: Request) {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const formData = await req.formData();
        const file = formData.get('document') as File;
        const documentType = formData.get('documentType') as string;

        if (!file || !documentType) {
            return NextResponse.json({ error: 'Document and document type are required' }, { status: 400 });
        }

        if (!['SSN', 'DRIVERS_LICENSE'].includes(documentType)) {
            return NextResponse.json({ error: 'Invalid document type. Must be SSN or DRIVERS_LICENSE' }, { status: 400 });
        }

        // Validate file type (images and PDFs only)
        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
        if (!allowedTypes.includes(file.type)) {
            return NextResponse.json({ error: 'Invalid file type. Allowed: JPG, PNG, WebP, PDF' }, { status: 400 });
        }

        // Max 5MB
        if (file.size > 5 * 1024 * 1024) {
            return NextResponse.json({ error: 'File too large. Maximum size: 5MB' }, { status: 400 });
        }

        // Check current KYC status
        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: { kycStatus: true }
        });

        if (user?.kycStatus === 'VERIFIED') {
            return NextResponse.json({ error: 'Your KYC is already verified' }, { status: 400 });
        }

        // Upload to Vercel Blob
        const blob = await put(`kyc/${session.user.id}/${Date.now()}_${file.name}`, file, {
            access: 'public',
        });

        // Update user record
        const updatedUser = await prisma.user.update({
            where: { id: session.user.id },
            data: {
                kyc_document_type: documentType,
                kyc_document_url: blob.url,
                kycStatus: 'PENDING'
            },
            select: {
                kycStatus: true,
                kyc_document_type: true
            }
        });

        return NextResponse.json({
            success: true,
            message: 'Document uploaded successfully. Your KYC is now pending review.',
            user: updatedUser
        });

    } catch (error) {
        console.error('KYC Upload Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
