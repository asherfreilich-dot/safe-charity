import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { prisma } from '../../../lib/prisma';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: '2024-06-20',
});

// TEMP: hard-coded correct code for testing.
// Later, you can move this to an env variable or hashed config.
const CORRECT_CODE = process.env.SAFE_WINNING_CODE || "0000000";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const code = body.code as string | undefined;
    const sessionId = body.sessionId as string | undefined;

    if (!code || !/^\d{7}$/.test(code)) {
      return NextResponse.json(
        { error: 'Code must be exactly 7 digits.' },
        { status: 400 }
      );
    }

    if (!sessionId) {
      return NextResponse.json(
        { error: 'Payment session is required to submit a guess.' },
        { status: 400 }
      );
    }

    // Make sure this Stripe session is paid
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== 'paid') {
      return NextResponse.json(
        { error: 'This payment session is not marked as paid yet.' },
        { status: 400 }
      );
    }

    // Ensure this session hasn't already been used for a guess
    const existingGuess = await prisma.guess.findUnique({
      where: { sessionId },
    });

    if (existingGuess) {
      return NextResponse.json(
        { error: 'This payment has already been used for a guess.' },
        { status: 400 }
      );
    }

    // Ensure we have a jackpot row
    let jackpot = await prisma.jackpot.findFirst();
    if (!jackpot) {
      jackpot = await prisma.jackpot.create({
        data: {
          baseAmount: 20000,
          currentAmount: 20000,
          growthPerDonation: 14, // 70% of $20
        },
      });
    }

    // Grow the jackpot by one donation's share
    const grownAmount = jackpot.currentAmount + jackpot.growthPerDonation;

    const isWinner = code === CORRECT_CODE;

    // Save the guess
    const guess = await prisma.guess.create({
      data: {
        code,
        isWinner,
        sessionId,
      },
    });

    // Update the jackpot depending on win/lose
    if (isWinner) {
      // Winner gets the newly grown jackpot; reset for next round
      // (You would actually pay out guess + jackpot.currentAmount + growthPerDonation in real life)
      await prisma.jackpot.update({
        where: { id: jackpot.id },
        data: {
          currentAmount: jackpot.baseAmount,
        },
      });

      return NextResponse.json({
        message:
          '🎉 You guessed the correct code! In the real system, this would trigger the current jackpot payout.',
        isWinner: true,
        guessId: guess.id,
      });
    } else {
      // No winner: keep the grown jackpot for next time
      await prisma.jackpot.update({
        where: { id: jackpot.id },
        data: {
          currentAmount: grownAmount,
        },
      });

      return NextResponse.json({
        message:
          'No match this time — but your guess was recorded and the jackpot has grown!',
        isWinner: false,
        guessId: guess.id,
      });
    }
  } catch (err) {
    console.error('Error in /api/guess', err);
    return NextResponse.json(
      { error: 'Something went wrong on the server.' },
      { status: 500 }
    );
  }
}
