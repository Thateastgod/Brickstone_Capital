const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
    console.log('Setting up test user and officer...');

    const hashedPassword = await bcrypt.hash('123456', 10);

    // 1. Ensure Officer exists
    const officer = await prisma.user.upsert({
        where: { email: 'officer@brickstone.com' },
        update: {},
        create: {
            username: 'officer_alex',
            email: 'officer@brickstone.com',
            password_hash: hashedPassword,
            investor_id: 'OFF-778',
            first_name: 'Alex',
            last_name: 'Richardson',
            phone: '+1 (212) 555-0812',
            role: 'OFFICER'
        }
    });

    console.log('Officer created/verified:', officer.email);

    // 2. Ensure Demo User exists and is linked to Officer
    const user = await prisma.user.upsert({
        where: { email: 'demo@brickstone.com' },
        update: {
            account_officer_id: officer.id,
            kycStatus: 'PENDING',
            kyc_document_type: "PASSPORT",
            kyc_document_url: "https://public.blob.vercel-storage.com/dummy-kyc.jpg",
        },
        create: {
            username: 'demo',
            email: 'demo@brickstone.com',
            password_hash: hashedPassword,
            investor_id: '45FS13',
            kycStatus: "PENDING",
            kyc_document_type: "PASSPORT",
            kyc_document_url: "https://public.blob.vercel-storage.com/dummy-kyc.jpg",
            account_officer_id: officer.id,
            wallets: {
                create: {
                    available_capital: 80000,
                    currency: 'USD'
                }
            }
        }
    });

    // 3. Ensure Super Admin exists
    const admin = await prisma.user.upsert({
        where: { email: 'admin@brickstone.com' },
        update: { role: 'SUPER_ADMIN' },
        create: {
            username: 'superadmin',
            email: 'admin@brickstone.com',
            password_hash: hashedPassword,
            investor_id: 'ADM-001',
            role: 'SUPER_ADMIN'
        }
    });

    console.log('Super Admin created/verified:', admin.email);
    console.log('--- TEST DETAILS ---');
    console.log('Admin Email: admin@brickstone.com');
    console.log('Demo User Email: demo@brickstone.com');
    console.log('Password: password123');
    console.log('--------------------');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
