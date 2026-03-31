import { head } from '@vercel/blob';
import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';

export async function GET(request: Request) {
    try {
        const session = await getSession();
        // Check if session exists and role is SUPER_ADMIN
        const isAdmin = session?.user?.role === 'SUPER_ADMIN';
        
        if (!isAdmin) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const url = searchParams.get('url');

        if (!url) {
            return NextResponse.json({ error: 'Missing document URL' }, { status: 400 });
        }

        // Fetch the file from Vercel Blob using the server-side SDK (which uses BLOB_READ_WRITE_TOKEN)
        // Note: For privacy, we don't just redirect, we proxy the content or generate a signed-like response.
        // Actually, Vercel Blob doesn't have a simple 'fetch' that returns the stream easily without a direct URL.
        // But since we have the token, we can use a standard fetch with the token if needed, 
        // OR we can use the 'head' to check existence and then fetch.
        
        // Fetch the file from Vercel Blob with the read/write token
        const response = await fetch(url, {
            headers: {
                'Authorization': `Bearer ${process.env.BLOB_READ_WRITE_TOKEN}`
            }
        });
        if (!response.ok) {
            return NextResponse.json({ error: 'Failed to fetch document' }, { status: response.status });
        }

        const blob = await response.blob();
        const contentType = response.headers.get('content-type') || 'application/octet-stream';

        return new NextResponse(blob, {
            headers: {
                'Content-Type': contentType,
                'Cache-Control': 'public, max-age=3600',
            },
        });

    } catch (error: any) {
        console.error('Document Proxy Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
