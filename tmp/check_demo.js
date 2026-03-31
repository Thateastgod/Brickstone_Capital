const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
    const user = await prisma.user.findUnique({
        where: { email: 'demo@brickstone.com' }
    });
    if (user) {
        console.log('USER_FOUND');
        console.log('STATUS:', user.kycStatus);
        console.log('KYC_DOC:', user.kyc_document_url);
        console.log('CONTRACT_DOC:', user.signed_contract_url);
    } else {
        console.log('USER_NOT_FOUND');
    }
}

check().finally(() => prisma.$disconnect());
