
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Checking for demo user...');
    const user = await prisma.user.findUnique({
        where: { email: 'demo@brickstone.com' }
    });

    if (user) {
        console.log('User found:', user.email, user.id);
    } else {
        console.log('User NOT found.');
    }
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
