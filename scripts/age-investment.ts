
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const investments = await prisma.investment.findMany({
        orderBy: { created_at: 'desc' },
        take: 1,
        include: { deal: true }
    });

    if (investments.length === 0) {
        console.log('No investments found to age.');
        return;
    }

    const investment = investments[0];
    const dealId = investment.deal_id;

    console.log(`Aging investment ${investment.id} and deal ${dealId}...`);

    const fortyFiveDaysAgo = new Date();
    fortyFiveDaysAgo.setDate(fortyFiveDaysAgo.getDate() - 45);

    // Update Investment created_at
    await prisma.investment.update({
        where: { id: investment.id },
        data: { created_at: fortyFiveDaysAgo }
    });

    // Update Deal start_date and status
    if (dealId) {
        await prisma.deal.update({
            where: { id: dealId },
            data: {
                start_date: fortyFiveDaysAgo,
                status: 'RETURNING', // "RETURNING" + >30 days = Yielding in our logic
                // Ensure funding target is met or implied fully funded for 'Returning'
                // funding_target: ... (optional, leaving as is)
            }
        });
    }

    console.log('Successfully aged investment and deal by 45 days.');
    console.log('Deal status set to RETURNING.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
