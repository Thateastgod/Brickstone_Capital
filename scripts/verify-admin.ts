import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('Verifying Admin Credentials...');

    const email = 'admin@brickstone.com';
    const password = 'adminpassword123';

    const user = await prisma.user.findUnique({
        where: { email }
    });

    if (!user) {
        console.error('❌ Admin user NOT found in database.');
        return;
    }

    console.log('✅ Admin user found:', user.email, 'Role:', user.role);

    const valid = await bcrypt.compare(password, user.password_hash);

    if (valid) {
        console.log('✅ Password matches!');
    } else {
        console.error('❌ Password does NOT match hash.');

        // Auto-fix
        console.log('🔄 Attempting to reset password...');
        const hashedPassword = await bcrypt.hash(password, 10);
        await prisma.user.update({
            where: { email },
            data: {
                password_hash: hashedPassword,
                role: 'SUPER_ADMIN',
                is_active: true
            }
        });
        console.log('✅ Password has been reset to: ' + password);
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
