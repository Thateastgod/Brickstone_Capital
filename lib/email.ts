import { Resend } from 'resend';

export async function sendWelcomeEmail(to: string, username: string) {
    if (!process.env.RESEND_API_KEY) {
        console.warn('RESEND_API_KEY not found. Email sending skipped.');
        return;
    }

    const resend = new Resend(process.env.RESEND_API_KEY);

    try {
        const { data, error } = await resend.emails.send({
            from: 'Brickstone Capital <onboarding@brickstone.capital>',
            to: [to],
            subject: 'Welcome to Brickstone Capital!',
            template: {
                id: 'onboarding',
                variables: {
                    username: username
                }
            },
        });

        if (error) {
            console.error('Error sending welcome email:', error);
            return { success: false, error };
        }

        return { success: true, data };
    } catch (error) {
        console.error('Exception when sending welcome email:', error);
        return { success: false, error };
    }
}

export async function sendPasswordResetEmail(to: string, token: string) {
    if (!process.env.RESEND_API_KEY) {
        console.warn('RESEND_API_KEY not found. Email sending skipped.');
        return { success: false, error: 'Missing API key' };
    }

    const resend = new Resend(process.env.RESEND_API_KEY);
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://brickstone.capital';
    const resetLink = `${baseUrl}/reset-password?token=${token}`;

    try {
        const { data, error } = await resend.emails.send({
            from: 'Brickstone Capital <reset@brickstone.capital>',
            to: [to],
            subject: 'Reset Your Password — Brickstone Capital',
            template: {
                id: 'password-reset',
                variables: {
                    resetLink,
                },
            },
        });

        if (error) {
            console.error('Error sending password reset email:', error);
            return { success: false, error };
        }

        return { success: true, data };
    } catch (error) {
        console.error('Exception when sending password reset email:', error);
        return { success: false, error };
    }
}

export async function sendNewDealEmail(
    to: string,
    dealName: string,
    category: string,
    roi: number,
    minInvestment: number,
    duration: string
) {
    if (!process.env.RESEND_API_KEY) {
        console.warn('RESEND_API_KEY not found. Email sending skipped.');
        return { success: false, error: 'Missing API key' };
    }

    const resend = new Resend(process.env.RESEND_API_KEY);

    const categoryLabel = category.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    const formattedRoi = `${roi}%`;
    const formattedMin = `$${minInvestment.toLocaleString()}`;
    const formattedDuration = duration || 'TBD';

    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; background-color: #0f172a; color: #e2e8f0;">
            <div style="text-align: center; margin-bottom: 32px;">
                <h1 style="color: #ffffff; font-size: 24px; margin-bottom: 8px;">Brickstone Capital</h1>
                <div style="width: 60px; height: 3px; background-color: #dc2626; margin: 0 auto;"></div>
            </div>
            <div style="background-color: #1e293b; border-radius: 12px; padding: 32px; border: 1px solid #334155;">
                <h2 style="color: #ffffff; font-size: 20px; margin-top: 0;">New Investment Opportunity</h2>
                <p style="color: #94a3b8; line-height: 1.6;">
                    A new deal is now open for investment. Review the details below and secure your position.
                </p>
                <table style="width: 100%; border-collapse: collapse; margin: 24px 0;">
                    <tr style="border-bottom: 1px solid #334155;">
                        <td style="padding: 12px 0; color: #94a3b8; font-size: 14px;">Deal Name</td>
                        <td style="padding: 12px 0; color: #ffffff; font-size: 14px; text-align: right; font-weight: 600;">${dealName}</td>
                    </tr>
                    <tr style="border-bottom: 1px solid #334155;">
                        <td style="padding: 12px 0; color: #94a3b8; font-size: 14px;">Category</td>
                        <td style="padding: 12px 0; color: #ffffff; font-size: 14px; text-align: right;">${categoryLabel}</td>
                    </tr>
                    <tr style="border-bottom: 1px solid #334155;">
                        <td style="padding: 12px 0; color: #94a3b8; font-size: 14px;">Expected ROI</td>
                        <td style="padding: 12px 0; color: #22c55e; font-size: 14px; text-align: right; font-weight: 600;">${formattedRoi}</td>
                    </tr>
                    <tr style="border-bottom: 1px solid #334155;">
                        <td style="padding: 12px 0; color: #94a3b8; font-size: 14px;">Minimum Investment</td>
                        <td style="padding: 12px 0; color: #ffffff; font-size: 14px; text-align: right;">${formattedMin}</td>
                    </tr>
                    <tr>
                        <td style="padding: 12px 0; color: #94a3b8; font-size: 14px;">Duration</td>
                        <td style="padding: 12px 0; color: #ffffff; font-size: 14px; text-align: right;">${formattedDuration}</td>
                    </tr>
                </table>
                <div style="text-align: center; margin: 24px 0;">
                    <a href="https://brickstone.capital/login" style="display: inline-block; background-color: #dc2626; color: #ffffff; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 16px;">
                        View Deal
                    </a>
                </div>
            </div>
            <p style="text-align: center; color: #475569; font-size: 12px; margin-top: 24px;">
                &copy; ${new Date().getFullYear()} Brickstone Capital. All rights reserved.
            </p>
        </div>
    `;

    try {
        const { data, error } = await resend.emails.send({
            from: 'Brickstone Capital <deals@brickstone.capital>',
            to: [to],
            subject: `New Deal Available: ${dealName} — Brickstone Capital`,
            html,
        });

        if (error) {
            console.error('Error sending new deal email:', error);
            return { success: false, error };
        }

        return { success: true, data };
    } catch (error) {
        console.error('Exception when sending new deal email:', error);
        return { success: false, error };
    }
}

export async function sendInvestmentConfirmationEmail(
    to: string,
    username: string,
    dealName: string,
    category: string,
    investedAmount: number,
    paymentPlan: string,
    amountPaid: number
) {
    if (!process.env.RESEND_API_KEY) {
        console.warn('RESEND_API_KEY not found. Email sending skipped.');
        return { success: false, error: 'Missing API key' };
    }

    const resend = new Resend(process.env.RESEND_API_KEY);

    const categoryLabel = category.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    const formattedTotal = `$${investedAmount.toLocaleString()}`;
    const formattedPaid = `$${amountPaid.toLocaleString()}`;
    const planLabel = paymentPlan === 'INSTALLMENT' ? 'Installment' : 'Full Payment';
    const remainingBalance = paymentPlan === 'INSTALLMENT' ? `$${(investedAmount - amountPaid).toLocaleString()}` : '$0.00';

    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; background-color: #0f172a; color: #e2e8f0;">
            <div style="text-align: center; margin-bottom: 32px;">
                <h1 style="color: #ffffff; font-size: 24px; margin-bottom: 8px;">Brickstone Capital</h1>
                <div style="width: 60px; height: 3px; background-color: #dc2626; margin: 0 auto;"></div>
            </div>
            <div style="background-color: #1e293b; border-radius: 12px; padding: 32px; border: 1px solid #334155;">
                <h2 style="color: #ffffff; font-size: 20px; margin-top: 0;">Investment Confirmed</h2>
                <p style="color: #94a3b8; line-height: 1.6;">
                    Hi <strong style="color: #ffffff;">${username}</strong>, your investment has been successfully processed. Here are the details:
                </p>
                <table style="width: 100%; border-collapse: collapse; margin: 24px 0;">
                    <tr style="border-bottom: 1px solid #334155;">
                        <td style="padding: 12px 0; color: #94a3b8; font-size: 14px;">Deal</td>
                        <td style="padding: 12px 0; color: #ffffff; font-size: 14px; text-align: right; font-weight: 600;">${dealName}</td>
                    </tr>
                    <tr style="border-bottom: 1px solid #334155;">
                        <td style="padding: 12px 0; color: #94a3b8; font-size: 14px;">Category</td>
                        <td style="padding: 12px 0; color: #ffffff; font-size: 14px; text-align: right;">${categoryLabel}</td>
                    </tr>
                    <tr style="border-bottom: 1px solid #334155;">
                        <td style="padding: 12px 0; color: #94a3b8; font-size: 14px;">Total Investment</td>
                        <td style="padding: 12px 0; color: #ffffff; font-size: 14px; text-align: right; font-weight: 600;">${formattedTotal}</td>
                    </tr>
                    <tr style="border-bottom: 1px solid #334155;">
                        <td style="padding: 12px 0; color: #94a3b8; font-size: 14px;">Amount Paid</td>
                        <td style="padding: 12px 0; color: #22c55e; font-size: 14px; text-align: right; font-weight: 600;">${formattedPaid}</td>
                    </tr>
                    <tr style="border-bottom: 1px solid #334155;">
                        <td style="padding: 12px 0; color: #94a3b8; font-size: 14px;">Payment Plan</td>
                        <td style="padding: 12px 0; color: #ffffff; font-size: 14px; text-align: right;">${planLabel}</td>
                    </tr>
                    <tr>
                        <td style="padding: 12px 0; color: #94a3b8; font-size: 14px;">Remaining Balance</td>
                        <td style="padding: 12px 0; color: ${paymentPlan === 'INSTALLMENT' ? '#f59e0b' : '#22c55e'}; font-size: 14px; text-align: right; font-weight: 600;">${remainingBalance}</td>
                    </tr>
                </table>
                <div style="text-align: center; margin: 24px 0;">
                    <a href="https://brickstone.capital/login" style="display: inline-block; background-color: #dc2626; color: #ffffff; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 16px;">
                        View Portfolio
                    </a>
                </div>
            </div>
            <p style="text-align: center; color: #475569; font-size: 12px; margin-top: 24px;">
                &copy; ${new Date().getFullYear()} Brickstone Capital. All rights reserved.
            </p>
        </div>
    `;

    try {
        const { data, error } = await resend.emails.send({
            from: 'Brickstone Capital <deals@brickstone.capital>',
            to: [to],
            subject: `Investment Confirmed: ${dealName} — Brickstone Capital`,
            html,
        });

        if (error) {
            console.error('Error sending investment confirmation email:', error);
            return { success: false, error };
        }

        return { success: true, data };
    } catch (error) {
        console.error('Exception when sending investment confirmation email:', error);
        return { success: false, error };
    }
}

export async function sendOfficerMessageNotification(to: string, username: string) {
    if (!process.env.RESEND_API_KEY) {
        console.warn('RESEND_API_KEY not found. Email sending skipped.');
        return { success: false, error: 'Missing API key' };
    }

    const resend = new Resend(process.env.RESEND_API_KEY);

    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; background-color: #0f172a; color: #e2e8f0;">
            <div style="text-align: center; margin-bottom: 32px;">
                <h1 style="color: #ffffff; font-size: 24px; margin-bottom: 8px;">Brickstone Capital</h1>
                <div style="width: 60px; height: 3px; background-color: #dc2626; margin: 0 auto;"></div>
            </div>
            <div style="background-color: #1e293b; border-radius: 12px; padding: 32px; border: 1px solid #334155;">
                <h2 style="color: #ffffff; font-size: 20px; margin-top: 0;">New Message from Your Account Officer</h2>
                <p style="color: #94a3b8; line-height: 1.6;">
                    Hi <strong style="color: #ffffff;">${username}</strong>, your account officer has sent you a new message. Log in to your dashboard to view and respond.
                </p>
                <div style="text-align: center; margin: 32px 0;">
                    <a href="https://brickstone.capital/login" style="display: inline-block; background-color: #dc2626; color: #ffffff; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 16px;">
                        View Message
                    </a>
                </div>
                <p style="color: #64748b; font-size: 13px; line-height: 1.5;">
                    For your security, message details are only visible within your secure dashboard.
                </p>
            </div>
            <p style="text-align: center; color: #475569; font-size: 12px; margin-top: 24px;">
                &copy; ${new Date().getFullYear()} Brickstone Capital. All rights reserved.
            </p>
        </div>
    `;

    try {
        const { data, error } = await resend.emails.send({
            from: 'Brickstone Capital <notifications@brickstone.capital>',
            to: [to],
            subject: 'New Message from Your Account Officer — Brickstone Capital',
            html,
        });

        if (error) {
            console.error('Error sending officer message notification:', error);
            return { success: false, error };
        }

        return { success: true, data };
    } catch (error) {
        console.error('Exception when sending officer message notification:', error);
        return { success: false, error };
    }
}

export async function sendTicketReplyNotification(to: string, username: string, ticketSubject: string) {
    if (!process.env.RESEND_API_KEY) {
        console.warn('RESEND_API_KEY not found. Email sending skipped.');
        return { success: false, error: 'Missing API key' };
    }

    const resend = new Resend(process.env.RESEND_API_KEY);

    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; background-color: #0f172a; color: #e2e8f0;">
            <div style="text-align: center; margin-bottom: 32px;">
                <h1 style="color: #ffffff; font-size: 24px; margin-bottom: 8px;">Brickstone Capital</h1>
                <div style="width: 60px; height: 3px; background-color: #dc2626; margin: 0 auto;"></div>
            </div>
            <div style="background-color: #1e293b; border-radius: 12px; padding: 32px; border: 1px solid #334155;">
                <h2 style="color: #ffffff; font-size: 20px; margin-top: 0;">Your Support Ticket Has Been Updated</h2>
                <p style="color: #94a3b8; line-height: 1.6;">
                    Hi <strong style="color: #ffffff;">${username}</strong>, our team has responded to your support ticket:
                </p>
                <div style="background-color: #0f172a; border-left: 3px solid #dc2626; padding: 12px 16px; margin: 16px 0; border-radius: 4px;">
                    <p style="color: #ffffff; font-size: 14px; font-weight: 600; margin: 0;">${ticketSubject}</p>
                </div>
                <p style="color: #94a3b8; line-height: 1.6;">
                    Log in to your dashboard to view the full response and continue the conversation.
                </p>
                <div style="text-align: center; margin: 32px 0;">
                    <a href="https://brickstone.capital/login" style="display: inline-block; background-color: #dc2626; color: #ffffff; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 16px;">
                        View Ticket
                    </a>
                </div>
            </div>
            <p style="text-align: center; color: #475569; font-size: 12px; margin-top: 24px;">
                &copy; ${new Date().getFullYear()} Brickstone Capital. All rights reserved.
            </p>
        </div>
    `;

    try {
        const { data, error } = await resend.emails.send({
            from: 'Brickstone Capital <notifications@brickstone.capital>',
            to: [to],
            subject: `Ticket Updated: ${ticketSubject} — Brickstone Capital`,
            html,
        });

        if (error) {
            console.error('Error sending ticket reply notification:', error);
            return { success: false, error };
        }

        return { success: true, data };
    } catch (error) {
        console.error('Exception when sending ticket reply notification:', error);
        return { success: false, error };
    }
}

export async function sendKycStatusNotification(to: string, username: string, isApproved: boolean) {
    if (!process.env.RESEND_API_KEY) {
        console.warn('RESEND_API_KEY not found. Email sending skipped.');
        return { success: false, error: 'Missing API key' };
    }

    const resend = new Resend(process.env.RESEND_API_KEY);

    const statusColor = isApproved ? '#22c55e' : '#ef4444';
    const statusText = isApproved ? 'Approved' : 'Declined';
    const statusIcon = isApproved ? '✓' : '✗';

    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; background-color: #0f172a; color: #e2e8f0;">
            <div style="text-align: center; margin-bottom: 32px;">
                <h1 style="color: #ffffff; font-size: 24px; margin-bottom: 8px;">Brickstone Capital</h1>
                <div style="width: 60px; height: 3px; background-color: #dc2626; margin: 0 auto;"></div>
            </div>
            <div style="background-color: #1e293b; border-radius: 12px; padding: 32px; border: 1px solid #334155;">
                <div style="text-align: center; margin-bottom: 24px;">
                    <div style="display: inline-block; width: 56px; height: 56px; border-radius: 50%; background-color: ${statusColor}20; border: 2px solid ${statusColor}; line-height: 56px; font-size: 28px; color: ${statusColor};">
                        ${statusIcon}
                    </div>
                </div>
                <h2 style="color: #ffffff; font-size: 20px; margin-top: 0; text-align: center;">KYC Verification ${statusText}</h2>
                <p style="color: #94a3b8; line-height: 1.6; text-align: center;">
                    Hi <strong style="color: #ffffff;">${username}</strong>, your identity verification has been <strong style="color: ${statusColor};">${statusText.toLowerCase()}</strong>.
                </p>
                ${isApproved ? `
                    <p style="color: #94a3b8; line-height: 1.6; text-align: center;">
                        Your account is now fully verified. You can access all investment opportunities without restrictions.
                    </p>
                ` : `
                    <p style="color: #94a3b8; line-height: 1.6; text-align: center;">
                        Unfortunately, we were unable to verify your identity with the documents provided. Please upload a clearer document and try again.
                    </p>
                `}
                <div style="text-align: center; margin: 32px 0;">
                    <a href="https://brickstone.capital/login" style="display: inline-block; background-color: #dc2626; color: #ffffff; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 16px;">
                        ${isApproved ? 'View Dashboard' : 'Re-upload Documents'}
                    </a>
                </div>
            </div>
            <p style="text-align: center; color: #475569; font-size: 12px; margin-top: 24px;">
                &copy; ${new Date().getFullYear()} Brickstone Capital. All rights reserved.
            </p>
        </div>
    `;

    try {
        const { data, error } = await resend.emails.send({
            from: 'Brickstone Capital <notifications@brickstone.capital>',
            to: [to],
            subject: `KYC Verification ${statusText} — Brickstone Capital`,
            html,
        });

        if (error) {
            console.error('Error sending KYC notification:', error);
            return { success: false, error };
        }

        return { success: true, data };
    } catch (error) {
        console.error('Exception when sending KYC notification:', error);
        return { success: false, error };
    }
}

export async function sendContactInquiryEmail(name: string, email: string, message: string) {
    if (!process.env.RESEND_API_KEY) {
        console.warn('RESEND_API_KEY not found. Email sending skipped.');
        return { success: false, error: 'Missing API key' };
    }

    const resend = new Resend(process.env.RESEND_API_KEY);
    const notificationEmail = 'info@brickstone.capital';

    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; background-color: #0f172a; color: #e2e8f0;">
            <div style="text-align: center; margin-bottom: 32px;">
                <h1 style="color: #ffffff; font-size: 24px; margin-bottom: 8px;">Brickstone Capital</h1>
                <div style="width: 60px; height: 3px; background-color: #dc2626; margin: 0 auto;"></div>
            </div>
            <div style="background-color: #1e293b; border-radius: 12px; padding: 32px; border: 1px solid #334155;">
                <h2 style="color: #ffffff; font-size: 20px; margin-top: 0;">New Contact Inquiry</h2>
                <p style="color: #94a3b8; line-height: 1.6;">
                    You have received a new message from the landing page contact form.
                </p>
                <div style="margin: 24px 0; border-top: 1px solid #334155; padding-top: 24px;">
                    <p style="margin: 0 0 8px 0; color: #94a3b8; font-size: 14px;">Full Name</p>
                    <p style="margin: 0 0 20px 0; color: #ffffff; font-weight: 600;">${name}</p>
                    
                    <p style="margin: 0 0 8px 0; color: #94a3b8; font-size: 14px;">Email Address</p>
                    <p style="margin: 0 0 20px 0; color: #ffffff; font-weight: 600;">${email}</p>
                    
                    <p style="margin: 0 0 8px 0; color: #94a3b8; font-size: 14px;">Message</p>
                    <div style="background-color: #0f172a; padding: 16px; border-radius: 8px; border: 1px solid #334155; color: #d1d5db; line-height: 1.5; white-space: pre-wrap;">${message}</div>
                </div>
                <div style="text-align: center; margin-top: 32px;">
                    <a href="https://brickstone.capital/superadmin/login" style="display: inline-block; background-color: #dc2626; color: #ffffff; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold; font-size: 14px;">
                        Manage Inquiries
                    </a>
                </div>
            </div>
            <p style="text-align: center; color: #475569; font-size: 12px; margin-top: 24px;">
                This inquiry was submitted via the Brickstone Capital Landing Page.
            </p>
        </div>
    `;

    try {
        const { data, error } = await resend.emails.send({
            from: 'Brickstone Capital <inquiry@brickstone.capital>',
            to: [notificationEmail],
            subject: `New Inquiry: ${name} — Brickstone Capital`,
            html,
        });

        if (error) {
            console.error('Error sending contact inquiry email:', error);
            return { success: false, error };
        }

        return { success: true, data };
    } catch (error) {
        console.error('Exception when sending contact inquiry email:', error);
        return { success: false, error };
    }
}
