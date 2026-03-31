const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkTransactions() {
  try {
    const transactions = await prisma.transaction.findMany({
      where: {
        type: {
          in: ['INVESTMENT', 'INSTALLMENT_PAYMENT']
        },
        created_at: {
          gte: new Date(Date.now() - 48 * 60 * 60 * 1000) // Last 48 hours
        }
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    console.log('Recent Investment Transactions (48h):');
    console.log(JSON.stringify(transactions, null, 2));

  } catch (err) {
    console.error(err);
  } finally {
    await prisma.$disconnect();
  }
}

checkTransactions();
