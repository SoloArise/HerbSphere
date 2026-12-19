const Product = require("../models/Product");

function createHttpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

async function getAllProducts(req, res, next) {
  try {
    const productsData = require("../data/products");
    const defaultFallbackImage = "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80";

    const imageMap = {};
    productsData.forEach((p) => {
      imageMap[p.name] = p.image;
    });

    let products = await Product.find({});

    // If database has fewer than 22 products, auto-populate all missing items
    if (products.length < 22) {
      const existingNames = new Set(products.map((p) => p.name));
      const missingProducts = productsData
        .filter((p) => !existingNames.has(p.name))
        .map((p) => ({
          user: req.user ? req.user._id : null,
          name: p.name,
          category: p.category,
          price: p.price,
          stock: p.stock,
          description: p.description,
          image: p.image || defaultFallbackImage,
        }));

      if (missingProducts.length > 0) {
        await Product.insertMany(missingProducts);
      }
      products = await Product.find({});
    }

    // Ensure all products have real high-resolution botanical image URLs
    for (let p of products) {
      if (!p.image || p.image.includes("placeholder") || p.image.includes("logo.png")) {
        const correctImg = imageMap[p.name] || defaultFallbackImage;
        p.image = correctImg;
        await Product.updateOne({ _id: p._id }, { image: correctImg });
      }
    }

    res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    next(error);
  }
}

async function getProductById(req, res, next) {
  try {
    const product = await Product.findOne({ _id: req.params.id, user: req.user._id });

    if (!product) {
      throw createHttpError(404, "Product not found");
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
}

async function createProduct(req, res, next) {
  try {
    const { name, category, price, stock, description, image } = req.body;

    if (!name || !category || price === undefined || stock === undefined || !description) {
      throw createHttpError(400, "Name, category, price, stock, and description are required");
    }

    const product = await Product.create({
      user: req.user._id,
      name,
      category,
      price,
      stock,
      description,
      image,
    });

    res.status(201).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
}

async function updateProduct(req, res, next) {
  try {
    const { name, category, price, stock, description, image } = req.body;

    if (!name || !category || price === undefined || stock === undefined || !description) {
      throw createHttpError(400, "Name, category, price, stock, and description are required");
    }

    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { name, category, price, stock, description, image },
      { new: true, runValidators: true }
    );

    if (!product) {
      throw createHttpError(404, "Product not found");
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
}

async function deleteProduct(req, res, next) {
  try {
    const product = await Product.findOneAndDelete({ _id: req.params.id, user: req.user._id });

    if (!product) {
      throw createHttpError(404, "Product not found");
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

async function searchProducts(req, res, next) {
  try {
    const query = String(req.query.q || "").trim();

    if (!query) {
      throw createHttpError(400, "Search query is required");
    }

    const results = await Product.find({
      $or: [
        { name: { $regex: query, $options: "i" } },
        { category: { $regex: query, $options: "i" } },
        { description: { $regex: query, $options: "i" } },
      ],
    });

    res.status(200).json({
      success: true,
      count: results.length,
      data: results,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  searchProducts,
};
