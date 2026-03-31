export const dynamic = 'force-dynamic';


import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth'; // Assuming we have this or similar to get current admin

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await context.params;
        const body = await request.json();
        const { action, reason, value } = body;
        // action: 'freeze', 'suspend', 'lock_withdrawal', 'lock_investing'
        // value: boolean (true to enable restriction, false to disable)

        // Mock Admin ID (In real app, get from session)
        // const session = await getSession();
        // const adminId = session?.user?.id;
        const adminId = 'cm6j8x6a00000dummyadminid';

        const updateData: any = {};

        if (action === 'freeze') updateData.account_status = value ? 'FROZEN' : 'ACTIVE';
        if (action === 'suspend') updateData.account_status = value ? 'SUSPENDED' : 'ACTIVE';
        if (action === 'lock_withdrawal') updateData.withdrawal_locked = value;
        if (action === 'lock_investing') updateData.investing_locked = value;

        // Perform Update
        await prisma.user.update({
            where: { id },
            data: updateData
        });

        // Create Audit Log
        // Find super admin to link (if mock ID implies a real user, ensure it exists or use findFirst for fallback)
        const superAdmin = await prisma.user.findFirst({ where: { role: 'SUPER_ADMIN' } });

        await prisma.auditLog.create({
            data: {
                admin_id: superAdmin?.id || id, // Fallback to modified user if no admin found (shouldn't happen in prod)
                action: action.toUpperCase(),
                target_resource: 'User',
                target_id: id,
                details: JSON.stringify({ reason, newValue: value }),
                ip_address: '127.0.0.1' // Mock IP
            }
        });

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error('Action Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
