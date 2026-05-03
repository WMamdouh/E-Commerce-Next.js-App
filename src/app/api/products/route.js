import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Product from '@/models/Product';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q')?.trim();
    const category = searchParams.get('category')?.trim();
    const minPrice = Number(searchParams.get('minPrice') || 0);
    const maxPriceRaw = searchParams.get('maxPrice');
    const inStock = searchParams.get('inStock');
    const maxPrice = maxPriceRaw ? Number(maxPriceRaw) : null;

    const query = { isActive: { $ne: false } };
    if (q) query.title = { $regex: q, $options: 'i' };
    if (category) query.category = category;
    if (!Number.isNaN(minPrice) || maxPrice !== null) {
      query.price = {};
      if (!Number.isNaN(minPrice)) query.price.$gte = minPrice;
      if (maxPrice !== null && !Number.isNaN(maxPrice)) query.price.$lte = maxPrice;
    }
    if (inStock === 'true') {
      query.stock = { $gt: 0 };
    }

    const products = await Product.find(query).sort({ createdAt: -1 });
    return NextResponse.json(products);
  } catch (error) {
    return NextResponse.json({ message: 'Error fetching products', error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user.role !== 'Admin' && session.user.role !== 'Seller')) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const body = await req.json();
    
    const product = await Product.create(body);
    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: 'Error creating product', error: error.message }, { status: 500 });
  }
}
