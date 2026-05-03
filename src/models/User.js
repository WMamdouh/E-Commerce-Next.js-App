import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String },
  phone: { type: String },
  role: { type: String, enum: ['Customer', 'Seller', 'Admin'], default: 'Customer' },
  approvalStatus: { type: String, enum: ['pending', 'approved', 'restricted'], default: 'approved' },
  address: {
    street: String,
    city: String,
    state: String,
    zip: String,
    country: String
  },
  walletBalance: { type: Number, default: 0 },
  wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  isActive: { type: Boolean, default: true }, // for soft delete
  deletedAt: { type: Date, default: null }
}, { timestamps: true });

export default mongoose.models.User || mongoose.model('User', UserSchema);
