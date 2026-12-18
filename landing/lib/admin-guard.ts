import { getServerSession } from 'next-auth';
import { authOptions } from './auth';
import { prisma } from './prisma';

/** The signed-in user if their role is admin, else null. */
export async function requireAdmin(): Promise<{ id: string; email: string } | null> {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email?.toLowerCase();
  if (!email) return null;
  const user = await prisma.user.findUnique({ where: { email }, select: { id: true, email: true, role: true } });
  return user?.role === 'admin' ? { id: user.id, email: user.email } : null;
}
