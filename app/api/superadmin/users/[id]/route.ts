export const dynamic = 'force-dynamic';


import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await context.params;

        const user = await prisma.user.findUnique({
            where: { id },
            include: {
                wallets: true,
                investments: {
                    include: { deal: true },
                    orderBy: { created_at: 'desc' }
                },
                tickets: { orderBy: { created_at: 'desc' } },
                notes: {
                    include: { author: { select: { username: true } } },
                    orderBy: { created_at: 'desc' }
                },
                audit_logs: {
                    where: { target_resource: 'User', target_id: id },
                    include: { admin: { select: { username: true } } },
                    orderBy: { created_at: 'desc' }
                },
                account_officer: { select: { id: true, username: true } }
            }
        });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        return NextResponse.json({ user });

    } catch (error) {
        console.error('Fetch User Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

// Full Profile Edit
export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await context.params;
        const body = await request.json();

        // Handle password update separately if provided
        if (body.password) {
            const hashedPassword = await bcrypt.hash(body.password, 10);
            body.password_hash = hashedPassword;
            delete body.password;
        }

        // Whitelist scalar fields for precise updates, stripping out nested relation arrays (tickets, notes, audit_logs)
        const updateData: any = {
            username: body.username,
            email: body.email,
            first_name: body.first_name,
            last_name: body.last_name,
            phone: body.phone,
            country: body.country,
            risk_level: body.risk_level,
            kycStatus: body.kycStatus,
            account_officer_id: body.account_officer_id
        };

        // If password hash was updated earlier
        if (body.password_hash) updateData.password_hash = body.password_hash;
        
        // Remove undefined keys to prevent overriding with undefined
        Object.keys(updateData).forEach(key => updateData[key] === undefined && delete updateData[key]);

        const updatedUser = await prisma.user.update({
            where: { id },
            data: updateData
        });

        return NextResponse.json({ user: updatedUser });

    } catch (error) {
        console.error('Update User Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
