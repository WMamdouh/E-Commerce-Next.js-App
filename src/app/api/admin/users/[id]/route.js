import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../auth/[...nextauth]/route';

export const dynamic = 'force-dynamic';

export async function PATCH(req, { params }) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'Admin') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const body = await req.json();
    const updates = {};

    if (body.action === 'approve') {
      updates.approvalStatus = 'approved';
      updates.isActive = true;
      updates.deletedAt = null;
    } else if (body.action === 'restrict') {
      updates.approvalStatus = 'restricted';
      updates.isActive = false;
    } else if (body.action === 'restore') {
      updates.approvalStatus = 'approved';
      updates.isActive = true;
      updates.deletedAt = null;
    } else if (body.action === 'softDelete') {
      updates.isActive = false;
      updates.deletedAt = new Date();
      updates.approvalStatus = 'restricted';
    } else {
      return NextResponse.json({ message: 'Invalid action' }, { status: 400 });
    }

    if (session.user.id === id && (body.action === 'restrict' || body.action === 'softDelete')) {
      return NextResponse.json({ message: 'Cannot restrict your own admin account' }, { status: 400 });
    }

    const user = await User.findByIdAndUpdate(id, updates, { new: true }).select('-password');
    if (!user) return NextResponse.json({ message: 'User not found' }, { status: 404 });
    return NextResponse.json(user);
  } catch (error) {
    return NextResponse.json({ message: 'Error updating user', error: error.message }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== 'Admin') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    if (session.user.id === id) {
      return NextResponse.json({ message: 'Cannot delete your own admin account' }, { status: 400 });
    }

    await dbConnect();
    await User.findByIdAndUpdate(id, {
      isActive: false,
      deletedAt: new Date(),
      approvalStatus: 'restricted'
    });
    return NextResponse.json({ message: 'User soft deleted successfully' });
  } catch (error) {
    return NextResponse.json({ message: 'Error deleting user', error: error.message }, { status: 500 });
  }
}
