const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: false },
  role: { type: String, enum: ['Customer', 'Seller', 'Admin'], default: 'Customer' },
  isActive: { type: Boolean, default: true },
  walletBalance: { type: Number, default: 0 }
});

const User = mongoose.models.User || mongoose.model('User', UserSchema);

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGODB_URL);
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    let admin = await User.findOne({ email: 'admin@example.com' });
    if (!admin) {
      await User.create({
        name: 'Super Admin',
        email: 'admin@example.com',
        password: hashedPassword,
        role: 'Admin'
      });
      console.log("Admin account successfully created!");
    } else {
      admin.role = 'Admin';
      admin.password = hashedPassword;
      await admin.save();
      console.log("Existing account upgraded to Admin!");
    }
  } catch (error) {
    console.error("Failed to create admin:", error);
  } finally {
    process.exit(0);
  }
}

createAdmin();
