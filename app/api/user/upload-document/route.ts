import { put } from '@vercel/blob';
import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma'; // Assuming this exists, or use direct import

export async function POST(request: Request) {
    try {
        const session = await getSession();
        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const formData = await request.formData();
        const file = formData.get('file') as File;
        const type = formData.get('type') as string; // 'KYC' or 'CONTRACT'
        const documentType = formData.get('documentType') as string; // e.g. 'PASSPORT'

        if (!file) {
            return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
        }

        // Limit file size to 10MB
        if (file.size > 10 * 1024 * 1024) {
            return NextResponse.json({ error: 'File size too large (max 10MB)' }, { status: 400 });
        }

        // 1. Upload to Vercel Blob server-side
        const fileName = `${type.toLowerCase()}/${session.user.id}/${Date.now()}_${file.name.replace(/\s+/g, '_')}`;
        
        console.log(`[Upload API] Attempting upload: ${fileName}, size: ${file.size}, type: ${file.type}, access: private`);
        
        const buffer = Buffer.from(await file.arrayBuffer());
        const blob = await put(fileName, buffer, {
            access: 'private',
            addRandomSuffix: true,
            contentType: file.type,
            token: process.env.BLOB_READ_WRITE_TOKEN
        });
        
        console.log(`[Upload API] Success: ${blob.url}`);

        // 2. Update database
        if (type === 'KYC') {
            await prisma.user.update({
                where: { id: session.user.id },
                data: {
                    kyc_document_url: blob.url,
                    kyc_document_type: documentType,
                    kycStatus: 'PENDING'
                }
            });
        } else if (type === 'CONTRACT') {
            await prisma.user.update({
                where: { id: session.user.id },
                data: {
                    signed_contract_url: blob.url,
                    contract_status: 'PENDING_VERIFICATION'
                }
            });
        }

        return NextResponse.json({
            message: 'Document uploaded and submitted successfully',
            url: blob.url
        });

    } catch (error: any) {
        console.error('Server-Side Upload Error:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: 500 }
        );
    }
}
