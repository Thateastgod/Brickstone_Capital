export const dynamic = 'force-dynamic';


import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const limit = parseInt(searchParams.get('limit') || '50');

        const logs = await prisma.auditLog.findMany({
            take: limit,
            orderBy: { created_at: 'desc' },
            include: {
                admin: {
                    select: { username: true, email: true }
                }
            }
        });

        const formattedLogs = logs.map(log => ({
            id: log.id,
            action: log.action,
            admin: log.admin.username,
            target: log.target_resource,
            targetId: log.target_id,
            details: log.details,
            ip: log.ip_address,
            timestamp: log.created_at
        }));

        return NextResponse.json({ logs: formattedLogs });

    } catch (error) {
        console.error('Admin Logs API Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

