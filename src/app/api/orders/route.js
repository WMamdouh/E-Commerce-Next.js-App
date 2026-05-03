import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Order from '@/models/Order';
import Cart from '@/models/Cart';
import User from '@/models/User';
import Product from '@/models/Product';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';

export async function POST(req) {
  try {
    await dbConnect();
    const session = await getServerSession(authOptions);
    const body = await req.json();
    const { items, paymentMethod, guestInfo, shippingAddress, paymentReference = "" } = body;

    let user = null;
    if (session) {
      user = session.user.id;
    } else {
      if (!guestInfo?.name || !guestInfo?.email || !guestInfo?.address) {
        return NextResponse.json({ message: 'Guest info (name, email, address) is required' }, { status: 400 });
      }
    }

    let sourceItems = Array.isArray(items) ? items : [];
    if (user && sourceItems.length === 0) {
      const userCart = await Cart.findOne({ user }).lean();
      sourceItems = userCart?.items || [];
    }

    if (sourceItems.length === 0) {
      return NextResponse.json({ message: 'No items to place order' }, { status: 400 });
    }

    const normalizedItems = [];
    let subtotal = 0;
    for (const item of sourceItems) {
      const productId = String(item.product || item.productId);
      const quantity = Number(item.quantity || 0);
      if (!productId || Number.isNaN(quantity) || quantity <= 0) continue;

      const product = await Product.findById(productId).lean();
      if (!product || product.isActive === false) {
        return NextResponse.json({ message: `Product unavailable: ${item.name || productId}` }, { status: 400 });
      }
      if (product.stock < quantity) {
        return NextResponse.json({ message: `Insufficient stock for ${product.title}` }, { status: 400 });
      }

      const linePrice = Number(product.price);
      subtotal += linePrice * quantity;
      normalizedItems.push({
        product: String(product._id),
        name: product.title,
        quantity,
        price: linePrice
      });
    }

    if (normalizedItems.length === 0) {
      return NextResponse.json({ message: 'No valid order items' }, { status: 400 });
    }

    const shippingFee = subtotal >= 100 ? 0 : 10;
    const taxAmount = Number((subtotal * 0.08).toFixed(2));
    const discountAmount = 0;
    const calculatedTotal = Number((subtotal + shippingFee + taxAmount - discountAmount).toFixed(2));

    if (!['Stripe', 'PayPal', 'Razorpay', 'COD', 'Wallet'].includes(paymentMethod)) {
      return NextResponse.json({ message: 'Invalid payment method' }, { status: 400 });
    }

    if (paymentMethod === 'Wallet') {
      if (!session) return NextResponse.json({ message: 'Must be logged in to use wallet' }, { status: 400 });
      const userData = await User.findById(user);
      if (userData.walletBalance < calculatedTotal) {
        return NextResponse.json({ message: 'Insufficient wallet balance' }, { status: 400 });
      }
      userData.walletBalance -= calculatedTotal;
      await userData.save();
    }

    const order = await Order.create({
      user,
      guestInfo: user ? undefined : guestInfo,
      items: normalizedItems,
      subtotal,
      shippingFee,
      taxAmount,
      discountAmount,
      totalAmount: calculatedTotal,
      paymentMethod,
      paymentStatus: paymentMethod === 'Wallet' ? 'paid' : (paymentMethod === 'COD' ? 'pending' : 'pending'),
      paymentReference,
      shippingAddress
    });

    for (const item of normalizedItems) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } });
    }

    if (user) {
      await Cart.findOneAndUpdate({ user }, { items: [] });
    }

    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: 'Error creating order', error: error.message }, { status: 500 });
  }
}

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

    await dbConnect();
    const { searchParams } = new URL(req.url);
    const filter = { user: session.user.id };

    const orders = await Order.find(filter).sort({ createdAt: -1 });
    return NextResponse.json(orders);
  } catch (error) {
    return NextResponse.json({ message: 'Error fetching orders', error: error.message }, { status: 500 });
  }
}
