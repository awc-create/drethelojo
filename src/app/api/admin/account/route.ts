// src/app/api/admin/account/route.ts
// PATCH → update display name and/or password
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/adminAuth';

export const dynamic = 'force-dynamic';

export async function PATCH(req: Request) {
  const session = await getAdminSession();
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    name?: string;
    currentPassword?: string;
    newPassword?: string;
  };

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ ok: false, error: 'Account not found' }, { status: 404 });

  const data: { name?: string; passwordHash?: string } = {};

  if (typeof body.name === 'string' && body.name.trim()) {
    data.name = body.name.trim().slice(0, 80);
  }

  if (body.newPassword) {
    if (!body.currentPassword || !(await bcrypt.compare(body.currentPassword, user.passwordHash))) {
      return NextResponse.json(
        { ok: false, error: 'Your current password is not right.' },
        { status: 400 }
      );
    }
    if (body.newPassword.length < 10) {
      return NextResponse.json(
        { ok: false, error: 'New password needs at least 10 characters.' },
        { status: 400 }
      );
    }
    data.passwordHash = await bcrypt.hash(body.newPassword, 12);
  }

  if (!Object.keys(data).length) {
    return NextResponse.json({ ok: false, error: 'Nothing to update' }, { status: 400 });
  }

  const updated = await prisma.user.update({ where: { id: user.id }, data });
  return NextResponse.json({ ok: true, name: updated.name, email: updated.email });
}
