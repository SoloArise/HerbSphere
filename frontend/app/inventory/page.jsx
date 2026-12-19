"use client";

import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useEffect, useState, useCallback, useMemo } from "react";
import api from "@/services/api";
import { Loader, toast } from "@/components/ui";
import EmptyState from "@/components/EmptyState";
import ConfirmationDialog from "@/components/ConfirmationDialog";
import { Plus, Search, Edit2, Trash2, Sliders, Box, AlertTriangle, Layers, X, ShieldAlert, Sparkles } from "lucide-react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

// Zod schema for full product details
const productSchema = z.object({
  name: z.string().min(1, { message: "Product name is required" }),
  category: z.string().min(1, { message: "Category is required" }),
  price: z.preprocess(
    (val) => (val === "" ? undefined : Number(val)),
    z.number({ invalid_type_error: "Price must be a number" }).positive({ message: "Price must be greater than 0" })
  ),
  stock: z.preprocess(
    (val) => (val === "" ? undefined : Number(val)),
    z.number({ invalid_type_error: "Stock must be a number" }).min(0, { message: "Stock cannot be negative" }).int({ message: "Stock must be an integer" })
  ),
  description: z.string().min(5, { message: "Description must be at least 5 characters" }),
  image: z.string().optional().default("/images/placeholder.jpg"),
});

// Zod schema for quick stock adjustment
const stockAdjustmentSchema = z.object({
  stock: z.preprocess(
    (val) => (val === "" ? undefined : Number(val)),
    z.number({ invalid_type_error: "Stock must be a number" }).min(0, { message: "Stock cannot be negative" }).int({ message: "Stock must be an integer" })
  ),
});

function InventorySkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft animate-pulse">
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-[#444] min-w-[800px] text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">
              <th className="py-3.5 px-4 w-[25%]">Catalog Name</th>
              <th className="py-3.5 px-4 w-[20%]">SKU Code</th>
              <th className="py-3.5 px-4 w-[20%]">Category</th>
              <th className="py-3.5 px-4 w-[15%]">Warehouse Stock</th>
              <th className="py-3.5 px-4 text-right w-[20%]">Logistics Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {[...Array(6)].map((_, i) => (
              <tr key={i}>
                <td className="py-4 px-4 flex items-center gap-2">
                  <div className="h-7 w-7 rounded-full bg-slate-200 shrink-0" />
                  <div className="h-4 w-36 bg-slate-200 rounded animate-pulse" />
                </td>
                <td className="py-4 px-4">
                  <div className="h-4 w-24 bg-slate-200 rounded font-mono" />
                </td>
                <td className="py-4 px-4">
                  <div className="h-4 w-20 bg-slate-200 rounded" />
                </td>
                <td className="py-4 px-4">
                  <div className="h-5 w-16 bg-slate-200 rounded-full" />
                </td>
                <td className="py-4 px-4 text-right">
                  <div className="inline-flex gap-2 justify-end w-full">
                    <div className="h-6 w-12 bg-slate-200 rounded-lg" />
                    <div className="h-6 w-12 bg-slate-200 rounded-lg" />
                    <div className="h-6 w-6 bg-slate-200 rounded-lg" />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function InventoryPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  
  // Modals state
  const [isFullEditModalOpen, setIsFullEditModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [stockProduct, setStockProduct] = useState(null);

  // Delete State
  const [deleteId, setDeleteId] = useState(null);

  // Form hook for full create/edit
  const {
    register: registerFull,
    handleSubmit: handleSubmitFull,
    reset: resetFull,
    setValue: setValueFull,
    formState: { errors: errorsFull, isValid: isValidFull, isSubmitting: isSubmittingFull },
  } = useForm({
    resolver: zodResolver(productSchema),
    mode: "onChange",
  });

  // Form hook for quick stock adjustment
  const {
    register: registerStock,
    handleSubmit: handleSubmitStock,
    reset: resetStock,
    setValue: setValueStock,
    formState: { errors: errorsStock, isValid: isValidStock, isSubmitting: isSubmittingStock },
  } = useForm({
    resolver: zodResolver(stockAdjustmentSchema),
    mode: "onChange",
  });

  // Fetch Inventory items
  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const url = search.trim()
        ? `/api/products/search?q=${encodeURIComponent(search.trim())}`
        : "/api/products";
      const res = await api.get(url);
      if (res.data && res.data.success) {
        setProducts(res.data.data);
      }
    } catch (error) {
      console.error("Products error:", error);
    } finally {
      setLoading(false);
    }
  }, [search]);

  // Debounced search trigger
  useEffect(() => {
    const delayDebounce = setTimeout(fetchProducts, search ? 300 : 0);
    return () => clearTimeout(delayDebounce);
  }, [search, fetchProducts]);

  // Logistics Stats calculations
  const stats = useMemo(() => {
    const totalItems = products.length;
    const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
    const lowStockAlerts = products.filter((p) => p.stock > 0 && p.stock <= 20).length;
    const outOfStockItems = products.filter((p) => p.stock === 0).length;

    return { totalItems, totalStock, lowStockAlerts, outOfStockItems };
  }, [products]);

  // Handle Full Form Submission (Create or Edit)
  const onSubmitFullForm = async (formData) => {
    try {
      if (editingProduct) {
        const res = await api.put(`/api/products/${editingProduct._id}`, formData);
        if (res.data?.success) {
          toast.success("Inventory product updated!");
          setIsFullEditModalOpen(false);
          setEditingProduct(null);
          resetFull();
          fetchProducts();
        }
      } else {
        const res = await api.post("/api/products", formData);
        if (res.data?.success) {
          toast.success("New product created in inventory!");
          setIsFullEditModalOpen(false);
          resetFull();
          fetchProducts();
        }
      }
    } catch (error) {
      console.error("Save inventory product error:", error);
    }
  };

  // Handle Quick Stock Adjust Form submission
  const onSubmitStockForm = async (formData) => {
    if (!stockProduct) return;
    
    // Construct full update fields keeping existing product data but updating stock
    const updatePayload = {
      name: stockProduct.name,
      category: stockProduct.category,
      price: stockProduct.price,
      stock: formData.stock,
      description: stockProduct.description,
      image: stockProduct.image,
    };

    try {
      const res = await api.put(`/api/products/${stockProduct._id}`, updatePayload);
      if (res.data?.success) {
        toast.success(`Adjusted ${stockProduct.name} stock level to ${formData.stock}.`);
        setIsStockModalOpen(false);
        setStockProduct(null);
        resetStock();
        fetchProducts();
      }
    } catch (error) {
      console.error("Save stock adjustment error:", error);
    }
  };

  // Open modal to add product
  const handleOpenAdd = () => {
    setEditingProduct(null);
    resetFull({
      name: "",
      category: "",
      price: "",
      stock: "",
      description: "",
      image: "/images/placeholder.jpg",
    });
    setIsFullEditModalOpen(true);
  };

  // Open modal to edit product
  const handleOpenEdit = (product) => {
    setEditingProduct(product);
    setValueFull("name", product.name);
    setValueFull("category", product.category);
    setValueFull("price", product.price);
    setValueFull("stock", product.stock);
    setValueFull("description", product.description);
    setValueFull("image", product.image || "/images/placeholder.jpg");
    setIsFullEditModalOpen(true);
  };

  // Open quick stock adjustments
  const handleOpenStockAdjust = (product) => {
    setStockProduct(product);
    setValueStock("stock", product.stock);
    setIsStockModalOpen(true);
  };

  // Handle Delete Confirmation
  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/api/products/${deleteId}`);
      toast.success("Inventory product deleted successfully!");
      setDeleteId(null);
      fetchProducts();
    } catch (error) {
      console.error("Delete product error:", error);
    }
  };

  return (
    <ProtectedRoute>
      <main className="min-h-screen bg-[#f8fbf7] flex flex-col font-mono">
        <Navbar />
        
        <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 flex-1">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
            <div>
              <div className="inline-block text-[9px] text-herb-700 tracking-widest uppercase border border-herb-200 bg-herb-50/50 px-2.5 py-0.5 rounded-full mb-2">
                Logistics & Inventory
              </div>
              <h1 className="text-3xl font-extrabold text-herb-900 tracking-tight">Stock Inventory</h1>
              <p className="mt-1.5 text-xs text-slate-500 max-w-xl">
                Monitor quantities, update warehouses stock counts, and verify low stock threshold levels.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
              <button
                onClick={handleOpenAdd}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-herb-600 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-herb-700 focus:outline-none focus:ring-2 focus:ring-herb-500 focus:ring-offset-2 cursor-pointer shadow-sm"
              >
                <Plus size={14} />
                Add Product
              </button>
              <Link
                href="/dashboard/ai-content"
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-amber-600 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 cursor-pointer shadow-sm"
              >
                <Sparkles size={14} />
                Generate Product
              </Link>
            </div>
          </div>

          {/* KPI Dashboard stats bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="border border-slate-200 rounded-xl bg-white p-4 shadow-sm flex items-center gap-3.5">
              <div className="h-10 w-10 bg-herb-50 text-herb-600 rounded-lg flex items-center justify-center border border-herb-100 shrink-0">
                <Layers size={18} />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Catalog Items</span>
                <span className="text-lg font-extrabold text-slate-800">{stats.totalItems}</span>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl bg-white p-4 shadow-sm flex items-center gap-3.5">
              <div className="h-10 w-10 bg-sky-50 text-sky-600 rounded-lg flex items-center justify-center border border-sky-100 shrink-0">
                <Box size={18} />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Total Stock Units</span>
                <span className="text-lg font-extrabold text-slate-800">{stats.totalStock}</span>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl bg-white p-4 shadow-sm flex items-center gap-3.5">
              <div className={`h-10 w-10 rounded-lg flex items-center justify-center border shrink-0 ${
                stats.lowStockAlerts > 0 ? "bg-amber-50 text-amber-600 border-amber-100" : "bg-slate-50 text-slate-400 border-slate-100"
              }`}>
                <AlertTriangle size={18} />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Low Stock Alerts</span>
                <span className="text-lg font-extrabold text-slate-800">{stats.lowStockAlerts}</span>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl bg-white p-4 shadow-sm flex items-center gap-3.5">
              <div className={`h-10 w-10 rounded-lg flex items-center justify-center border shrink-0 ${
                stats.outOfStockItems > 0 ? "bg-red-50 text-red-600 border-red-100 animate-pulse" : "bg-slate-50 text-slate-400 border-slate-100"
              }`}>
                <ShieldAlert size={18} />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Out of Stock</span>
                <span className="text-lg font-extrabold text-slate-800">{stats.outOfStockItems}</span>
              </div>
            </div>
          </div>

          {/* AI Inventory Smart Insights Banner */}
          <div className="mb-8 rounded-2xl border border-herb-200 bg-gradient-to-r from-herb-50/80 via-white to-amber-50/60 p-5 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 shrink-0 rounded-xl bg-herb-600 text-white flex items-center justify-center shadow-sm">
                  <Sparkles size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-bold text-herb-700 uppercase tracking-wider bg-herb-100/80 border border-herb-200 px-2 py-0.5 rounded-full">
                      AI Inventory Intelligence
                    </span>
                    {stats.lowStockAlerts > 0 && (
                      <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider bg-amber-100/80 border border-amber-200 px-2 py-0.5 rounded-full animate-pulse">
                        {stats.lowStockAlerts} Action Required
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-extrabold text-herb-900">
                    {stats.lowStockAlerts > 0 || stats.outOfStockItems > 0
                      ? `Stock Warning: ${stats.lowStockAlerts} SKUs at threshold level and ${stats.outOfStockItems} depleted.`
                      : `Catalog Health Excellent: ${stats.totalItems} active SKUs in optimal stock.`}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 max-w-2xl font-sans leading-relaxed">
                    {stats.lowStockAlerts > 0
                      ? "Boost marketing for high-stock items or generate restock specifications for low-supply herbal raw materials."
                      : "Use HerbSphere AI to automatically craft eco-luxury descriptions, Instagram captions, and selling points for your botanical catalog."}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 shrink-0">
                <Link
                  href={
                    stats.lowStockAlerts > 0
                      ? `/dashboard/ai-content?productName=Low+Stock+Botanical+Batch&category=Restock+Campaign&ingredients=Urgent+Restock+Required`
                      : `/dashboard/ai-content`
                  }
                  className="inline-flex items-center gap-1.5 rounded-full bg-herb-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-herb-700 shadow-sm"
                >
                  <Sparkles size={13} />
                  {stats.lowStockAlerts > 0 ? "Generate Restock Campaign" : "AI Catalog Suite"}
                </Link>
              </div>
            </div>
          </div>
          <div className="relative mb-8 max-w-md">
            <span className="absolute inset-y-0 left-3 flex items-center text-slate-400">
              <Search size={14} />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, SKU, category..."
              className="w-full h-10 border border-slate-300 rounded-full bg-white pl-9 pr-4 text-xs text-[#333] outline-none placeholder:text-slate-400 focus:border-herb-500 focus:ring-2 focus:ring-herb-100 transition shadow-sm"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute inset-y-0 right-3 flex items-center text-slate-400 hover:text-slate-600 text-xs"
              >
                Clear
              </button>
            )}
          </div>

          {/* Render Stock List */}
          {loading ? (
            <InventorySkeleton />
          ) : products.length === 0 ? (
            <div className="py-12">
              <EmptyState
                title="Inventory Empty"
                message={search.trim() ? "No stock items matched the filter." : "Warehouse database has no products recorded. Register stock to start logistics tracking."}
                actionLabel="Register Stock Product"
                onAction={search.trim() ? () => setSearch("") : handleOpenAdd}
                icon={Box}
              />
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-[#444] min-w-[750px] text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                      <th className="py-3.5 px-4">SKU Code</th>
                      <th className="py-3.5 px-4">Item Name</th>
                      <th className="py-3.5 px-4">Category</th>
                      <th className="py-3.5 px-4">Price</th>
                      <th className="py-3.5 px-4">Stock level</th>
                      <th className="py-3.5 px-4">Warehouse Status</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {products.map((p) => {
                      const sku = `HS-P-${String(p._id).substring(20).toUpperCase()}`;
                      const isOutOfStock = p.stock === 0;
                      const isLowStock = p.stock > 0 && p.stock <= 20;

                      return (
                        <tr key={p._id} className="hover:bg-slate-50/50 transition">
                          <td className="py-4 px-4 font-mono font-bold text-slate-500">
                            {sku}
                          </td>
                          <td className="py-4 px-4 font-bold text-slate-800">
                            <div className="flex items-center gap-3">
                              <div className="h-9 w-9 shrink-0 rounded-lg overflow-hidden border border-slate-200 bg-slate-50 flex items-center justify-center">
                                <img
                                  src={p.image && !p.image.includes("placeholder") ? p.image : "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=600&q=80"}
                                  alt={p.name}
                                  className="h-full w-full object-cover"
                                  onError={(e) => {
                                    e.target.src = "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=600&q=80";
                                  }}
                                />
                              </div>
                              <span>{p.name}</span>
                            </div>
                          </td>
                          <td className="py-4 px-4 text-slate-600">
                            {p.category}
                          </td>
                          <td className="py-4 px-4 text-slate-800 font-semibold">
                            Rs. {p.price.toLocaleString()}
                          </td>
                          <td className="py-4 px-4 font-mono font-bold text-slate-800">
                            {p.stock} units
                          </td>
                          <td className="py-4 px-4">
                            {isOutOfStock ? (
                              <span className="inline-flex items-center rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[9px] font-bold text-red-600 uppercase tracking-wider">
                                OUT OF STOCK
                              </span>
                            ) : isLowStock ? (
                              <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[9px] font-bold text-amber-700 uppercase tracking-wider animate-pulse">
                                LOW STOCK ALERT
                              </span>
                            ) : (
                              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[9px] font-bold text-emerald-700 uppercase tracking-wider">
                                IN WAREHOUSE
                              </span>
                            )}
                          </td>
                          <td className="py-4 px-4 text-right">
                            <div className="flex gap-2 justify-end">
                              <button
                                type="button"
                                onClick={() => handleOpenStockAdjust(p)}
                                className="flex items-center justify-center gap-1 rounded-lg border border-herb-200 bg-herb-50 text-herb-700 px-2 py-1 text-[10px] font-bold transition hover:bg-herb-100 cursor-pointer"
                                title="Quick Adjust Stock"
                              >
                                <Sliders size={10} />
                                Adjust
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenEdit(p)}
                                className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-herb-700 cursor-pointer"
                                title="Edit Full Details"
                              >
                                <Edit2 size={11} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteId(p._id)}
                                className="flex h-7 w-7 items-center justify-center rounded-lg border border-red-100 bg-red-50/50 text-red-500 transition hover:bg-red-50 hover:text-red-700 cursor-pointer"
                                title="Delete Item"
                              >
                                <Trash2 size={11} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>

        <Footer />

        {/* Full Create/Edit Modal */}
        {isFullEditModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsFullEditModalOpen(false)} />
            
            <div className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-white p-6 shadow-soft border border-slate-100">
              <button
                onClick={() => setIsFullEditModalOpen(false)}
                className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 transition"
              >
                <X size={18} />
              </button>

              <h2 className="text-base font-bold text-slate-900 mb-5 font-mono">
                {editingProduct ? "Edit Warehouse Item" : "Register Stock Item"}
              </h2>

              <form onSubmit={handleSubmitFull(onSubmitFullForm)} className="space-y-4 font-mono">
                {/* Product Name */}
                <div>
                  <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase tracking-wide">
                    Product Name
                  </label>
                  <input
                    type="text"
                    {...registerFull("name")}
                    placeholder="e.g. Lavender Essential Oil"
                    className={`w-full h-9 border rounded-lg bg-white px-3 text-xs outline-none focus:ring-2 focus:ring-herb-100 transition ${
                      errorsFull.name ? "border-red-400 focus:border-red-400" : "border-slate-300 focus:border-herb-500"
                    }`}
                  />
                  {errorsFull.name && (
                    <p className="mt-1 text-[10px] text-red-500 font-bold">{errorsFull.name.message}</p>
                  )}
                </div>

                {/* Category */}
                <div>
                  <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase tracking-wide">
                    Category
                  </label>
                  <input
                    type="text"
                    {...registerFull("category")}
                    placeholder="e.g. Essential Oils, Dried Leaves, Powders"
                    className={`w-full h-9 border rounded-lg bg-white px-3 text-xs outline-none focus:ring-2 focus:ring-herb-100 transition ${
                      errorsFull.category ? "border-red-400 focus:border-red-400" : "border-slate-300 focus:border-herb-500"
                    }`}
                  />
                  {errorsFull.category && (
                    <p className="mt-1 text-[10px] text-red-500 font-bold">{errorsFull.category.message}</p>
                  )}
                </div>

                {/* Grid for Price & Stock */}
                <div className="grid grid-cols-2 gap-4">
                  {/* Price */}
                  <div>
                    <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase tracking-wide">
                      Price (Rs.)
                    </label>
                    <input
                      type="number"
                      step="any"
                      {...registerFull("price")}
                      placeholder="e.g. 800"
                      className={`w-full h-9 border rounded-lg bg-white px-3 text-xs outline-none focus:ring-2 focus:ring-herb-100 transition ${
                        errorsFull.price ? "border-red-400 focus:border-red-400" : "border-slate-300 focus:border-herb-500"
                      }`}
                    />
                    {errorsFull.price && (
                      <p className="mt-1 text-[10px] text-red-500 font-bold">{errorsFull.price.message}</p>
                    )}
                  </div>

                  {/* Stock */}
                  <div>
                    <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase tracking-wide">
                      Stock Count
                    </label>
                    <input
                      type="number"
                      {...registerFull("stock")}
                      placeholder="e.g. 50"
                      className={`w-full h-9 border rounded-lg bg-white px-3 text-xs outline-none focus:ring-2 focus:ring-herb-100 transition ${
                        errorsFull.stock ? "border-red-400 focus:border-red-400" : "border-slate-300 focus:border-herb-500"
                      }`}
                    />
                    {errorsFull.stock && (
                      <p className="mt-1 text-[10px] text-red-500 font-bold">{errorsFull.stock.message}</p>
                    )}
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase tracking-wide">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    {...registerFull("description")}
                    placeholder="Provide details about batch numbers, shelf life, processing conditions..."
                    className={`w-full border rounded-lg bg-white p-3 text-xs outline-none focus:ring-2 focus:ring-herb-100 transition min-h-[80px] ${
                      errorsFull.description ? "border-red-400 focus:border-red-400" : "border-slate-300 focus:border-herb-500"
                    }`}
                  />
                  {errorsFull.description && (
                    <p className="mt-1 text-[10px] text-red-500 font-bold">{errorsFull.description.message}</p>
                  )}
                </div>

                {/* Image URL */}
                <div>
                  <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase tracking-wide">
                    Product Image URI
                  </label>
                  <input
                    type="text"
                    {...registerFull("image")}
                    placeholder="e.g. /images/lavender.jpg"
                    className="w-full h-9 border border-slate-300 rounded-lg bg-white px-3 text-xs outline-none focus:border-herb-500 focus:ring-2 focus:ring-herb-100 transition"
                  />
                </div>

                {/* Submit */}
                <div className="flex gap-3 justify-end pt-4 border-t border-slate-100 mt-6">
                  <button
                    type="button"
                    onClick={() => setIsFullEditModalOpen(false)}
                    className="rounded-full bg-white text-slate-700 border border-slate-300 px-4 py-2 text-xs font-bold transition hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingFull || !isValidFull}
                    className="rounded-full bg-herb-600 text-white px-5 py-2 text-xs font-bold transition hover:bg-herb-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isSubmittingFull ? "[ Saving... ]" : editingProduct ? "[ Update Item ]" : "[ Add Item ]"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Quick Stock Adjustment Modal */}
        {isStockModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsStockModalOpen(false)} />
            
            <div className="relative w-full max-w-sm overflow-hidden rounded-2xl bg-white p-6 shadow-soft border border-slate-100 font-mono">
              <button
                onClick={() => setIsStockModalOpen(false)}
                className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 transition"
              >
                <X size={18} />
              </button>

              <h2 className="text-base font-bold text-slate-900 mb-2">
                Quick Stock Adjustment
              </h2>
              <p className="text-[11px] text-slate-500 mb-5 leading-normal">
                Set the new physical count for <strong className="text-slate-800">{stockProduct?.name}</strong>.
              </p>

              <form onSubmit={handleSubmitStock(onSubmitStockForm)} className="space-y-4">
                {/* Stock Input */}
                <div>
                  <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase tracking-wide">
                    New Stock Quantity
                  </label>
                  <input
                    type="number"
                    {...registerStock("stock")}
                    placeholder="e.g. 150"
                    className={`w-full h-10 border rounded-lg bg-white px-3 text-xs outline-none focus:ring-2 focus:ring-herb-100 transition ${
                      errorsStock.stock ? "border-red-400 focus:border-red-400" : "border-slate-300 focus:border-herb-500"
                    }`}
                  />
                  {errorsStock.stock && (
                    <p className="mt-1 text-[10px] text-red-500 font-bold">{errorsStock.stock.message}</p>
                  )}
                </div>

                {/* Buttons */}
                <div className="flex gap-3 justify-end pt-4 border-t border-slate-100 mt-6">
                  <button
                    type="button"
                    onClick={() => setIsStockModalOpen(false)}
                    className="rounded-full bg-white text-slate-700 border border-slate-300 px-4 py-2 text-xs font-bold transition hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingStock || !isValidStock}
                    className="rounded-full bg-herb-600 text-white px-5 py-2 text-xs font-bold transition hover:bg-herb-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isSubmittingStock ? "[ Adjusting... ]" : "[ Save Stock Level ]"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation */}
        <ConfirmationDialog
          isOpen={!!deleteId}
          onClose={() => setDeleteId(null)}
          onConfirm={handleDeleteConfirm}
          title="Delete Stock Product?"
          message="Are you sure you want to delete this inventory item? Doing so will permanently wipe its warehouse records and pricing details."
          confirmLabel="Delete Item"
        />
      </main>
    </ProtectedRoute>
  );
}
