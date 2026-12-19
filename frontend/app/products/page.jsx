"use client";

import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useEffect, useState, useMemo, useCallback } from "react";
import api from "@/services/api";
import { Loader, toast } from "@/components/ui";
import EmptyState from "@/components/EmptyState";
import ConfirmationDialog from "@/components/ConfirmationDialog";
import { Plus, Search, Edit2, Trash2, Tag, AlertCircle, ShoppingBag, X, Sparkles } from "lucide-react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

// Zod Product Validation Schema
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

function ProductSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 animate-pulse">
      {[...Array(8)].map((_, i) => (
        <div
          key={i}
          className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm h-[380px]"
        >
          <div>
            <div className="relative mb-4 h-40 w-full rounded-xl bg-slate-200" />
            <div className="h-3 w-16 bg-slate-250 rounded mb-2" />
            <div className="h-5 w-3/4 bg-slate-200 rounded mb-2" />
            <div className="h-3 w-full bg-slate-200 rounded mb-1" />
            <div className="h-3 w-5/6 bg-slate-200 rounded mb-4" />
          </div>
          <div className="mt-auto border-t border-slate-100 pt-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="h-5 w-1/3 bg-slate-200 rounded" />
              <div className="h-4 w-1/4 bg-slate-200 rounded-full" />
            </div>
            <div className="flex gap-2 border-t border-slate-100 pt-3">
              <div className="h-8 flex-1 bg-slate-200 rounded-lg" />
              <div className="h-8 w-8 bg-slate-200 rounded-lg" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  
  // Delete Confirmation State
  const [deleteId, setDeleteId] = useState(null);

  // React Hook Form
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isValid, isSubmitting },
  } = useForm({
    resolver: zodResolver(productSchema),
    mode: "onChange",
  });

  // Fetch Products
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
      console.error("Failed fetching products:", error);
    } finally {
      setLoading(false);
    }
  }, [search]);

  // Debounced search fetch
  useEffect(() => {
    const delayDebounce = setTimeout(fetchProducts, search ? 300 : 0);
    return () => clearTimeout(delayDebounce);
  }, [search, fetchProducts]);

  // Handle Form Submission (Create or Edit)
  const onSubmitForm = async (formData) => {
    try {
      if (editingProduct) {
        // Edit Product
        const res = await api.put(`/api/products/${editingProduct._id}`, formData);
        if (res.data && res.data.success) {
          toast.success("Product updated successfully!");
          setIsModalOpen(false);
          setEditingProduct(null);
          reset();
          fetchProducts();
        }
      } else {
        // Create Product
        const res = await api.post("/api/products", formData);
        if (res.data && res.data.success) {
          toast.success("Product created successfully!");
          setIsModalOpen(false);
          reset();
          fetchProducts();
        }
      }
    } catch (error) {
      console.error("Save product error:", error);
    }
  };

  // Open modal to add product
  const handleOpenAdd = () => {
    setEditingProduct(null);
    reset({
      name: "",
      category: "",
      price: "",
      stock: "",
      description: "",
      image: "/images/placeholder.jpg",
    });
    setIsModalOpen(true);
  };

  // Open modal to edit product
  const handleOpenEdit = (product) => {
    setEditingProduct(product);
    setValue("name", product.name);
    setValue("category", product.category);
    setValue("price", product.price);
    setValue("stock", product.stock);
    setValue("description", product.description);
    setValue("image", product.image || "/images/placeholder.jpg");
    setIsModalOpen(true);
  };

  // Handle Delete Confirmation
  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/api/products/${deleteId}`);
      toast.success("Product deleted successfully!");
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
                Inventory Catalog
              </div>
              <h1 className="text-3xl font-extrabold text-herb-900 tracking-tight">Products Directory</h1>
              <p className="mt-1.5 text-xs text-slate-500 max-w-xl">
                Add, manage, and edit your herbal raw materials, extracts, and retail packaging catalog.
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

          {/* Search bar */}
          <div className="relative mb-8 max-w-md">
            <span className="absolute inset-y-0 left-3 flex items-center text-slate-400">
              <Search size={14} />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, category, or description..."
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

          {/* Products Render */}
          {loading ? (
            <ProductSkeleton />
          ) : products.length === 0 ? (
            <div className="py-12">
              <EmptyState
                title="No Products Yet"
                message={search.trim() ? "No products matched your search. Try searching for a different keyword." : "Your catalog is empty. Start adding herbal products to your list."}
                actionLabel="Create Product"
                onAction={search.trim() ? () => setSearch("") : handleOpenAdd}
                icon={ShoppingBag}
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {products.map((p) => {
                const isLowStock = p.stock > 0 && p.stock <= 20;
                const isOutOfStock = p.stock === 0;
                const sku = `HS-P-${String(p._id).substring(20).toUpperCase()}`;

                return (
                  <div
                    key={p._id}
                    className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:-translate-y-1 hover:border-herb-200 hover:shadow-soft"
                  >
                    <div>
                      {/* Product Image Frame */}
                      <div className="relative mb-4 h-40 w-full overflow-hidden rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center">
                        <img
                          src={p.image && !p.image.includes("placeholder") ? p.image : "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=600&q=80"}
                          alt={p.name}
                          className="h-full w-full object-cover transition-transform group-hover:scale-105"
                          onError={(e) => {
                            e.target.src = "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=600&q=80";
                          }}
                        />
                        <div className="absolute left-2.5 top-2.5 rounded-full bg-slate-900/60 px-2 py-0.5 text-[8px] font-bold text-white tracking-widest backdrop-blur-xs font-mono">
                          {sku}
                        </div>
                      </div>

                      {/* Info */}
                      <div className="flex items-center gap-1 text-[9px] font-bold text-herb-600 uppercase tracking-wider mb-1.5">
                        <Tag size={10} />
                        {p.category}
                      </div>
                      <h3 className="font-bold text-slate-800 text-sm tracking-tight mb-2 truncate group-hover:text-herb-700">
                        {p.name}
                      </h3>
                      <p className="text-[11px] text-slate-500 leading-relaxed mb-4 line-clamp-2 h-8 font-sans">
                        {p.description}
                      </p>
                    </div>

                    {/* Bottom stats and action buttons */}
                    <div className="mt-auto border-t border-slate-100 pt-4 flex flex-col gap-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-extrabold text-herb-900">
                          Rs. {p.price.toLocaleString()}
                        </span>
                        
                        {isOutOfStock ? (
                          <span className="rounded-full bg-red-50 border border-red-100 px-2 py-0.5 text-[9px] font-bold text-red-600 uppercase">
                            Out of Stock
                          </span>
                        ) : isLowStock ? (
                          <span className="rounded-full bg-amber-50 border border-amber-100 px-2 py-0.5 text-[9px] font-bold text-amber-700 uppercase animate-pulse">
                            Low Stock ({p.stock})
                          </span>
                        ) : (
                          <span className="rounded-full bg-emerald-50 border border-emerald-100 px-2 py-0.5 text-[9px] font-bold text-emerald-700 uppercase">
                            In Stock ({p.stock})
                          </span>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 border-t border-slate-100 pt-3">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(p)}
                          className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white py-1.5 text-[10px] font-bold text-slate-600 transition hover:bg-slate-50 hover:text-herb-700 cursor-pointer"
                        >
                          <Edit2 size={10} />
                          Edit
                        </button>
                        <Link
                          href={`/dashboard/ai-content?productName=${encodeURIComponent(p.name)}&category=${encodeURIComponent(p.category)}&ingredients=${encodeURIComponent(p.description || "")}`}
                          className="flex items-center justify-center gap-1 rounded-lg border border-amber-200 bg-amber-50/80 px-2.5 py-1.5 text-[10px] font-bold text-amber-700 transition hover:bg-amber-100 hover:text-amber-800 cursor-pointer"
                          title="Generate AI Marketing Copy"
                        >
                          <Sparkles size={11} />
                          AI Copy
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteId(p._id)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-red-100 bg-red-50/50 text-red-500 transition hover:bg-red-50 hover:text-red-700 cursor-pointer"
                          title="Delete Product"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
        
        {/* Footer */}
        <Footer />

        {/* Create/Edit Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
            
            <div className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-white p-6 shadow-soft border border-slate-100">
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 transition"
              >
                <X size={18} />
              </button>

              <h2 className="text-base font-bold text-slate-900 mb-5">
                {editingProduct ? "Edit Product Details" : "Add New Catalog Product"}
              </h2>

              <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
                {/* Product Name */}
                <div>
                  <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase tracking-wide">
                    Product Name
                  </label>
                  <input
                    type="text"
                    {...register("name")}
                    placeholder="e.g. Organic Chamomile Flowers"
                    className={`w-full h-9 border rounded-lg bg-white px-3 text-xs outline-none focus:ring-2 focus:ring-herb-100 transition ${
                      errors.name ? "border-red-400 focus:border-red-400" : "border-slate-300 focus:border-herb-500"
                    }`}
                  />
                  {errors.name && (
                    <p className="mt-1 text-[10px] text-red-500 font-bold">{errors.name.message}</p>
                  )}
                </div>

                {/* Category */}
                <div>
                  <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase tracking-wide">
                    Category
                  </label>
                  <input
                    type="text"
                    {...register("category")}
                    placeholder="e.g. Extracts, Whole Herbs, Essential Oils"
                    className={`w-full h-9 border rounded-lg bg-white px-3 text-xs outline-none focus:ring-2 focus:ring-herb-100 transition ${
                      errors.category ? "border-red-400 focus:border-red-400" : "border-slate-300 focus:border-herb-500"
                    }`}
                  />
                  {errors.category && (
                    <p className="mt-1 text-[10px] text-red-500 font-bold">{errors.category.message}</p>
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
                      {...register("price")}
                      placeholder="e.g. 450"
                      className={`w-full h-9 border rounded-lg bg-white px-3 text-xs outline-none focus:ring-2 focus:ring-herb-100 transition ${
                        errors.price ? "border-red-400 focus:border-red-400" : "border-slate-300 focus:border-herb-500"
                      }`}
                    />
                    {errors.price && (
                      <p className="mt-1 text-[10px] text-red-500 font-bold">{errors.price.message}</p>
                    )}
                  </div>

                  {/* Stock */}
                  <div>
                    <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase tracking-wide">
                      Stock Count
                    </label>
                    <input
                      type="number"
                      {...register("stock")}
                      placeholder="e.g. 100"
                      className={`w-full h-9 border rounded-lg bg-white px-3 text-xs outline-none focus:ring-2 focus:ring-herb-100 transition ${
                        errors.stock ? "border-red-400 focus:border-red-400" : "border-slate-300 focus:border-herb-500"
                      }`}
                    />
                    {errors.stock && (
                      <p className="mt-1 text-[10px] text-red-500 font-bold">{errors.stock.message}</p>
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
                    {...register("description")}
                    placeholder="Provide details about sourcing, herbal benefits, botanical names, and grades..."
                    className={`w-full border rounded-lg bg-white p-3 text-xs outline-none focus:ring-2 focus:ring-herb-100 transition min-h-[80px] ${
                      errors.description ? "border-red-400 focus:border-red-400" : "border-slate-300 focus:border-herb-500"
                    }`}
                  />
                  {errors.description && (
                    <p className="mt-1 text-[10px] text-red-500 font-bold">{errors.description.message}</p>
                  )}
                </div>

                {/* Image URL */}
                <div>
                  <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase tracking-wide">
                    Product Image URI
                  </label>
                  <input
                    type="text"
                    {...register("image")}
                    placeholder="e.g. /images/lavender.jpg"
                    className="w-full h-9 border border-slate-300 rounded-lg bg-white px-3 text-xs outline-none focus:border-herb-500 focus:ring-2 focus:ring-herb-100 transition"
                  />
                </div>

                {/* Submit */}
                <div className="flex gap-3 justify-end pt-4 border-t border-slate-100 mt-6">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="rounded-full bg-white text-slate-700 border border-slate-300 px-4 py-2 text-xs font-bold transition hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || !isValid}
                    className="rounded-full bg-herb-600 text-white px-5 py-2 text-xs font-bold transition hover:bg-herb-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isSubmitting ? "[ Saving... ]" : editingProduct ? "[ Update Product ]" : "[ Add Product ]"}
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
          title="Delete Catalog Product?"
          message="Are you sure you want to delete this product? This will remove all records from stock tracking and affect active orders referencing this item."
          confirmLabel="Delete Product"
        />
      </main>
    </ProtectedRoute>
  );
}
