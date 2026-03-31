const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function setRejected() {
    try {
        const user = await prisma.user.findFirst({
            where: { username: 'vtest_314159' }
        });

        if (user) {
            await prisma.user.update({
                where: { id: user.id },
                data: { kycStatus: 'REJECTED' }
            });
            console.log('User testuser1 set to REJECTED');
        } else {
            console.log('User testuser1 not found');
        }
    } catch (e) {
        console.error(e);
    } finally {
        await prisma.$disconnect();
    }
}

setRejected();
