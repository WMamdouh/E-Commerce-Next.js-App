import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { amount } = await req.json();
    if (!amount || Number(amount) <= 0) {
      return NextResponse.json({ message: 'Invalid amount' }, { status: 400 });
    }

    return NextResponse.json({
      provider: 'Razorpay',
      status: 'created',
      message: 'Integrate Razorpay order and signature verification before capture.'
    });
  } catch (error) {
    return NextResponse.json({ message: 'Razorpay checkout error', error: error.message }, { status: 500 });
  }
}
