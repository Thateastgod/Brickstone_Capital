
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('Seed: Updating Admin...');

    const email = 'admin@brickstone.com';
    const password = 'adminpassword123';
    const hashedPassword = await bcrypt.hash(password, 10);

    const admin = await prisma.user.upsert({
        where: { email },
        update: {
            role: 'SUPER_ADMIN',
            username: 'SuperAdmin',
            first_name: 'James',
            last_name: 'Bond',
            country: 'United Kingdom',
            kycStatus: 'VERIFIED',
            account_status: 'ACTIVE'
        },
        create: {
            email,
            username: 'SuperAdmin',
            first_name: 'James',
            last_name: 'Bond',
            password_hash: hashedPassword,
            investor_id: 'BRICK-ADMIN-001',
            role: 'SUPER_ADMIN',
            kycStatus: 'VERIFIED',
            account_status: 'ACTIVE',
            country: 'United Kingdom'
        },
    });

    console.log('Seed: Admin Ready:', admin.email);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
