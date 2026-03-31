const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkAnalisaTransactions() {
  try {
    const transactions = await prisma.transaction.findMany({
      where: {
        user_id: 'cmn5lkyny0000ah3ho184ptld'
      },
      orderBy: { created_at: 'desc' }
    });

    console.log('Transactions for Analisa:');
    console.log(JSON.stringify(transactions, null, 2));

  } catch (err) {
    console.error(err);
  } finally {
    await prisma.$disconnect();
  }
}

checkAnalisaTransactions();
