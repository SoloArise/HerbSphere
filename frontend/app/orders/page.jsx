"use client";

import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useEffect, useState, useCallback } from "react";
import api from "@/services/api";
import { Loader, toast } from "@/components/ui";
import EmptyState from "@/components/EmptyState";
import ConfirmationDialog from "@/components/ConfirmationDialog";
import { Plus, ShoppingCart, Search, Edit2, Trash2, Calendar, FileText, X, PlusCircle, MinusCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

// Zod validation schema for creating/updating orders
const orderFormSchema = z.object({
  customer: z.string().min(1, { message: "Customer is required" }),
  status: z.enum(["Pending", "Processing", "Fulfilled"]),
});

function OrderSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft animate-pulse">
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-[#444] min-w-[800px] text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              <th className="py-3.5 px-4 w-[15%]">Order SKU</th>
              <th className="py-3.5 px-4 w-[25%]">Customer</th>
              <th className="py-3.5 px-4 w-[25%]">Products Ordered</th>
              <th className="py-3.5 px-4 w-[15%]">Total Amount</th>
              <th className="py-3.5 px-4 w-[10%]">Status</th>
              <th className="py-3.5 px-4 text-right w-[10%]">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {[...Array(6)].map((_, i) => (
              <tr key={i}>
                <td className="py-4 px-4">
                  <div className="h-4 w-20 bg-slate-200 rounded" />
                </td>
                <td className="py-4 px-4 flex items-center gap-2">
                  <div className="h-7 w-7 rounded-full bg-slate-200 shrink-0" />
                  <div className="h-4 w-32 bg-slate-200 rounded" />
                </td>
                <td className="py-4 px-4">
                  <div className="h-4 w-40 bg-slate-200 rounded mb-1" />
                  <div className="h-3 w-24 bg-slate-150 rounded" />
                </td>
                <td className="py-4 px-4">
                  <div className="h-4 w-24 bg-slate-200 rounded font-bold" />
                </td>
                <td className="py-4 px-4">
                  <div className="h-5 w-16 bg-slate-200 rounded-full" />
                </td>
                <td className="py-4 px-4 text-right">
                  <div className="inline-flex gap-2 justify-end w-full">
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

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);
  
  // Dynamic order items state (built locally in the form)
  const [orderItems, setOrderItems] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [selectedProductQty, setSelectedProductQty] = useState(1);

  // Delete State
  const [deleteId, setDeleteId] = useState(null);

  // React Hook Form
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isValid, isSubmitting },
  } = useForm({
    resolver: zodResolver(orderFormSchema),
    mode: "onChange",
  });

  // Fetch Data
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [ordersRes, customersRes, productsRes] = await Promise.all([
        api.get("/api/orders"),
        api.get("/api/customers"),
        api.get("/api/products"),
      ]);

      if (ordersRes.data?.success) setOrders(ordersRes.data.data);
      if (customersRes.data?.success) setCustomers(customersRes.data.data);
      if (productsRes.data?.success) setProducts(productsRes.data.data);
    } catch (error) {
      console.error("Orders page data load error:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Client-side search filters
  const filteredOrders = orders.filter((o) => {
    const term = search.toLowerCase();
    const customerName = o.customer?.name || "Guest";
    const sku = `HS-${o._id?.substring(19).toUpperCase()}`;
    const productNames = o.products?.map((p) => p.product?.name || "").join(" ") || "";
    
    return (
      customerName.toLowerCase().includes(term) ||
      sku.toLowerCase().includes(term) ||
      productNames.toLowerCase().includes(term) ||
      o.status.toLowerCase().includes(term)
    );
  });

  // Dynamic order items manager
  const addProductToOrder = () => {
    if (!selectedProductId) {
      toast.warning("Please select a product");
      return;
    }
    if (selectedProductQty <= 0) {
      toast.warning("Quantity must be greater than 0");
      return;
    }

    const prod = products.find((p) => p._id === selectedProductId);
    if (!prod) return;

    // Check if product is already in the list
    const existingIndex = orderItems.findIndex((item) => item.product === selectedProductId);

    if (existingIndex > -1) {
      const updated = [...orderItems];
      updated[existingIndex].quantity += Number(selectedProductQty);
      setOrderItems(updated);
    } else {
      setOrderItems([
        ...orderItems,
        {
          product: selectedProductId,
          name: prod.name,
          price: prod.price,
          quantity: Number(selectedProductQty),
        },
      ]);
    }

    // Reset items inputs
    setSelectedProductId("");
    setSelectedProductQty(1);
  };

  const removeProductFromOrder = (prodId) => {
    setOrderItems(orderItems.filter((item) => item.product !== prodId));
  };

  // Calculate order total
  const calculatedTotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Form submit handler
  const onSubmitForm = async (formData) => {
    if (orderItems.length === 0) {
      toast.error("Please add at least one product to the order.");
      return;
    }

    // Format products payload for backend (expects [{ product: id, quantity: n }])
    const productsPayload = orderItems.map((item) => ({
      product: item.product,
      quantity: item.quantity,
    }));

    const orderPayload = {
      customer: formData.customer,
      products: productsPayload,
      totalAmount: calculatedTotal,
      status: formData.status,
    };

    try {
      if (editingOrder) {
        const res = await api.put(`/api/orders/${editingOrder._id}`, orderPayload);
        if (res.data?.success) {
          toast.success("Order updated successfully!");
          setIsModalOpen(false);
          setEditingOrder(null);
          reset();
          setOrderItems([]);
          fetchData();
        }
      } else {
        const res = await api.post("/api/orders", orderPayload);
        if (res.data?.success) {
          toast.success("Order created successfully!");
          setIsModalOpen(false);
          reset();
          setOrderItems([]);
          fetchData();
        }
      }
    } catch (error) {
      console.error("Save order error:", error);
    }
  };

  // Open modal to add order
  const handleOpenAdd = () => {
    setEditingOrder(null);
    setOrderItems([]);
    setSelectedProductId("");
    setSelectedProductQty(1);
    reset({
      customer: "",
      status: "Pending",
    });
    setIsModalOpen(true);
  };

  // Open modal to edit order
  const handleOpenEdit = (order) => {
    setEditingOrder(order);
    
    // Map existing products into local order items state
    const mappedItems = order.products.map((p) => ({
      product: p.product?._id || "",
      name: p.product?.name || "Unknown Product",
      price: p.product?.price || 0,
      quantity: p.quantity,
    })).filter((item) => item.product !== "");

    setOrderItems(mappedItems);
    setSelectedProductId("");
    setSelectedProductQty(1);

    setValue("customer", order.customer?._id || "");
    setValue("status", order.status || "Pending");
    
    setIsModalOpen(true);
  };

  // Handle Delete Confirmation
  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/api/orders/${deleteId}`);
      toast.success("Order record deleted successfully!");
      setDeleteId(null);
      fetchData();
    } catch (error) {
      console.error("Delete order error:", error);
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
                Operations
              </div>
              <h1 className="text-3xl font-extrabold text-herb-900 tracking-tight">Order Management</h1>
              <p className="mt-1.5 text-xs text-slate-500 max-w-xl">
                Process retail requests, dispatch items, and manage fulfillment statuses.
              </p>
            </div>
            <button
              onClick={handleOpenAdd}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-herb-600 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-herb-700 focus:outline-none focus:ring-2 focus:ring-herb-500 focus:ring-offset-2 cursor-pointer shadow-sm self-start md:self-auto"
            >
              <Plus size={14} />
              Create Order
            </button>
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
              placeholder="Search by SKU, customer, or status..."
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

          {/* Render orders */}
          {loading ? (
            <OrderSkeleton />
          ) : orders.length === 0 ? (
            <div className="py-12">
              <EmptyState
                title="No Orders Yet"
                message="No transactions recorded. Generate a new invoice or log customer sales items."
                actionLabel="Create Order"
                onAction={handleOpenAdd}
                icon={ShoppingCart}
              />
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="py-12">
              <EmptyState
                title="No Search Results"
                message={`No orders match the filter "${search}".`}
                actionLabel="Clear Filter"
                onAction={() => setSearch("")}
                icon={Search}
              />
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-[#444] min-w-[800px] text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                      <th className="py-3.5 px-4">Order ID</th>
                      <th className="py-3.5 px-4">Customer</th>
                      <th className="py-3.5 px-4">Products & Quantity</th>
                      <th className="py-3.5 px-4">Total Amount</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4">Date</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredOrders.map((o) => {
                      const sku = `HS-${o._id?.substring(19).toUpperCase()}`;
                      const formattedDate = new Date(o.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      });

                      return (
                        <tr key={o._id} className="hover:bg-slate-50/50 transition">
                          <td className="py-4 px-4 font-bold text-slate-800">
                            <span className="flex items-center gap-1.5 font-mono text-[11px] text-slate-700 bg-slate-50 border border-slate-100 rounded-md py-0.5 px-1.5 w-fit">
                              <FileText size={12} className="text-slate-400" />
                              {sku}
                            </span>
                          </td>
                          <td className="py-4 px-4 font-semibold text-slate-800">
                            {o.customer?.name || "Guest User"}
                          </td>
                          <td className="py-4 px-4 max-w-[240px]">
                            <div className="space-y-1">
                              {o.products?.map((item, idx) => (
                                <div key={idx} className="flex justify-between items-center text-[11px] text-slate-600 border border-slate-100/70 bg-slate-50/30 rounded px-1.5 py-0.5">
                                  <span className="truncate max-w-[140px]">{item.product?.name || "Unknown Product"}</span>
                                  <span className="font-mono text-slate-400">x{item.quantity}</span>
                                </div>
                              ))}
                            </div>
                          </td>
                          <td className="py-4 px-4 font-extrabold text-herb-900">
                            Rs. {o.totalAmount.toLocaleString()}
                          </td>
                          <td className="py-4 px-4">
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider border ${
                                o.status === "Fulfilled"
                                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                  : o.status === "Processing"
                                  ? "border-amber-200 bg-amber-50 text-amber-700"
                                  : "border-slate-300 bg-slate-50 text-slate-500"
                              }`}
                            >
                              {o.status}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-1 text-slate-500 text-[11px]">
                              <Calendar size={12} />
                              {formattedDate}
                            </div>
                          </td>
                          <td className="py-4 px-4 text-right">
                            <div className="flex gap-2 justify-end">
                              <button
                                type="button"
                                onClick={() => handleOpenEdit(o)}
                                className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-herb-700 cursor-pointer"
                                title="Edit Status/Items"
                              >
                                <Edit2 size={11} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteId(o._id)}
                                className="flex h-7 w-7 items-center justify-center rounded-lg border border-red-100 bg-red-50/50 text-red-500 transition hover:bg-red-50 hover:text-red-700 cursor-pointer"
                                title="Delete Record"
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

        {/* Create/Edit Order Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
            
            <div className="relative w-full max-w-xl overflow-hidden rounded-2xl bg-white p-6 shadow-soft border border-slate-100 font-mono">
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 transition"
              >
                <X size={18} />
              </button>

              <h2 className="text-base font-bold text-slate-900 mb-5">
                {editingOrder ? "Edit Order Information" : "Record New Order Invoice"}
              </h2>

              <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
                {/* Customer Dropdown */}
                <div>
                  <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase tracking-wide">
                    Select Customer
                  </label>
                  <select
                    {...register("customer")}
                    className={`w-full h-9 border rounded-lg bg-white px-3 text-xs outline-none focus:ring-2 focus:ring-herb-100 transition ${
                      errors.customer ? "border-red-400 focus:border-red-400" : "border-slate-300 focus:border-herb-500"
                    }`}
                  >
                    <option value="">-- Choose Client --</option>
                    {customers.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name} ({c.email})
                      </option>
                    ))}
                  </select>
                  {errors.customer && (
                    <p className="mt-1 text-[10px] text-red-500 font-bold">{errors.customer.message}</p>
                  )}
                </div>

                {/* Status Dropdown */}
                <div>
                  <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase tracking-wide">
                    Fulfillment Status
                  </label>
                  <select
                    {...register("status")}
                    className="w-full h-9 border border-slate-300 rounded-lg bg-white px-3 text-xs outline-none focus:border-herb-500 focus:ring-2 focus:ring-herb-100 transition"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Fulfilled">Fulfilled</option>
                  </select>
                </div>

                {/* Order Items Builder */}
                <div className="border border-slate-100 rounded-xl p-4 bg-slate-50/50">
                  <span className="text-[10px] text-slate-400 block mb-3 uppercase tracking-wider font-bold">
                    Order Items
                  </span>

                  {/* Add item block */}
                  <div className="flex gap-2 items-end mb-4">
                    <div className="flex-1">
                      <label className="text-[9px] text-slate-400 block mb-1 uppercase">Select Product</label>
                      <select
                        value={selectedProductId}
                        onChange={(e) => setSelectedProductId(e.target.value)}
                        className="w-full h-9 border border-slate-300 rounded-lg bg-white px-3 text-xs outline-none"
                      >
                        <option value="">-- Choose Product --</option>
                        {products.map((p) => (
                          <option key={p._id} value={p._id}>
                            {p.name} (Rs. {p.price}) - In stock: {p.stock}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="w-24">
                      <label className="text-[9px] text-slate-400 block mb-1 uppercase">Qty</label>
                      <input
                        type="number"
                        min="1"
                        value={selectedProductQty}
                        onChange={(e) => setSelectedProductQty(Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-full h-9 border border-slate-300 rounded-lg bg-white px-3 text-xs outline-none"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={addProductToOrder}
                      className="h-9 border border-herb-600 bg-herb-600 text-white rounded-lg px-4 text-xs font-bold transition hover:bg-herb-700 flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <PlusCircle size={14} /> Add
                    </button>
                  </div>

                  {/* Display Added Items list */}
                  {orderItems.length === 0 ? (
                    <div className="text-center py-4 text-slate-400 text-[10px]">
                      No products added to this invoice. Add items using the selectors above.
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                      {orderItems.map((item, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between border border-slate-200 bg-white rounded-lg p-2 text-xs"
                        >
                          <div>
                            <div className="font-bold text-slate-800">{item.name}</div>
                            <div className="text-[10px] text-slate-400">
                              Rs. {item.price} each
                            </div>
                          </div>

                          <div className="flex items-center gap-4">
                            <span className="font-bold text-slate-700">
                              x{item.quantity} = Rs. {(item.price * item.quantity).toLocaleString()}
                            </span>

                            <button
                              type="button"
                              onClick={() => removeProductFromOrder(item.product)}
                              className="text-red-500 hover:text-red-700 transition"
                            >
                              <MinusCircle size={15} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* calculated total indicator */}
                  <div className="border-t border-slate-200 pt-3 mt-3 flex justify-between items-center text-xs font-bold text-slate-800">
                    <span>Invoice Total Amount:</span>
                    <span className="text-herb-900 text-sm">Rs. {calculatedTotal.toLocaleString()}</span>
                  </div>
                </div>

                {/* Buttons */}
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
                    disabled={isSubmitting || !isValid || orderItems.length === 0}
                    className="rounded-full bg-herb-600 text-white px-5 py-2 text-xs font-bold transition hover:bg-herb-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isSubmitting ? "[ Saving... ]" : editingOrder ? "[ Update Invoice ]" : "[ Create Invoice ]"}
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
          title="Delete Invoice Record?"
          message="Are you sure you want to delete this order? This will remove all transaction stats and revenue records associated with it."
          confirmLabel="Delete Invoice"
        />
      </main>
    </ProtectedRoute>
  );
}
