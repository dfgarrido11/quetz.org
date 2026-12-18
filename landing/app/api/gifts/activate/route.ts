export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redeemGift } from "@/lib/fulfil";

// POST /api/gifts/activate { code } — the signed-in person accepts a gift; trees join their forest.
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email?.toLowerCase();
  if (!email) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const user = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { code } = await req.json().catch(() => ({ code: "" }));
  if (typeof code !== "string" || !/^[A-Z0-9-]{4,40}$/i.test(code)) {
    return NextResponse.json({ error: "bad code" }, { status: 400 });
  }
  const r = await redeemGift(code.toUpperCase(), user.id);
  if (r.error === "not_found") return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (r.error === "used") return NextResponse.json({ error: "used" }, { status: 409 });
  return NextResponse.json({ ok: true, adoptionIds: r.ids });
}
