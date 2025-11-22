import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
    const adminRole = await prisma.role.upsert({
        where: { name: 'ADMIN' },
        update: {},
        create: {
            name: 'ADMIN',
            permission: ['*'],
            status: 'ACTIVE',
        },
    });

    // --- 2) Seed default admin account ---
    const email = 'admin@shop.local';
    const existing = await prisma.account.findUnique({ where: { email } });
    if (!existing) {
        const password = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Amind@123', 10);
        await prisma.account.create({
            data: {
                fullName: 'Super Admin',
                username: 'admin',
                email,
                password,
                roleId: adminRole.id,
                status: 'ACTIVE',
            },
        });
        console.log('Created default admin account:', email);
    } else {
        console.log('ℹAdmin account already exists:', email);
    }
}

main()
    .then(() => console.log('Seed completed'))
    .catch((e) => {
        console.error('Seed error:', e);
        process.exit(1);
    })
    .finally(() => prisma.$disconnect());
