import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const history = await prisma.requestHistory.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      select: { id: true, method: true, url: true, headers: true, body: true, status: true, createdAt: true },
    });
    return NextResponse.json(history);
  } catch (error) {
    console.error("Failed to fetch request history", error);
    return NextResponse.json({ error: "Failed to fetch request history" }, { status: 500 });
  }
}
