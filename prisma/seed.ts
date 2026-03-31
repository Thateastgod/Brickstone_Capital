import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('Start seeding...');

    // Cleanup
    await prisma.ticket.deleteMany();
    await prisma.auditLog.deleteMany();
    await prisma.profitLedger.deleteMany();
    await prisma.investment.deleteMany();
    await prisma.deal.deleteMany();
    await prisma.wallet.deleteMany();
    await prisma.user.deleteMany();

    // Create Demo User
    const hashedPassword = await bcrypt.hash('password123', 10);
    const user = await prisma.user.create({
        data: {
            username: 'demo',
            email: 'demo@brickstone.com',
            password_hash: hashedPassword,
            investor_id: '45FS13',
            kycStatus: "VERIFIED",
            wallets: {
                create: {
                    available_capital: 80000,
                    currency: 'USD'
                }
            }
        }
    });

    console.log(`Created user: ${user.username} (${user.investor_id})`);

    // Create Deals
    const dealsData = [
        // OPEN DEALS
        {
            name: 'Phoenix Zone Rezoning Land',
            category: 'LAND_DEV',
            description: 'Strategic land acquisition in high-growth Phoenix zone.',
            funding_target: 1200000,
            min_investment: 12000,
            base_roi: 29.0,
            start_date: new Date('2024-03-01'),
            status: 'OPEN',
            image_url: '/placeholder-property.jpg'
        },
        {
            name: 'Dallas Logistics Hub',
            category: 'COMMERCIAL',
            description: 'Prime industrial logistics center in Dallas metro.',
            funding_target: 3000000,
            min_investment: 30000,
            base_roi: 18.2,
            start_date: new Date('2024-04-15'),
            status: 'OPEN',
            image_url: '/placeholder-property.jpg'
        },
        // RUNNING DEALS
        {
            name: 'Miami Waterfront Condo',
            category: 'COMMERCIAL',
            description: 'Luxury waterfront development in Miami Beach.',
            funding_target: 2500000,
            min_investment: 25000,
            base_roi: 15.5,
            start_date: new Date('2023-11-01'),
            status: 'RUNNING',
            image_url: '/placeholder-property.jpg'
        },
        // RETURNING DEALS
        {
            name: 'Boston Historic Reno',
            category: 'FIX_AND_FLIP',
            description: 'Restoration of historic brownstones in Boston.',
            funding_target: 850000,
            min_investment: 10000,
            base_roi: 22.0,
            start_date: new Date('2023-06-01'),
            status: 'RETURNING',
            image_url: '/placeholder-property.jpg'
        }
    ];

    const createdDeals: any[] = [];
    for (const d of dealsData) {
        const deal = await prisma.deal.create({ data: d });
        createdDeals.push(deal);
    }

    console.log(`Seeded ${createdDeals.length} deals.`);

    // Create Investments (Linked to Deals)
    const investmentsData = [
        {
            deal_name: "Phoenix Zone Rezoning Land", // Fallback name
            deal_index: 0, // Points to Phoenix
            invested_amount: 50000,
            profit_earned_total: 0,
            is_active: true
        },
        {
            deal_name: "Miami Waterfront Condo",
            deal_index: 2, // Points to Miami
            invested_amount: 200000,
            profit_earned_total: 30000, // Running deal profit
            is_active: true
        }
    ];

    for (const inv of investmentsData) {
        const deal = createdDeals[inv.deal_index];
        await prisma.investment.create({
            data: {
                user_id: user.id,
                deal_id: deal.id,
                deal_name: deal.name,
                category: deal.category,
                invested_amount: inv.invested_amount,
                profit_earned_total: inv.profit_earned_total,
                is_active: inv.is_active,
                profit_ledger: {
                    create: inv.profit_earned_total > 0 ? {
                        user_id: user.id,
                        type: 'PROFIT_CREDIT',
                        amount: inv.profit_earned_total
                    } : undefined
                }
            }
        });
    }

    // Create Ticket (Support)
    await prisma.ticket.create({
        data: {
            user_id: user.id,
            subject: "Withdrawal Question",
            message: "How long does a withdrawal take?",
            status: "OPEN"
        }
    });

    console.log('Seeding finished.');
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });
