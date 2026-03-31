
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

function generateInvestorId() {
    const digits = '0123456789';
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

    const d1 = digits[Math.floor(Math.random() * digits.length)];
    const d2 = digits[Math.floor(Math.random() * digits.length)];
    const l1 = letters[Math.floor(Math.random() * letters.length)];
    const l2 = letters[Math.floor(Math.random() * letters.length)];
    const d3 = digits[Math.floor(Math.random() * digits.length)];
    const d4 = digits[Math.floor(Math.random() * digits.length)];

    return `${d1}${d2}${l1}${l2}${d3}${d4}`;
}

async function main() {
    const username = `testuser_${Date.now()}`;
    const email = `test_${Date.now()}@example.com`;
    const password = 'password123';
    const hashedPassword = await bcrypt.hash(password, 10);

    let investorId = generateInvestorId();
    console.log(`Attempting to create user: ${username}, ${email}, ${investorId}`);

    try {
        const user = await prisma.user.create({
            data: {
                username,
                email,
                password_hash: hashedPassword,
                investor_id: investorId,
                wallet: {
                    create: {
                        available_capital: 0,
                        currency: 'USD'
                    }
                }
            }
        });
        console.log('User created successfully:', user.id);
    } catch (error) {
        console.error('Registration failed:', error);
    }
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
