
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Fetching tickets...');
    const ticket = await prisma.ticket.findFirst({
        include: {
            user: true,
            messages: {
                include: {
                    sender: true
                }
            }
        },
        orderBy: { created_at: 'desc' }
    });

    if (ticket) {
        console.log(`Ticket ID: ${ticket.id}`);
        console.log(`Ticket Owner: ${ticket.user.username} (ID: ${ticket.user.id}, Role: ${ticket.user.role})`);

        console.log('\nMessages:');
        ticket.messages.forEach(msg => {
            console.log(`- From: ${msg.sender.username} (ID: ${msg.sender.id}, Role: ${msg.sender.role})`);
            console.log(`  Matches Owner? ${msg.sender.id === ticket.user.id}`);
            console.log(`  Message: ${msg.message}`);
            console.log('---');
        });
    } else {
        console.log('No tickets found.');
    }
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
