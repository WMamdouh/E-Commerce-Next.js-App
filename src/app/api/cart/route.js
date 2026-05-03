import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Cart from '@/models/Cart';
import Product from '@/models/Product';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

    await dbConnect();
    let cart = await Cart.findOne({ user: session.user.id });
    
    if (!cart) {
      cart = await Cart.create({ user: session.user.id, items: [] });
    }

    return NextResponse.json(cart);
  } catch (error) {
    return NextResponse.json({ message: 'Error fetching cart', error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

    await dbConnect();
    const { productId, name, price, image, quantity } = await req.json();
    const safeProductId = String(productId); // Ensure it is treated as a string!
    const safeQuantity = Number(quantity || 0);
    if (!safeProductId || Number.isNaN(safeQuantity) || safeQuantity === 0) {
      return NextResponse.json({ message: 'Invalid cart payload' }, { status: 400 });
    }

    let cart = await Cart.findOne({ user: session.user.id });
    if (!cart) {
      cart = await Cart.create({ user: session.user.id, items: [] });
    }

    const itemIndex = cart.items.findIndex(p => String(p.productId) === safeProductId);

    if (itemIndex > -1) {
      const nextQty = cart.items[itemIndex].quantity + safeQuantity;
      if (nextQty > 0) {
        const product = await Product.findById(safeProductId).select('stock');
        if (!product) return NextResponse.json({ message: 'Product not found' }, { status: 404 });
        if (nextQty > product.stock) {
          return NextResponse.json({ message: 'Not enough stock available' }, { status: 400 });
        }
      }
      cart.items[itemIndex].quantity = nextQty;
      if (cart.items[itemIndex].quantity <= 0) {
         cart.items.splice(itemIndex, 1);
      }
    } else {
      if (safeQuantity > 0) {
        const product = await Product.findById(safeProductId).select('stock');
        if (!product) return NextResponse.json({ message: 'Product not found' }, { status: 404 });
        if (safeQuantity > product.stock) {
          return NextResponse.json({ message: 'Not enough stock available' }, { status: 400 });
        }
        cart.items.push({ productId: safeProductId, name, price, image, quantity: safeQuantity });
      }
    }

    await cart.save();
    return NextResponse.json(cart);
  } catch (error) {
    return NextResponse.json({ message: 'Error updating cart', error: error.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

    await dbConnect();
    const { productId } = await req.json();
    const safeProductId = String(productId);
    const cart = await Cart.findOne({ user: session.user.id });
    if (!cart) return NextResponse.json({ message: 'Cart not found' }, { status: 404 });

    cart.items = cart.items.filter((item) => String(item.productId) !== safeProductId);
    await cart.save();

    return NextResponse.json(cart);
  } catch (error) {
    return NextResponse.json({ message: 'Error removing item', error: error.message }, { status: 500 });
  }
}
