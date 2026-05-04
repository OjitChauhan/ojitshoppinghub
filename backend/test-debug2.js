import mongoose from "mongoose";
import dotenv from "dotenv";
import natural from "natural";
import path from "path";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

mongoose.connect(process.env.MONGO_URI);

const ProductSchema = new mongoose.Schema({ name: String, description: String, brand: String, category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' } }, { strict: false });
const Product = mongoose.model("Product", ProductSchema);
const Category = mongoose.model("Category", new mongoose.Schema({ name: String }));

async function run() {
  const allProducts = await Product.find({}).populate("category").limit(50);

  // Take a real product
  const targetId = allProducts[10]._id; // Random product
  console.log("Testing with product:", allProducts[10].name);

  const res = await fetch("http://localhost:5000/api/products/recommendations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ activity: [targetId.toString()] })
  });

  const data = await res.json();
  const recs = data.map(d => ({ name: d.name, score: d.score || 'none' }));
  console.log("Recommendations for", allProducts[10].name, ":");
  console.table(recs);
  process.exit(0);
}

run();
