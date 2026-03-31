const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkUserInvestments() {
  try {
    const investments = await prisma.investment.findMany({
      where: {
        user_id: 'cmn7hwq8g0000akuxatf796p4'
      },
      include: {
        deal: true
      }
    });

    console.log('Investments for user cmn7hwq8g0000akuxatf796p4:');
    console.log(JSON.stringify(investments, null, 2));

  } catch (err) {
    console.error(err);
  } finally {
    await prisma.$disconnect();
  }
}

checkUserInvestments();
