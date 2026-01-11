import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: '2024-06-20',
});

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required.' },
        { status: 400 }
      );
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd', // adjust later if needed
            unit_amount: 2000, // $20 in cents
            product_data: {
              name: 'Charity Guess Entry',
              description:
                'One $20 donation that grants one guess at the 7-digit safe code.',
            },
          },
          quantity: 1,
        },
      ],
      customer_email: email,
      success_url: 'http://localhost:3000/guess?session_id={CHECKOUT_SESSION_ID}',
      cancel_url: 'http://localhost:3000/?canceled=true',
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error('Error creating checkout session', err);
    return NextResponse.json(
      { error: 'Failed to create checkout session.' },
      { status: 500 }
    );
  }
}
