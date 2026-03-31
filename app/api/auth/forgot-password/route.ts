import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';
import { sendPasswordResetEmail } from '@/lib/email';

const prisma = new PrismaClient();

export async function POST(request: Request) {
    try {
        const { email } = await request.json();

        if (!email) {
            return NextResponse.json(
                { error: 'Email is required' },
                { status: 400 }
            );
        }

        // Always return success message to prevent email enumeration
        const successMessage = 'If an account with that email exists, a password reset link has been sent.';

        // Look up user by email
        const user = await prisma.user.findUnique({
            where: { email: email.toLowerCase().trim() },
        });

        if (!user) {
            // Don't reveal that the user doesn't exist
            return NextResponse.json({ message: successMessage });
        }

        // Delete any existing tokens for this email
        await prisma.passwordResetToken.deleteMany({
            where: { email: user.email },
        });

        // Generate a secure token
        const token = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

        // Store the token
        await prisma.passwordResetToken.create({
            data: {
                email: user.email,
                token,
                expires_at: expiresAt,
            },
        });

        // Send the email
        await sendPasswordResetEmail(user.email, token);

        return NextResponse.json({ message: successMessage });
    } catch (error) {
        console.error('Forgot password error:', error);
        return NextResponse.json(
            { error: 'An unexpected error occurred. Please try again later.' },
            { status: 500 }
        );
    }
}
