const express = require("express");
const Product = require("../models/Product");
const Customer = require("../models/Customer");
const Order = require("../models/Order");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.get("/", async (req, res, next) => {
  try {
    const totalProducts = await Product.countDocuments({ user: req.user._id });
    const lowStockCount = await Product.countDocuments({ user: req.user._id, stock: { $lte: 20 } });
    const totalOrders = await Order.countDocuments({ user: req.user._id });
    const totalCustomers = await Customer.countDocuments({ user: req.user._id });

    const ordersForRevenue = await Order.find({ user: req.user._id });
    const totalRevenueSum = ordersForRevenue.reduce((sum, order) => sum + order.totalAmount, 0);

    // 1. Monthly sales aggregation (last 6 months)
    const last6Months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const label = d.toLocaleString("en-US", { month: "short" });
      const year = d.getFullYear();
      const month = d.getMonth();
      last6Months.push({ label, year, month, sales: 0, count: 0 });
    }

    ordersForRevenue.forEach((o) => {
      const date = new Date(o.createdAt);
      const y = date.getFullYear();
      const m = date.getMonth();
      const monthBucket = last6Months.find((b) => b.year === y && b.month === m);
      if (monthBucket) {
        monthBucket.sales += o.totalAmount;
        monthBucket.count += 1;
      }
    });

    const monthlySales = last6Months.map(({ label, sales, count }) => ({
      label,
      sales,
      count,
    }));

    // 2. Orders by Status
    const ordersByStatus = {
      Pending: 0,
      Processing: 0,
      Fulfilled: 0,
    };
    ordersForRevenue.forEach((o) => {
      if (ordersByStatus[o.status] !== undefined) {
        ordersByStatus[o.status] += 1;
      }
    });

    // 3. Product Categories
    const products = await Product.find({ user: req.user._id });
    const categoriesMap = {};
    products.forEach((p) => {
      categoriesMap[p.category] = (categoriesMap[p.category] || 0) + 1;
    });
    const productCategories = Object.keys(categoriesMap).map((cat) => ({
      category: cat,
      count: categoriesMap[cat],
    }));

    // 4. Inventory Overview
    let inStock = 0;
    let lowStock = 0;
    let outOfStock = 0;
    products.forEach((p) => {
      if (p.stock === 0) {
        outOfStock += 1;
      } else if (p.stock <= 20) {
        lowStock += 1;
      } else {
        inStock += 1;
      }
    });
    const inventoryOverview = { inStock, lowStock, outOfStock };

    // Recent items
    const latestOrders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("customer")
      .populate("products.product");

    const recentProducts = await Product.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(5);

    const recentCustomers = await Customer.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      data: {
        period: "Live Database",
        metrics: {
          totalProducts,
          totalCustomers,
          totalOrders,
          totalRevenue: totalRevenueSum,
          lowStockCount,
        },
        analytics: {
          monthlySales,
          ordersByStatus,
          productCategories,
          inventoryOverview,
        },
        recentActivity: {
          latestOrders,
          recentProducts,
          recentCustomers,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
