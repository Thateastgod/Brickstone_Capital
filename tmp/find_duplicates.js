const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function findDuplicates() {
  try {
    const deals = await prisma.deal.findMany({
      where: {
        name: {
          contains: 'jordan',
          mode: 'insensitive'
        }
      },
      include: {
        _count: {
          select: { investments: true }
        }
      }
    });

    console.log('Deals matching "jordan":');
    console.log(JSON.stringify(deals, null, 2));

    const allInvestments = await prisma.investment.findMany({
      where: {
        deal_name: {
          contains: 'jordan',
          mode: 'insensitive'
        }
      }
    });

    console.log('\nAll investments referencing "jordan":');
    console.log(JSON.stringify(allInvestments, null, 2));
    
  } catch (err) {
    console.error(err);
  } finally {
    await prisma.$disconnect();
  }
}

findDuplicates();
