import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Category from '@/models/Category';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await dbConnect();
    let categories = await Category.find({}).sort({ name: 1 });
    if (categories.length === 0) {
      const defaultCategories = [
        { name: "electronics", description: "Phones, laptops, gadgets and accessories" },
        { name: "men's clothing", description: "Apparel and fashion for men" },
        { name: "women's clothing", description: "Apparel and fashion for women" },
        { name: "jewelery", description: "Jewelry and luxury accessories" },
        { name: "home", description: "Home essentials and decor" }
      ];
      await Category.insertMany(defaultCategories);
      categories = await Category.find({}).sort({ name: 1 });
    }
    return NextResponse.json(categories);
  } catch (error) {
    return NextResponse.json({ message: 'Error fetching categories', error: error.message }, { status: 500 });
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
    const category = await Category.create({
      name: body.name,
      description: body.description || ""
    });
    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: 'Error creating category', error: error.message }, { status: 500 });
  }
}
