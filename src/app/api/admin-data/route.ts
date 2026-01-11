import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { key } = await req.json();
    const adminSecret = process.env.ADMIN_SECRET;

    if (!adminSecret) {
      return NextResponse.json(
        { error: "ADMIN_SECRET is not configured on the server." },
        { status: 500 }
      );
    }

    if (!key || key !== adminSecret) {
      return NextResponse.json({ error: "Invalid admin key." }, { status: 401 });
    }

    const totalGuesses = await prisma.guess.count();
    const totalWinners = await prisma.guess.count({ where: { isWinner: true } });

    const recentGuesses = await prisma.guess.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
    });

    let jackpot = await prisma.jackpot.findFirst();
    if (!jackpot) {
      jackpot = await prisma.jackpot.create({
        data: {
          baseAmount: 20000,
          currentAmount: 20000,
          growthPerDonation: 14,
        },
      });
    }

    const totalRaised = totalGuesses * 20;

    return NextResponse.json({
      totalGuesses,
      totalWinners,
      totalRaised,
      jackpot: {
        currentAmount: jackpot.currentAmount,
        baseAmount: jackpot.baseAmount,
        growthPerDonation: jackpot.growthPerDonation,
      },
      recentGuesses: recentGuesses.map((g) => ({
        id: g.id,
        code: g.code,
        isWinner: g.isWinner,
        createdAt: g.createdAt.toISOString(),
        sessionId: g.sessionId,
      })),
    });
  } catch (err) {
    console.error("Error in /api/admin-data", err);
    return NextResponse.json(
      { error: "Server error fetching admin data." },
      { status: 500 }
    );
  }
}
