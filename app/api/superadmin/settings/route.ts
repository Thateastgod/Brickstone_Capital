export const dynamic = 'force-dynamic';


import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const configs = await prisma.systemConfig.findMany();

        // Convert array of key-values to a single object
        const configMap: Record<string, any> = {};
        configs.forEach(cfg => {
            try {
                configMap[cfg.key] = JSON.parse(cfg.value);
            } catch {
                configMap[cfg.key] = cfg.value;
            }
        });

        // Default values if not present
        const defaults = {
            maintenance_mode: false,
            allow_registrations: true,
            withdrawal_fee_percent: 0.5,
            min_deposit_amount: 1000,
            support_email: 'support@brickstone.com'
        };

        return NextResponse.json({ config: { ...defaults, ...configMap } });

    } catch (error) {
        console.error('Admin Settings API Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();

        // Upsert each key-value pair
        const updates = Object.entries(body).map(([key, value]) => {
            return prisma.systemConfig.upsert({
                where: { key },
                update: {
                    value: JSON.stringify(value),
                    updated_by: 'ADMIN', // Should be from session
                    updated_at: new Date()
                },
                create: {
                    key,
                    value: JSON.stringify(value),
                    updated_by: 'ADMIN'
                }
            });
        });

        await prisma.$transaction(updates);

        // Audit Log
        await prisma.auditLog.create({
            data: {
                admin_id: 'auto-system-id', // Placeholder
                action: 'UPDATE_SYSTEM_CONFIG',
                target_resource: 'System',
                details: JSON.stringify(body)
            }
        });

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error('Update Settings Error:', error);
        return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
    }
}

