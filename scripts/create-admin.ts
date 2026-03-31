
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding Super Admin...');

    const email = 'admin@brickstone.com';
    const password = 'adminpassword123';
    const hashedPassword = await bcrypt.hash(password, 10);

    const admin = await prisma.user.upsert({
        where: { email },
        update: {
            role: 'SUPER_ADMIN',
            password_hash: hashedPassword
        },
        create: {
            username: 'SuperAdmin',
            email,
            password_hash: hashedPassword,
            role: 'SUPER_ADMIN',
            investor_id: 'ADMIN001',
            kycStatus: 'VERIFIED'
        }
    });

    console.log(`Super Admin Created: ${admin.email}`);
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
