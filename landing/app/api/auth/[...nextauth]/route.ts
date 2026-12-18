export const dynamic = "force-dynamic";
import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";

// One source of truth for auth: lib/auth.ts (Prisma adapter, bcrypt-checked
// credentials). The previous inline handler accepted any email + password.
const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
