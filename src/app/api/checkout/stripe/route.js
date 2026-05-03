import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import dbConnect from '@/lib/db';
import Product from '@/models/Product';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2023-10-16',
});

export async function POST(req) {
  try {
    await dbConnect();
    const { items = [], currency = 'usd' } = await req.json();
    let subtotal = 0;
    for (const item of items) {
      const product = await Product.findById(String(item.product || item.productId)).lean();
      if (!product || !product.isActive) {
        return NextResponse.json({ message: 'Product unavailable for checkout' }, { status: 400 });
      }
      const quantity = Number(item.quantity || 0);
      if (quantity <= 0) continue;
      subtotal += Number(product.price) * quantity;
    }
    const shippingFee = subtotal >= 100 ? 0 : 10;
    const taxAmount = subtotal * 0.08;
    const amount = subtotal + shippingFee + taxAmount;
    if (amount <= 0) return NextResponse.json({ message: 'Invalid amount' }, { status: 400 });

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // convert to cents
      currency,
      automatic_payment_methods: {
        enabled: true,
      },
    });

    return NextResponse.json({ clientSecret: paymentIntent.client_secret });
  } catch (error) {
    return NextResponse.json({ message: 'Error creating payment intent', error: error.message }, { status: 500 });
  }
}
