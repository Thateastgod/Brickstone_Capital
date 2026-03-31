const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkDeals() {
  try {
    const deals = await prisma.deal.findMany({
      where: {
        id: 'cmn4l2oq100086quv45hgbtwh' // jordan estate
      },
      include: {
        investments: true
      }
    });

    console.log(JSON.stringify(deals, null, 2));
  } catch (err) {
    console.error(err);
  } finally {
    await prisma.$disconnect();
  }
}

checkDeals();
