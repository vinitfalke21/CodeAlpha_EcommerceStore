
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Product = require("./models/Product");

dotenv.config();

const products = [
    { name: "Headphones", price: 1499, category: "Electronics", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400", description: "High quality wireless headphones." },
    { name: "Smart Watch", price: 1999, category: "Electronics", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400", description: "Modern smartwatch with fitness tracking." },
    { name: "Laptop", price: 45999, category: "Electronics", image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400", description: "Powerful laptop for work and study." },
    { name: "Smartphone", price: 18999, category: "Electronics", image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400", description: "Latest smartphone with modern features." },
    { name: "Wireless Mouse", price: 599, category: "Accessories", image: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=400", description: "Comfortable wireless computer mouse." },
    { name: "Keyboard", price: 899, category: "Accessories", image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400", description: "Premium keyboard for everyday use." },
    { name: "Bluetooth Speaker", price: 1299, category: "Electronics", image: "https://myspeaker.cc/uploads/image/20250725/1753519097.png", description: "Portable speaker with clear sound." },
    { name: "Digital Camera", price: 29999, category: "Electronics", image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400", description: "Capture beautiful photos and videos." },
    { name: "Tablet", price: 15999, category: "Electronics", image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400", description: "Portable tablet for entertainment and study." },
    { name: "Monitor", price: 8999, category: "Electronics", image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400", description: "Full HD monitor for work and gaming." },
    { name: "Running Shoes", price: 1799, category: "Fashion", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400", description: "Comfortable shoes for daily running." },
    { name: "Backpack", price: 999, category: "Accessories", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400", description: "Stylish backpack for college and travel." },
    { name: "Sunglasses", price: 799, category: "Fashion", image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=400", description: "Trendy sunglasses with stylish design." },
    { name: "Wallet", price: 499, category: "Accessories", image: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=400", description: "Premium wallet for everyday use." },
    { name: "T-Shirt", price: 599, category: "Fashion", image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400", description: "Comfortable casual cotton T-shirt." },
    { name: "Jeans", price: 1299, category: "Fashion", image: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=400", description: "Classic denim jeans for everyday wear." },
    { name: "Power Bank", price: 1099, category: "Electronics", image: "https://en.sunwoda.com/upload/portal/20200831/f1f6d88d1e8dd67c7aead0551f416eec.png", description: "Portable power bank for charging devices." },
    { name: "Gaming Mouse", price: 1499, category: "Accessories", image: "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=400", description: "Precision gaming mouse for gamers." },
    { name: "Smart TV", price: 24999, category: "Electronics", image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400", description: "Smart television for entertainment." },
    { name: "Wireless Earbuds", price: 1599, category: "Electronics", image: "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=400", description: "Compact wireless earbuds with great sound." }
];

async function seedProducts() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("MongoDB Connected!");

        for (const product of products) {
            await Product.updateOne(
                { name: product.name },
                { $set: product },
                { upsert: true }
            );
        }

        console.log("20 Products Added Successfully!");
    } catch (error) {
        console.log("Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
}

seedProducts();
