const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
    const user = await prisma.user.findUnique({
        where: { email: 'admin@brickstone.com' }
    });
    if (user) {
        console.log('USER_FOUND');
        console.log('ROLE:', user.role);
        console.log('HASH:', user.password_hash);
    } else {
        console.log('USER_NOT_FOUND');
    }
}

check().finally(() => prisma.$disconnect());
