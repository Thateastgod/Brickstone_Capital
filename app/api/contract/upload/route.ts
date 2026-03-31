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
        const file = formData.get('contract') as File;

        if (!file) {
            return NextResponse.json({ error: 'Contract file is required' }, { status: 400 });
        }

        // Validate file type (PDF and Images only)
        const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
        if (!allowedTypes.includes(file.type)) {
            return NextResponse.json({ error: 'Invalid file type. Allowed: PDF, JPG, PNG, WebP' }, { status: 400 });
        }

        // Max 5MB
        if (file.size > 10 * 1024 * 1024) { // Increased to 10MB for larger contracts
            return NextResponse.json({ error: 'File too large. Maximum size: 10MB' }, { status: 400 });
        }

        // Check current contract status
        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: { contract_status: true }
        });

        if (user?.contract_status === 'VERIFIED') {
            return NextResponse.json({ error: 'Your contract is already verified' }, { status: 400 });
        }

        // Upload to Vercel Blob
        const fileName = `contracts/${session.user.id}/${Date.now()}_signed_deed_${file.name.replace(/\s+/g, '_')}`;
        const blob = await put(fileName, file, {
            access: 'public',
        });

        // Update user record
        const updatedUser = await prisma.user.update({
            where: { id: session.user.id },
            data: {
                signed_contract_url: blob.url,
                contract_status: 'PENDING_VERIFICATION'
            },
            select: {
                contract_status: true,
                signed_contract_url: true
            }
        });

        return NextResponse.json({
            success: true,
            message: 'Signed contract uploaded successfully. Our compliance team will review it shortly.',
            user: updatedUser
        });

    } catch (error) {
        console.error('Contract Upload Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
