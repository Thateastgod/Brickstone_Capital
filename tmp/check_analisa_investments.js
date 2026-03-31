const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkAnalisaInvestments() {
  try {
    const investments = await prisma.investment.findMany({
      where: {
        user_id: 'cmn5lkyny0000ah3ho184ptld'
      },
      orderBy: { created_at: 'desc' }
    });

    console.log('Investments for Analisa:');
    console.log(JSON.stringify(investments, null, 2));

  } catch (err) {
    console.error(err);
  } finally {
    await prisma.$disconnect();
  }
}

checkAnalisaInvestments();
