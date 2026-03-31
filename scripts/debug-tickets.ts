
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Fetching all tickets...');
    const tickets = await prisma.ticket.findMany();
    console.log(`Found ${tickets.length} tickets.`);

    if (tickets.length > 0) {
        const id = tickets[0].id;
        console.log(`Testing detail fetch for ID: ${id}`);

        try {
            const ticket = await prisma.ticket.findUnique({
                where: { id },
                include: {
                    user: {
                        select: {
                            id: true,
                            username: true,
                            email: true
                        }
                    },
                    messages: {
                        include: {
                            sender: {
                                select: {
                                    id: true,
                                    username: true,
                                    role: true
                                }
                            }
                        },
                        orderBy: {
                            created_at: 'asc'
                        }
                    }
                }
            });
            console.log('Ticket fetch successful:');
            console.log(JSON.stringify(ticket, null, 2));
        } catch (error) {
            console.error('Error fetching ticket detail:', error);
        }
    } else {
        console.log('No tickets found to test.');
    }
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
