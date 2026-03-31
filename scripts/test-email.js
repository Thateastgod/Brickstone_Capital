const { Resend } = require('resend');
require('dotenv').config();

const resend = new Resend(process.env.RESEND_API_KEY);

async function sendTest() {
    const email = 'repotrain@gmail.com';
    const username = 'Repo';

    console.log(`Sending template test email to ${email}...`);

    try {
        const { data, error } = await resend.emails.send({
            from: 'Brickstone Capital <onboarding@brickstone.capital>',
            to: [email],
            subject: 'Welcome to Brickstone Capital!',
            template: {
                id: 'onboarding',
                variables: {
                    username: username
                }
            }
        });

        if (error) {
            console.error('Error:', error);
        } else {
            console.log('Success:', data);
        }
    } catch (err) {
        console.error('Exception:', err);
    }
}

sendTest();
