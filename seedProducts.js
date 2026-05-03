require('dotenv').config({ path: '.env.local' });
const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    image: { type: String },
    stock: { type: Number, required: true, default: 100 },
    category: { type: String, required: true },
    rating: {
      rate: { type: Number, default: 0 },
      count: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

const Product =
  mongoose.models.Product || mongoose.model('Product', ProductSchema);

const sampleProducts = [
  // ELECTRONICS (6)
  {
    title: "Smartphone Pro",
    price: 699.99,
    description: "Latest flagship smartphone.",
    category: "electronics",
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.8, count: 950 }
  },
  {
    title: "Wireless Headphones",
    price: 299.99,
    description: "Noise cancelling headphones.",
    category: "electronics",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.9, count: 850 }
  },
  {
    title: "Smart Watch",
    price: 199.99,
    description: "Advanced fitness smartwatch.",
    category: "electronics",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.7, count: 500 }
  },
  {
    title: "Gaming Laptop",
    price: 1200,
    description: "High performance gaming laptop.",
    category: "electronics",
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.8, count: 420 }
  },
  {
    title: "Bluetooth Speaker",
    price: 60,
    description: "Portable speaker with deep bass.",
    category: "electronics",
    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.5, count: 310 }
  },
  {
    title: "Tablet Device",
    price: 250,
    description: "High performance tablet.",
    category: "electronics",
    image: "https://images.unsplash.com/photo-1587033411391-5d9e51cce126?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.6, count: 370 }
  },

  // MEN CLOTHING (6)
  {
    title: "Men Denim Jeans",
    price: 55,
    description: "Classic blue jeans for men.",
    category: "men's clothing",
    image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.5, count: 330 }
  },
  {
    title: "Men T-Shirt",
    price: 25,
    description: "Comfortable cotton t-shirt.",
    category: "men's clothing",
    image: "https://images.unsplash.com/photo-1520975958225-1b3f7a7f9f10?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.4, count: 210 }
  },
  {
    title: "Men Jacket",
    price: 120,
    description: "Winter jacket for men.",
    category: "men's clothing",
    image: "https://images.unsplash.com/photo-1520975693411-b5f6c9d9b1f3?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.7, count: 290 }
  },
  {
    title: "Men Sneakers",
    price: 90,
    description: "Sport sneakers for daily wear.",
    category: "men's clothing",
    image: "https://images.unsplash.com/photo-1528701800489-20be3c0d2b1f?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.6, count: 280 }
  },
  {
    title: "Men Hoodie",
    price: 65,
    description: "Warm cotton hoodie.",
    category: "men's clothing",
    image: "https://images.unsplash.com/photo-1520975682031-ae8d3d1c2f9b?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.6, count: 240 }
  },
  {
    title: "Men Formal Shirt",
    price: 45,
    description: "Office formal shirt.",
    category: "men's clothing",
    image: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.5, count: 180 }
  },

  // WOMEN CLOTHING (6)
  {
    title: "Women Dress",
    price: 80,
    description: "Elegant summer dress.",
    category: "women's clothing",
    image: "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.8, count: 400 }
  },
  {
    title: "Women Top",
    price: 35,
    description: "Stylish casual top.",
    category: "women's clothing",
    image: "https://images.unsplash.com/photo-1520975916090-3105956dac38?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.5, count: 220 }
  },
  {
    title: "Women Jacket",
    price: 110,
    description: "Fashion winter jacket.",
    category: "women's clothing",
    image: "https://images.unsplash.com/photo-1520975869015-9b9c9c9c9c9c?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.7, count: 300 }
  },
  {
    title: "Women Bag",
    price: 95,
    description: "Luxury handbag.",
    category: "women's clothing",
    image: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.9, count: 500 }
  },
  {
    title: "Women Shoes",
    price: 85,
    description: "Elegant heels.",
    category: "women's clothing",
    image: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.6, count: 260 }
  },
  {
    title: "Women Jeans",
    price: 60,
    description: "Slim fit jeans.",
    category: "women's clothing",
    image: "https://images.unsplash.com/photo-1584370848010-d7fe6bc767ec?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.5, count: 240 }
  },

  // JEWELERY (6)
  {
    title: "Gold Watch",
    price: 250,
    description: "Luxury gold watch.",
    category: "jewelery",
    image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.9, count: 430 }
  },
  {
    title: "Diamond Ring",
    price: 500,
    description: "Elegant diamond ring.",
    category: "jewelery",
    image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.9, count: 600 }
  },
  {
    title: "Silver Necklace",
    price: 120,
    description: "Stylish silver necklace.",
    category: "jewelery",
    image: "https://images.unsplash.com/photo-1602173574767-37ac01994b2a?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.7, count: 320 }
  },
  {
    title: "Luxury Sunglasses",
    price: 90,
    description: "Premium sunglasses.",
    category: "jewelery",
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.6, count: 400 }
  },
  {
    title: "Bracelet",
    price: 75,
    description: "Gold plated bracelet.",
    category: "jewelery",
    image: "https://images.unsplash.com/photo-1602173574767-37ac01994b2a?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.6, count: 210 }
  },
  {
    title: "Luxury Perfume",
    price: 110,
    description: "Long lasting fragrance.",
    category: "jewelery",
    image: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.7, count: 320 }
  },

  // HOME (6)
  {
    title: "Wooden Desk",
    price: 320,
    description: "Modern office desk.",
    category: "home",
    image: "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.8, count: 140 }
  },
  {
    title: "Office Chair",
    price: 200,
    description: "Comfortable chair.",
    category: "home",
    image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.6, count: 190 }
  },
  {
    title: "Coffee Maker",
    price: 99,
    description: "Automatic coffee machine.",
    category: "home",
    image: "https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.7, count: 260 }
  },
  {
    title: "Desk Lamp",
    price: 35,
    description: "LED study lamp.",
    category: "home",
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.6, count: 150 }
  },
  {
    title: "Smart TV",
    price: 599,
    description: "4K Ultra HD TV.",
    category: "home",
    image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.8, count: 540 }
  },
  {
    title: "Air Conditioner",
    price: 450,
    description: "Energy efficient AC.",
    category: "home",
    image: "https://images.unsplash.com/photo-1581579185169-21b0c5a7b1d2?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.6, count: 300 }
  }
];

async function seed() {
  try {
    if (!process.env.MONGODB_URL) {
      throw new Error("MONGODB_URL is missing in .env.local");
    }

    await mongoose.connect(process.env.MONGODB_URL);

    await Product.deleteMany({});
    await Product.insertMany(sampleProducts);

    console.log(`Seeded ${sampleProducts.length} products successfully 🚀`);
  } catch (e) {
    console.error("Seed error:", e.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seed();