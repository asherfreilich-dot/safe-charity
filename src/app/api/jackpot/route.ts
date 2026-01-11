import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';

export async function GET(req: NextRequest) {
  try {
    // Try to find the existing jackpot row
    let jackpot = await prisma.jackpot.findFirst();

    // If none exists yet, create a default one
    if (!jackpot) {
      jackpot = await prisma.jackpot.create({
        data: {
          baseAmount: 20000,        // starting jackpot
          currentAmount: 20000,     // current equals base at start
          growthPerDonation: 14,    // 70% of $20
        },
      });
    }

    return NextResponse.json({
      currentAmount: jackpot.currentAmount,
      baseAmount: jackpot.baseAmount,
      growthPerDonation: jackpot.growthPerDonation,
    });
  } catch (err) {
    console.error('Error in /api/jackpot', err);
    return NextResponse.json(
      { error: 'Failed to load jackpot.' },
      { status: 500 }
    );
  }
}
