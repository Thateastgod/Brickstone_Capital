import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendContactInquiryEmail } from '@/lib/email';

export async function POST(request: Request) {
    try {
        const { name, email, message } = await request.json();

        if (!name || !email || !message) {
            return NextResponse.json(
                { error: 'All fields are required' },
                { status: 400 }
            );
        }

        // 1. Save to database
        const inquiry = await prisma.contactInquiry.create({
            data: {
                name,
                email,
                message,
                status: 'UNREAD'
            }
        });

        // 2. Send email notification (Fire and forget or wait)
        await sendContactInquiryEmail(name, email, message);

        return NextResponse.json({
            success: true,
            message: 'Inquiry received successfully',
            id: inquiry.id
        });
    } catch (error) {
        console.error('Error submitting inquiry:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
