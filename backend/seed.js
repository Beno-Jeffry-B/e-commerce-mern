import mongoose from "mongoose";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import Category from "./models/categoryModel.js";
import Product from "./models/productModel.js";
import User from "./models/userModel.js";

dotenv.config({ path: ".env" });

const seedDatabase = async () => {
    try {
        await connectDB();

        console.log("Clearing existing data...");
        await Category.deleteMany();
        await Product.deleteMany();

        console.log("Inserting categories...");
        const categories = await Category.insertMany([
            { name: "Electronics" },
            { name: "Clothing" },
            { name: "Home & Kitchen" },
        ]);

        console.log("Generating 70 products...");
        const productsArray = [];

        const brands = {
            "Electronics": ["Apple", "Samsung", "Sony", "Logitech", "Dell"],
            "Clothing": ["Nike", "Adidas", "Levi's", "H&M", "Zara"],
            "Home & Kitchen": ["Breville", "Vitamix", "Dyson", "IKEA", "KitchenAid"]
        };

        const images = {
            "Electronics": [
                "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
                "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
                "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
                "https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
                "https://images.unsplash.com/photo-1546868871-7041f2a55e12?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
            ],
            "Clothing": [
                "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
                "https://images.unsplash.com/photo-1542272604-787c3835535d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
                "https://images.unsplash.com/photo-1542291026-7eec264c27ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
                "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
                "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
            ],
            "Home & Kitchen": [
                "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
                "https://images.unsplash.com/photo-1585250085461-8ebec1af07a8?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
                "https://images.unsplash.com/photo-1556910103-1c02745aae4d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
                "https://images.unsplash.com/photo-1584285418504-03f569a91fc3?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
                "https://images.unsplash.com/photo-1590795493203-aa06f52862d4?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
            ]
        };

        for (let i = 1; i <= 70; i++) {
            // Distribute items evenly among the 3 categories
            const catObj = categories[i % 3];
            const catName = catObj.name;

            const randomBrand = brands[catName][Math.floor(Math.random() * brands[catName].length)];
            const randomImage = images[catName][Math.floor(Math.random() * images[catName].length)];
            const randomPrice = (Math.random() * 500 + 10).toFixed(2);
            const randomRating = (Math.random() * 2 + 3).toFixed(1);

            productsArray.push({
                name: `${catName} Item #${i}`,
                image: randomImage,
                brand: randomBrand,
                quantity: Math.floor(Math.random() * 100),
                category: catObj._id,
                description: `This is high-quality test item #${i} in the ${catName} category from ${randomBrand}. Features premium materials and modern design.`,
                price: Number(randomPrice),
                countInStock: Math.floor(Math.random() * 50) + 1,
                rating: Number(randomRating),
                numReviews: Math.floor(Math.random() * 500)
            });
        }

        await Product.insertMany(productsArray);

        console.log("70 Products seeded successfully!");
        process.exit(0);
    } catch (error) {
        console.error("Error seeding data:", error);
        process.exit(1);
    }
};

seedDatabase();
