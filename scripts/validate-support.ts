
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Validating Support System...');

    const user = await prisma.user.findUnique({
        where: { email: 'demo@brickstone.com' }
    });

    if (!user) {
        console.error('Demo user not found!');
        process.exit(1);
    }

    const tickets = await prisma.ticket.findMany({
        where: { user_id: user.id }
    });

    console.log(`Found ${tickets.length} tickets for demo user.`);
    if (tickets.length > 0) {
        console.log('Sample Ticket:', tickets[0]);
    } else {
        console.error('No tickets found. Seed might have failed.');
    }
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
