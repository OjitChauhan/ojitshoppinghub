import asyncHandler from "../middlewares/asyncHandler.js";
import Product from "../models/productModel.js";
import User from "../models/userModel.js";
import { getSimilarProducts } from "../utils/recommendationEngine.js";
import natural from "natural";

const Analyzer = natural.SentimentAnalyzer;
const stemmer = natural.PorterStemmer;
const analyzer = new Analyzer("English", stemmer, "afinn");

const addProduct = asyncHandler(async (req, res) => {
  try {
    const { name, description, price, category, quantity, brand } = req.fields;

    // Validation
    switch (true) {
      case !name:
        return res.json({ error: "Name is required" });
      case !brand:
        return res.json({ error: "Brand is required" });
      case !description:
        return res.json({ error: "Description is required" });
      case !price:
        return res.json({ error: "Price is required" });
      case !category:
        return res.json({ error: "Category is required" });
      case !quantity:
        return res.json({ error: "Quantity is required" });
    }

    const product = new Product({ ...req.fields });
    await product.save();
    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(400).json(error.message);
  }
});

const updateProductDetails = asyncHandler(async (req, res) => {
  try {
    const { name, description, price, category, quantity, brand } = req.fields;

    // Validation
    switch (true) {
      case !name:
        return res.json({ error: "Name is required" });
      case !brand:
        return res.json({ error: "Brand is required" });
      case !description:
        return res.json({ error: "Description is required" });
      case !price:
        return res.json({ error: "Price is required" });
      case !category:
        return res.json({ error: "Category is required" });
      case !quantity:
        return res.json({ error: "Quantity is required" });
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { ...req.fields },
      { new: true }
    );

    await product.save();

    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(400).json(error.message);
  }
});

const removeProduct = asyncHandler(async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

const fetchProducts = asyncHandler(async (req, res) => {
  try {
    const pageSize = 6;

    const keyword = req.query.keyword
      ? {
        name: {
          $regex: req.query.keyword,
          $options: "i",
        },
      }
      : {};

    const count = await Product.countDocuments({ ...keyword });
    const products = await Product.find({ ...keyword }).limit(pageSize);

    res.json({
      products,
      page: 1,
      pages: Math.ceil(count / pageSize),
      hasMore: false,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server Error" });
  }
});

const fetchProductById = asyncHandler(async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate("category");
    if (product) {
      return res.json(product);
    } else {
      res.status(404);
      throw new Error("Product not found");
    }
  } catch (error) {
    console.error(error);
    res.status(404).json({ error: "Product not found" });
  }
});

const fetchAllProducts = asyncHandler(async (req, res) => {
  try {
    const products = await Product.find({})
      .populate("category")
      .limit(12)
      .sort({ createAt: -1 });

    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server Error" });
  }
});

const addProductReview = asyncHandler(async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);

    if (product) {
      // const alreadyReviewed = product.reviews.find(
      //   (r) => r.user.toString() === req.user._id.toString()
      // );

      // if (alreadyReviewed) {
      //   res.status(400);
      //   throw new Error("Product already reviewed");
      // }

      const sentimentScore = analyzer.getSentiment(comment.split(/\s+/));

      const review = {
        name: req.user.username,
        rating: Number(rating),
        comment,
        user: req.user._id,
        sentimentScore,
      };

      product.reviews.push(review);

      product.numReviews = product.reviews.length;

      product.rating =
        product.reviews.reduce((acc, item) => item.rating + acc, 0) /
        product.reviews.length;

      await product.save();
      res.status(201).json({ message: "Review added" });
    } else {
      res.status(404);
      throw new Error("Product not found");
    }
  } catch (error) {
    console.error(error);
    res.status(400).json(error.message);
  }
});

const fetchTopProducts = asyncHandler(async (req, res) => {
  try {
    const products = await Product.find({}).sort({ rating: -1 }).limit(4);
    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(400).json(error.message);
  }
});

const fetchNewProducts = asyncHandler(async (req, res) => {
  try {
    const products = await Product.find().sort({ _id: -1 }).limit(5);
    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(400).json(error.message);
  }
});

const filterProducts = asyncHandler(async (req, res) => {
  try {
    const { checked, radio } = req.body;

    let args = {};
    if (checked.length > 0) args.category = checked;
    if (radio.length) args.price = { $gte: radio[0], $lte: radio[1] };

    const products = await Product.find(args);
    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server Error" });
  }
});

const fetchRelatedProducts = asyncHandler(async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id).populate("category");

    if (product) {
      // Fetch all products for analysis
      // In a production app with millions of items, we would cache this or use a vector database
      const allProducts = await Product.find({}).populate("category");

      const related = getSimilarProducts(product, allProducts, 12);

      res.json(related);
    } else {
      res.status(404);
      throw new Error("Product not found");
    }
  } catch (error) {
    console.error(error);
    res.status(400).json(error.message);
  }
});

export const getDynamicRecommendations = async ({ userId, favorites = [], history = [], activity = [] }) => {
  let localInteractions = [...favorites, ...history, ...activity];
  let userSearchHistory = [];

  if (userId) {
    const user = await User.findById(userId);
    if (user) {
      localInteractions.push(...(user.viewedProducts || []).map(String));
      userSearchHistory = user.searchHistory || [];

      // Also fetch user's reviews with high sentiment/rating
      const highRatedProducts = await Product.find({
        reviews: {
          $elemMatch: {
            user: userId,
            $or: [{ rating: { $gte: 4 } }, { sentimentScore: { $gt: 0.5 } }],
          },
        },
      });
      localInteractions.push(...highRatedProducts.map(p => p._id.toString()));
    }
  }

  // Combine all IDs into a single unique array and filter out nulls/falsy
  const allInteractionIds = [...new Set(localInteractions)].filter(Boolean);

  // Verify if we have any interactions to base recommendations on
  if (allInteractionIds.length === 0 && userSearchHistory.length === 0) {
    const products = await Product.find({}).sort({ rating: -1 }).limit(10).populate("category");
    return products;
  }

  // 1. Fetch full Product objects for the user's interaction history
  const interactionProducts = await Product.find({ _id: { $in: allInteractionIds } }).populate("category");

  // 2. Create a "User Profile" (Combined Text)
  const profileName = "User Profile";
  let profileDescription = interactionProducts.map(p => `${p.name} ${p.description} ${p.brand}`).join(" ");
  
  if (userSearchHistory.length > 0) {
    profileDescription += " " + userSearchHistory.join(" ");
  }

  const profileCategory = { name: interactionProducts.map(p => p.category?.name).join(" ") };

  const validPrices = interactionProducts.map(p => p.price).filter(p => p && p > 0);
  const profilePrice = validPrices.length > 0 ? (validPrices.reduce((a, b) => a + b, 0) / validPrices.length) : 0;

  const userProfile = {
    _id: "user-profile",
    name: profileName,
    description: profileDescription,
    brand: "",
    category: profileCategory,
    price: profilePrice
  };

  const allProducts = await Product.find({ _id: { $nin: allInteractionIds } }).populate("category");

  const recommendations = getSimilarProducts(userProfile, allProducts, 10);

  if (recommendations.length < 5) {
    const topProducts = await Product.find({ _id: { $nin: allInteractionIds } }).sort({ rating: -1 }).limit(10 - recommendations.length);
    const recommendationIds = new Set(recommendations.map(r => r._id.toString()));
    const newAdditions = topProducts.filter(r => !recommendationIds.has(r._id.toString()));
    return [...recommendations, ...newAdditions];
  }

  return recommendations;
};

const fetchRecommendations = asyncHandler(async (req, res) => {
  try {
    const { favorites = [], history = [], activity = [], userId } = req.body;
    const finalRecs = await getDynamicRecommendations({ userId, favorites, history, activity });
    res.json(finalRecs);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server Error" });
  }
});

const compareProducts = asyncHandler(async (req, res) => {
  try {
    const { ids } = req.body;
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ error: "Product IDs are required" });
    }
    const products = await Product.find({ _id: { $in: ids } }).populate("category");
    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server Error" });
  }
});

const searchProducts = asyncHandler(async (req, res) => {
  try {
    const { keyword } = req.params;
    if (!keyword) return res.json([]);
    
    // Robust search across name, brand, description
    const regex = new RegExp(keyword, "i");
    const products = await Product.find({
      $or: [
        { name: regex },
        { brand: regex },
        { description: regex }
      ]
    }).populate("category").limit(20);
    
    // Sort by rating internally if needed
    products.sort((a, b) => b.rating - a.rating);

    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server Error" });
  }
});

export {
  addProduct,
  updateProductDetails,
  removeProduct,
  fetchProducts,
  fetchProductById,
  fetchAllProducts,
  addProductReview,
  fetchTopProducts,
  fetchNewProducts,
  filterProducts,
  fetchRelatedProducts,
  fetchRecommendations,
  compareProducts,
  searchProducts,
};
