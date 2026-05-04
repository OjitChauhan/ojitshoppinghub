import mongoose from "mongoose";
import dotenv from "dotenv";
import natural from "natural";
import path from "path";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

mongoose.connect(process.env.MONGO_URI);

const ProductSchema = new mongoose.Schema({}, { strict: false });
const Product = mongoose.model("Product", ProductSchema);

async function run() {
  const allProducts = await Product.find({}).limit(50);
  console.log("Found", allProducts.length, "products");

  if (allProducts.length === 0) {
    console.log("No products");
    process.exit(0);
  }

  // Pick first 2 products as 'viewed'
  const interactionProducts = allProducts.slice(0, 2);
  const otherProducts = allProducts.slice(2);
  
  const profileName = "User Profile";
  let profileDescription = interactionProducts.map(p => `${p.name} ${p.description} ${p.brand}`).join(" ");
  const profileCategory = { name: interactionProducts.map(p => p.category?.name || "Cat").join(" ") };
  const userProfile = {
      _id: "user-profile",
      name: profileName,
      description: profileDescription,
      brand: "",
      category: profileCategory,
      price: 0
  };

  const TfIdf = natural.TfIdf;
  const newTfIdf = new TfIdf();

  otherProducts.forEach(p => {
      const categoryName = p.category?.name || "Cat";
      const content = `${p.name} ${p.description} ${p.brand} ${p.brand} ${p.brand} ${categoryName} ${categoryName} ${categoryName}`;
      newTfIdf.addDocument(content);
  });

  const targetCategory = userProfile.category?.name || "";
  const targetContent = `${userProfile.name} ${userProfile.description} ${userProfile.brand} ${userProfile.brand} ${userProfile.brand} ${targetCategory} ${targetCategory} ${targetCategory}`;

  console.log("Target Content:", targetContent.substring(0, 100), "...");

  const nlpScores = new Array(otherProducts.length).fill(0);
  newTfIdf.tfidfs(targetContent, function(i, measure) {
      nlpScores[i] = measure;
  });

  console.log("Scores sample:", nlpScores.slice(0, 5));
  
  const hasNonZero = nlpScores.some(s => s > 0);
  console.log("Has non-zero scores?", hasNonZero);

  process.exit(0);
}

run();
