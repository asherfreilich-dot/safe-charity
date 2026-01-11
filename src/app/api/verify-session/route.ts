import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: '2024-06-20',
});

export async function POST(req: NextRequest) {
  try {
    const { sessionId } = await req.json();

    if (!sessionId) {
      return NextResponse.json(
        { error: 'sessionId is required.' },
        { status: 400 }
      );
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);

    return NextResponse.json({
      id: session.id,
      payment_status: session.payment_status,
      amount_total: session.amount_total,
      currency: session.currency,
      // NEW: try to return the user's email
      email:
        session.customer_details?.email ??
        session.customer_email ??
        null,
    });
  } catch (err) {
    console.error('Error verifying session', err);
    return NextResponse.json(
      { error: 'Failed to verify session.' },
      { status: 500 }
    );
  }
}
