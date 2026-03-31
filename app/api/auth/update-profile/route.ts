import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function POST(request: Request) {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const {
            first_name,
            last_name,
            phone,
            date_of_birth,
            country,
            address_street,
            address_city,
            address_state,
            address_zip
        } = body;

        // Simple validation: ensure we are only updating allowed fields
        const updateData: any = {};
        if (first_name !== undefined) updateData.first_name = first_name;
        if (last_name !== undefined) updateData.last_name = last_name;
        if (phone !== undefined) updateData.phone = phone;
        if (date_of_birth !== undefined) updateData.date_of_birth = date_of_birth ? new Date(date_of_birth) : null;
        if (country !== undefined) updateData.country = country;
        if (address_street !== undefined) updateData.address_street = address_street;
        if (address_city !== undefined) updateData.address_city = address_city;
        if (address_state !== undefined) updateData.address_state = address_state;
        if (address_zip !== undefined) updateData.address_zip = address_zip;

        if (Object.keys(updateData).length === 0) {
            return NextResponse.json({ error: 'No data provided' }, { status: 400 });
        }

        const updatedUser = await prisma.user.update({
            where: { id: session.user.id },
            data: updateData,
        });

        return NextResponse.json({
            message: 'Profile updated successfully',
            user: {
                id: updatedUser.id,
                first_name: updatedUser.first_name,
                last_name: updatedUser.last_name,
                kycStatus: updatedUser.kycStatus
            }
        });

    } catch (error: any) {
        console.error('Update Profile API Error:', error);
        return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
    }
}
