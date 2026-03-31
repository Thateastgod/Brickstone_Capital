
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('Creating Test User...');

    const email = 'user@example.com';
    const password = 'password123';
    const hashedPassword = await bcrypt.hash(password, 10);

    try {
        const user = await prisma.user.upsert({
            where: { email },
            update: {
                password_hash: hashedPassword,
                is_active: true,
                role: 'USER'
            },
            create: {
                email,
                username: 'testuser',
                first_name: 'Test',
                last_name: 'User',
                password_hash: hashedPassword,
                role: 'USER',
                investor_id: 'INV-' + Date.now(),
                kycStatus: 'VERIFIED',
                is_active: true
            }
        });

        console.log('✅ Test User ready:');
        console.log('Email:', email);
        console.log('Password:', password);
        console.log('Role:', user.role);
    } catch (e) {
        console.error('Error creating user:', e);
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
