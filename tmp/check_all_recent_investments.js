const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkAllRecentInvestments() {
  try {
    const investments = await prisma.investment.findMany({
      where: {
        created_at: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
        }
      },
      include: {
        user: { select: { email: true, username: true } }
      }
    });

    console.log('All Investments created in last 24h:');
    console.log(JSON.stringify(investments, null, 2));

  } catch (err) {
    console.error(err);
  } finally {
    await prisma.$disconnect();
  }
}

checkAllRecentInvestments();
