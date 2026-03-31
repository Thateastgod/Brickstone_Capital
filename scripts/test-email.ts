import { config } from 'dotenv';
import { sendWelcomeEmail } from '../lib/email';
import path from 'path';

// Load .env from the root directory
config({ path: path.resolve(__dirname, '../.env') });

async function main() {
    const email = 'onboarding.thateastgod@gmail.com';
    const username = 'Onboarding';

    console.log(`Attempting to send test email to ${email}...`);
    
    try {
        const result = await sendWelcomeEmail(email, username);
        if (result?.success) {
            console.log('Successfully sent test email!');
            console.log('Result:', JSON.stringify(result.data, null, 2));
        } else {
            console.log('Failed to send test email.');
            console.log('Error:', JSON.stringify(result?.error || 'Unknown error', null, 2));
        }
    } catch (err) {
        console.error('An error occurred during the test:', err);
    }
}

main();
