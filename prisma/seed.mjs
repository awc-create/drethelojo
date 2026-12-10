// prisma/seed.mjs
// Creates the admin user from ADMIN_EMAIL / ADMIN_PASSWORD (idempotent).
// Plain JS so it runs inside the production container (the CI/CD pipeline
// calls `prisma db seed` after `prisma migrate deploy`).
// Locally: node --env-file=.env prisma/seed.mjs
// Site content needs no seeding — anything not yet saved falls back to src/content/*.ts.
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME ?? 'Ethel';

  if (!email || !password) {
    console.warn('⚠️  ADMIN_EMAIL or ADMIN_PASSWORD missing — skipping admin seed.');
    return;
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`ℹ️  Admin already exists: ${existing.email}`);
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { email, name, role: 'admin', passwordHash },
  });

  console.log(`✅ Admin created: ${user.email}`);
}

seedAdmin()
  .catch((err) => {
    console.error('❌ Seed error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
