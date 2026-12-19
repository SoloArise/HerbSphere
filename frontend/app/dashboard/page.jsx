"use client";

import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useEffect, useState, useCallback, useMemo } from "react";
import api from "@/services/api";
import { Loader, toast } from "@/components/ui";
import ConfirmationDialog from "@/components/ConfirmationDialog";
import { 
  TrendingUp, Users, ShoppingBag, DollarSign, AlertTriangle, 
  Plus, Sparkles, FileText, ShoppingCart, User, ArrowRight,
  TrendingDown, Package, Clock, ShieldAlert, CheckCircle2, ChevronRight, X, PlusCircle, MinusCircle
} from "lucide-react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

// Zod Validation Schemas for Quick Actions
const productSchema = z.object({
  name: z.string().min(1, { message: "Product name is required" }),
  category: z.string().min(1, { message: "Category is required" }),
  price: z.preprocess((val) => (val === "" ? undefined : Number(val)), z.number().positive({ message: "Price must be > 0" })),
  stock: z.preprocess((val) => (val === "" ? undefined : Number(val)), z.number().min(0, { message: "Stock cannot be negative" }).int()),
  description: z.string().min(5, { message: "Description must be at least 5 characters" }),
  image: z.string().optional().default("/images/placeholder.jpg"),
});

const customerSchema = z.object({
  name: z.string().min(1, { message: "Name is required" }),
  email: z.string().min(1, { message: "Email is required" }).email({ message: "Invalid email" }),
  phone: z.string().min(1, { message: "Phone number is required" }),
  address: z.string().min(1, { message: "Address is required" }),
});

const orderFormSchema = z.object({
  customer: z.string().min(1, { message: "Customer is required" }),
  status: z.enum(["Pending", "Processing", "Fulfilled"]),
});

function DashboardSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      {/* KPI Cards Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className="h-3 w-16 bg-slate-200 rounded" />
              <div className="h-6 w-6 bg-slate-200 rounded-lg" />
            </div>
            <div className="h-6 w-24 bg-slate-200 rounded mb-2" />
            <div className="h-3 w-32 bg-slate-200 rounded" />
          </div>
        ))}
      </div>

      {/* Grid: Charts & Status Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sales Chart Area Skeleton */}
        <div className="lg:col-span-8 border border-slate-200 bg-white p-5 rounded-2xl shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div className="h-4 w-36 bg-slate-200 rounded" />
            <div className="h-6 w-24 bg-slate-200 rounded-full" />
          </div>
          <div className="h-[180px] bg-slate-100 rounded-xl flex items-end justify-between p-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="w-[12%] bg-slate-200 rounded-t-lg" style={{ height: `${20 + i * 15}%` }} />
            ))}
          </div>
        </div>

        {/* Order Status Funnel Skeleton */}
        <div className="lg:col-span-4 border border-slate-200 bg-white p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div>
            <div className="h-4 w-32 bg-slate-200 rounded mb-6" />
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="space-y-1.5">
                  <div className="flex justify-between">
                    <div className="h-3 w-16 bg-slate-200 rounded" />
                    <div className="h-3 w-8 bg-slate-200 rounded" />
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full">
                    <div className="h-2 bg-slate-200 rounded-full" style={{ width: `${30 + i * 20}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="h-8 w-full bg-slate-200 rounded-xl mt-6" />
        </div>
      </div>

      {/* Grid: Activities & Shortcuts Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Activity Logs Skeleton */}
        <div className="lg:col-span-7 border border-slate-200 bg-white p-5 rounded-2xl shadow-sm">
          <div className="h-4 w-36 bg-slate-200 rounded mb-6" />
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex justify-between items-center pb-3 border-b border-slate-100 last:border-0 last:pb-0">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-slate-200 shrink-0" />
                  <div>
                    <div className="h-3.5 w-40 bg-slate-200 rounded mb-1" />
                    <div className="h-3 w-24 bg-slate-200 rounded" />
                  </div>
                </div>
                <div className="h-5 w-16 bg-slate-200 rounded-full" />
              </div>
            ))}
          </div>
        </div>

        {/* Shortcuts Skeleton */}
        <div className="lg:col-span-5 border border-slate-200 bg-white p-5 rounded-2xl shadow-sm">
          <div className="h-4 w-28 bg-slate-200 rounded mb-6" />
          <div className="grid grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-20 bg-slate-100 rounded-xl border border-slate-200/50" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Quick Action Modals State
  const [activeModal, setActiveModal] = useState(null); // 'product' | 'customer' | 'order' | null
  const [productsList, setProductsList] = useState([]);
  const [customersList, setCustomersList] = useState([]);
  
  // Quick Order Items State
  const [orderItems, setOrderItems] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [selectedProductQty, setSelectedProductQty] = useState(1);

  // Forms hooks
  const {
    register: registerProd,
    handleSubmit: handleSubmitProd,
    reset: resetProd,
    formState: { errors: errorsProd, isValid: isValidProd },
  } = useForm({ resolver: zodResolver(productSchema), mode: "onChange" });

  const {
    register: registerCust,
    handleSubmit: handleSubmitCust,
    reset: resetCust,
    formState: { errors: errorsCust, isValid: isValidCust },
  } = useForm({ resolver: zodResolver(customerSchema), mode: "onChange" });

  const {
    register: registerOrder,
    handleSubmit: handleSubmitOrder,
    reset: resetOrder,
    formState: { errors: errorsOrder, isValid: isValidOrder },
  } = useForm({ resolver: zodResolver(orderFormSchema), mode: "onChange" });

  // Fetch Dashboard details
  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get("/api/dashboard");
      if (res.data && res.data.success) {
        setDashboardData(res.data.data);
      }
    } catch (error) {
      console.error("Dashboard data load error:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch quick action dependency lists
  const fetchQuickActionDependencies = async () => {
    try {
      const [prodRes, custRes] = await Promise.all([
        api.get("/api/products"),
        api.get("/api/customers"),
      ]);
      if (prodRes.data?.success) setProductsList(prodRes.data.data);
      if (custRes.data?.success) setCustomersList(custRes.data.data);
    } catch (e) {
      console.error("Dependencies fetch error", e);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  useEffect(() => {
    if (activeModal === "order") {
      fetchQuickActionDependencies();
    }
  }, [activeModal]);

  // Quick Action form submission
  const onSubmitProduct = async (data) => {
    try {
      const res = await api.post("/api/products", data);
      if (res.data?.success) {
        toast.success("Product added successfully!");
        setActiveModal(null);
        resetProd();
        fetchDashboard();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const onSubmitCustomer = async (data) => {
    try {
      const res = await api.post("/api/customers", data);
      if (res.data?.success) {
        toast.success("Customer profile registered successfully!");
        setActiveModal(null);
        resetCust();
        fetchDashboard();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const onSubmitOrder = async (data) => {
    if (orderItems.length === 0) {
      toast.error("Please add at least one product to the order.");
      return;
    }
    const productsPayload = orderItems.map((item) => ({
      product: item.product,
      quantity: item.quantity,
    }));
    const totalAmount = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const orderPayload = {
      customer: data.customer,
      products: productsPayload,
      totalAmount,
      status: data.status,
    };

    try {
      const res = await api.post("/api/orders", orderPayload);
      if (res.data?.success) {
        toast.success("Order invoice created successfully!");
        setActiveModal(null);
        resetOrder();
        setOrderItems([]);
        fetchDashboard();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Add Item to local order array
  const addProductToOrder = () => {
    if (!selectedProductId) return;
    const prod = productsList.find((p) => p._id === selectedProductId);
    if (!prod) return;

    const existingIdx = orderItems.findIndex((item) => item.product === selectedProductId);
    if (existingIdx > -1) {
      const updated = [...orderItems];
      updated[existingIdx].quantity += selectedProductQty;
      setOrderItems(updated);
    } else {
      setOrderItems([
        ...orderItems,
        {
          product: selectedProductId,
          name: prod.name,
          price: prod.price,
          quantity: selectedProductQty,
        },
      ]);
    }
    setSelectedProductId("");
    setSelectedProductQty(1);
  };

  // SVG Chart Computations
  const chartHeight = 160;
  const chartWidth = 500;
  const chartData = useMemo(() => {
    if (!dashboardData?.analytics?.monthlySales) return [];
    return dashboardData.analytics.monthlySales;
  }, [dashboardData]);

  const maxSales = useMemo(() => {
    if (chartData.length === 0) return 1000;
    const maxVal = Math.max(...chartData.map((d) => d.sales));
    return maxVal === 0 ? 1000 : maxVal * 1.15; // 15% padding at top
  }, [chartData]);

  // Status indicators percentages
  const statusSummary = useMemo(() => {
    if (!dashboardData?.analytics?.ordersByStatus) return { pending: 0, processing: 0, fulfilled: 0, total: 0 };
    const { Pending, Processing, Fulfilled } = dashboardData.analytics.ordersByStatus;
    const total = Pending + Processing + Fulfilled;
    if (total === 0) return { pending: 0, processing: 0, fulfilled: 0, total: 0 };
    return {
      pending: Math.round((Pending / total) * 100),
      processing: Math.round((Processing / total) * 100),
      fulfilled: Math.round((Fulfilled / total) * 100),
      total,
    };
  }, [dashboardData]);

  return (
    <ProtectedRoute>
      <main className="min-h-screen bg-[#f8fbf7] flex flex-col font-mono">
        <Navbar />

        <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 flex-1">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
            <div>
              <div className="inline-block text-[9px] text-herb-700 tracking-widest uppercase border border-herb-200 bg-herb-50/50 px-2.5 py-0.5 rounded-full mb-2">
                SaaS Dashboard
              </div>
              <h1 className="text-3xl font-extrabold text-herb-900 tracking-tight">HerbSphere Control Center</h1>
              <p className="mt-1.5 text-xs text-slate-500 max-w-xl">
                Real-time sales figures, analytics, logistics thresholds, and quick workflow tasks.
              </p>
            </div>
            <div className="text-xs text-slate-500 font-bold border border-slate-200 rounded-full px-4 py-2 bg-white flex items-center gap-1.5 self-start md:self-auto shadow-sm">
              <Clock size={13} className="text-herb-600" />
              Overview: Scoped Live Database
            </div>
          </div>

          {loading ? (
            <DashboardSkeleton />
          ) : (
            <div className="space-y-8">
              {/* KPI Section */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
                {/* Revenue */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-soft">
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Gross Revenue</span>
                    <span className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg border border-emerald-100"><DollarSign size={14} /></span>
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-800 leading-tight">
                    Rs. {dashboardData?.metrics?.totalRevenue?.toLocaleString() || 0}
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-2 flex items-center gap-1.5">
                    <TrendingUp size={11} className="text-emerald-500" /> +8.2% vs last month
                  </p>
                </div>

                {/* Orders */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-soft">
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Gross Orders</span>
                    <span className="p-1.5 bg-sky-50 text-sky-600 rounded-lg border border-sky-100"><ShoppingCart size={14} /></span>
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-800 leading-tight">
                    {dashboardData?.metrics?.totalOrders || 0} invoices
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-2 flex items-center gap-1.5">
                    <TrendingUp size={11} className="text-sky-500" /> Active operations
                  </p>
                </div>

                {/* Products */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-soft">
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Catalog Products</span>
                    <span className="p-1.5 bg-herb-50 text-herb-600 rounded-lg border border-herb-100"><ShoppingBag size={14} /></span>
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-800 leading-tight">
                    {dashboardData?.metrics?.totalProducts || 0} items
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-2">
                    Manage botanical directory
                  </p>
                </div>

                {/* Customers */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-soft">
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">CRM Directory</span>
                    <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg border border-indigo-100"><Users size={14} /></span>
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-800 leading-tight">
                    {dashboardData?.metrics?.totalCustomers || 0} profiles
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-2">
                    Client contact accounts
                  </p>
                </div>

                {/* Low Stock Alerts */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-soft">
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Stock Alerts</span>
                    <span className={`p-1.5 rounded-lg border ${
                      dashboardData?.metrics?.lowStockCount > 0 ? "bg-amber-50 text-amber-600 border-amber-100" : "bg-slate-50 text-slate-400 border-slate-100"
                    }`}><AlertTriangle size={14} /></span>
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-800 leading-tight">
                    {dashboardData?.metrics?.lowStockCount || 0} items low
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-2">
                    {dashboardData?.metrics?.lowStockCount > 0 ? "Replenish stock immediately" : "Inventory levels healthy"}
                  </p>
                </div>
              </div>

              {/* Quick Actions Panel */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-4">Quick Operations Hub</span>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <button
                    onClick={() => { resetProd(); setActiveModal("product"); }}
                    className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-100 bg-slate-50/50 text-center hover:border-herb-300 hover:bg-herb-50/20 transition cursor-pointer"
                  >
                    <div className="h-9 w-9 rounded-full bg-herb-50 text-herb-600 border border-herb-100 flex items-center justify-center mb-3">
                      <Plus size={16} />
                    </div>
                    <span className="text-xs font-bold text-slate-800">Add Product</span>
                    <span className="text-[9px] text-slate-400 mt-1">Catalog insert</span>
                  </button>

                  <button
                    onClick={() => { resetCust(); setActiveModal("customer"); }}
                    className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-100 bg-slate-50/50 text-center hover:border-herb-300 hover:bg-herb-50/20 transition cursor-pointer"
                  >
                    <div className="h-9 w-9 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center mb-3">
                      <Plus size={16} />
                    </div>
                    <span className="text-xs font-bold text-slate-800">Add Customer</span>
                    <span className="text-[9px] text-slate-400 mt-1">Register client</span>
                  </button>

                  <button
                    onClick={() => { resetOrder(); setOrderItems([]); setActiveModal("order"); }}
                    className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-100 bg-slate-50/50 text-center hover:border-herb-300 hover:bg-herb-50/20 transition cursor-pointer"
                  >
                    <div className="h-9 w-9 rounded-full bg-sky-50 text-sky-600 border border-sky-100 flex items-center justify-center mb-3">
                      <Plus size={16} />
                    </div>
                    <span className="text-xs font-bold text-slate-800">Create Order</span>
                    <span className="text-[9px] text-slate-400 mt-1">Invoice builder</span>
                  </button>

                  <Link
                    href="/dashboard/ai-content"
                    className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-100 bg-slate-50/50 text-center hover:border-herb-300 hover:bg-herb-50/20 transition cursor-pointer"
                  >
                    <div className="h-9 w-9 rounded-full bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center mb-3 animate-pulse">
                      <Sparkles size={16} />
                    </div>
                    <span className="text-xs font-bold text-slate-800">AI Copywriter</span>
                    <span className="text-[9px] text-slate-400 mt-1">Marketing text</span>
                  </Link>
                </div>
              </div>

              {/* Analytics Section: Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Sales Chart */}
                <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-2">Monthly Sales Revenue</span>
                    <h4 className="text-xs text-slate-500 mb-6 font-sans">
                      Track gross invoice amounts completed over the last 6 months.
                    </h4>
                  </div>
                  
                  {chartData.length === 0 ? (
                    <div className="h-40 flex items-center justify-center text-[10px] text-slate-400 border border-dashed border-slate-200 rounded-lg">
                      No sales data available. Create orders to generate chart.
                    </div>
                  ) : (
                    <div className="w-full overflow-x-auto select-none">
                      <svg viewBox={`0 0 ${chartWidth} 200`} className="w-full h-auto min-w-[450px]">
                        {/* Gradients definitions */}
                        <defs>
                          <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#2f9e62" />
                            <stop offset="100%" stopColor="#def7e5" />
                          </linearGradient>
                        </defs>
                        
                        {/* Background lines */}
                        <line x1="40" y1="20" x2={chartWidth - 20} y2="20" stroke="#f1f5f9" strokeWidth="1" />
                        <line x1="40" y1="60" x2={chartWidth - 20} y2="60" stroke="#f1f5f9" strokeWidth="1" />
                        <line x1="40" y1="100" x2={chartWidth - 20} y2="100" stroke="#f1f5f9" strokeWidth="1" />
                        <line x1="40" y1="140" x2={chartWidth - 20} y2="140" stroke="#f1f5f9" strokeWidth="1" />

                        {/* Rendering Bars */}
                        {chartData.map((d, index) => {
                          const x = 50 + index * 75;
                          const height = maxSales > 0 ? (d.sales / maxSales) * 120 : 0;
                          const y = 140 - height;
                          const barWidth = 28;

                          return (
                            <g key={index} className="group">
                              {/* Background hovering box */}
                              <rect
                                x={x - 8}
                                y="15"
                                width={barWidth + 16}
                                height="150"
                                fill="transparent"
                                className="hover:fill-slate-50/50 transition cursor-pointer"
                              />
                              
                              {/* Actual Bar */}
                              <rect
                                x={x}
                                y={y}
                                width={barWidth}
                                height={height}
                                rx="4"
                                fill="url(#barGrad)"
                                className="transition-all duration-500 hover:opacity-90"
                              />

                              {/* Tooltip on top */}
                              <text
                                x={x + barWidth / 2}
                                y={y - 8}
                                textAnchor="middle"
                                className="fill-herb-900 text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                              >
                                Rs. {d.sales.toLocaleString()}
                              </text>

                              {/* Bottom labels */}
                              <text
                                x={x + barWidth / 2}
                                y="160"
                                textAnchor="middle"
                                className="fill-slate-400 text-[10px] font-mono"
                              >
                                {d.label}
                              </text>
                            </g>
                          );
                        })}
                      </svg>
                    </div>
                  )}
                </div>

                {/* Orders status ring / stats */}
                <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-4">Fulfillment Allocation</span>
                    
                    {statusSummary.total === 0 ? (
                      <div className="h-40 flex items-center justify-center text-[10px] text-slate-400 border border-dashed border-slate-200 rounded-lg">
                        No transactions recorded.
                      </div>
                    ) : (
                      <div className="space-y-5 py-4">
                        {/* Circular ring breakdown */}
                        <div className="flex justify-center mb-6">
                          <svg width="120" height="120" className="transform -rotate-90">
                            {/* Fulfilled circle */}
                            <circle
                              cx="60"
                              cy="60"
                              r="45"
                              stroke="#e2e8f0"
                              strokeWidth="10"
                              fill="transparent"
                            />
                            {/* Fulfilled overlay */}
                            <circle
                              cx="60"
                              cy="60"
                              r="45"
                              stroke="#2f9e62"
                              strokeWidth="10"
                              fill="transparent"
                              strokeDasharray={`${2 * Math.PI * 45}`}
                              strokeDashoffset={`${2 * Math.PI * 45 * (1 - statusSummary.fulfilled / 100)}`}
                              className="transition-all duration-1000 ease-out"
                            />
                          </svg>
                        </div>

                        {/* Progress stats */}
                        <div className="space-y-3">
                          <div>
                            <div className="flex justify-between text-[11px] font-bold text-slate-600 mb-1">
                              <span className="flex items-center gap-1.5"><CheckCircle2 size={12} className="text-emerald-500" /> Fulfilled</span>
                              <span>{statusSummary.fulfilled}%</span>
                            </div>
                            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                              <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${statusSummary.fulfilled}%` }}></div>
                            </div>
                          </div>

                          <div>
                            <div className="flex justify-between text-[11px] font-bold text-slate-600 mb-1">
                              <span className="flex items-center gap-1.5"><Clock size={12} className="text-amber-500" /> Processing</span>
                              <span>{statusSummary.processing}%</span>
                            </div>
                            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                              <div className="bg-amber-500 h-full rounded-full" style={{ width: `${statusSummary.processing}%` }}></div>
                            </div>
                          </div>

                          <div>
                            <div className="flex justify-between text-[11px] font-bold text-slate-600 mb-1">
                              <span className="flex items-center gap-1.5"><Sliders size={12} className="text-slate-400" /> Pending</span>
                              <span>{statusSummary.pending}%</span>
                            </div>
                            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                              <div className="bg-slate-400 h-full rounded-full" style={{ width: `${statusSummary.pending}%` }}></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Analytics Section 2: Categories and Inventory levels */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Product Categories breakdown */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-4">Stock Category Allocations</span>
                  
                  {(!dashboardData?.analytics?.productCategories || dashboardData.analytics.productCategories.length === 0) ? (
                    <div className="text-center py-8 text-[11px] text-slate-400 border border-dashed border-slate-200 rounded-lg">
                      No categories registered yet.
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      {dashboardData.analytics.productCategories.map((c, i) => {
                        const totalProds = dashboardData?.metrics?.totalProducts || 1;
                        const pct = Math.round((c.count / totalProds) * 100);
                        return (
                          <div key={i}>
                            <div className="flex justify-between text-[11px] font-bold text-slate-700 mb-1">
                              <span>{c.category}</span>
                              <span className="text-slate-400">{c.count} items ({pct}%)</span>
                            </div>
                            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                              <div className="bg-herb-600 h-full" style={{ width: `${pct}%` }}></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Warehouse Stock Overview */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-4">Warehouse Stock Level Status</span>
                  
                  {!dashboardData?.analytics?.inventoryOverview ? (
                    <div className="text-center py-8 text-slate-400 text-[11px]">
                      No metrics calculated.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* In Stock */}
                      <div className="flex items-center justify-between border border-slate-100 bg-slate-50/50 rounded-xl p-3.5">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center"><CheckCircle2 size={15} /></div>
                          <div>
                            <span className="text-xs font-bold text-slate-800 block">Healthy stock count</span>
                            <span className="text-[10px] text-slate-400">Stock levels above 20 units</span>
                          </div>
                        </div>
                        <span className="font-mono text-xs font-extrabold text-slate-800">{dashboardData.analytics.inventoryOverview.inStock} items</span>
                      </div>

                      {/* Low Stock */}
                      <div className="flex items-center justify-between border border-slate-100 bg-slate-50/50 rounded-xl p-3.5">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-amber-50 border border-amber-100 text-amber-600 flex items-center justify-center"><AlertTriangle size={15} /></div>
                          <div>
                            <span className="text-xs font-bold text-slate-800 block">Low stock counts</span>
                            <span className="text-[10px] text-slate-400">Alert threshold 1-20 units</span>
                          </div>
                        </div>
                        <span className="font-mono text-xs font-extrabold text-slate-800">{dashboardData.analytics.inventoryOverview.lowStock} items</span>
                      </div>

                      {/* Out of Stock */}
                      <div className="flex items-center justify-between border border-slate-100 bg-slate-50/50 rounded-xl p-3.5">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-red-50 border border-red-100 text-red-600 flex items-center justify-center animate-pulse"><ShieldAlert size={15} /></div>
                          <div>
                            <span className="text-xs font-bold text-slate-800 block">Empty stock levels</span>
                            <span className="text-[10px] text-slate-400">Dispatched completely (0 units)</span>
                          </div>
                        </div>
                        <span className="font-mono text-xs font-extrabold text-slate-800">{dashboardData.analytics.inventoryOverview.outOfStock} items</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Activity section */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Recent Orders */}
                <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex justify-between items-center mb-5">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Latest Operational Orders</span>
                    <Link href="/orders" className="text-[10px] font-bold text-herb-600 hover:text-herb-700 flex items-center gap-1">
                      Manage all <ChevronRight size={11} />
                    </Link>
                  </div>

                  {(!dashboardData?.recentActivity?.latestOrders || dashboardData.recentActivity.latestOrders.length === 0) ? (
                    <div className="text-center py-12 text-slate-400 text-[10px] border border-dashed border-slate-200 rounded-lg">
                      No invoices recorded yet.
                    </div>
                  ) : (
                    <div className="overflow-x-auto select-none">
                      <table className="w-full text-xs text-left min-w-[500px]">
                        <thead>
                          <tr className="border-b border-slate-100 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                            <th className="pb-3">Order ID</th>
                            <th className="pb-3">Client</th>
                            <th className="pb-3">Gross Price</th>
                            <th className="pb-3">Fulfillment</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {dashboardData.recentActivity.latestOrders.map((o) => {
                            const sku = `HS-${o._id?.substring(19).toUpperCase()}`;
                            return (
                              <tr key={o._id} className="hover:bg-slate-50/30 transition">
                                <td className="py-3 font-mono font-bold text-slate-600">{sku}</td>
                                <td className="py-3 font-bold text-slate-850">{o.customer?.name || "Guest User"}</td>
                                <td className="py-3 font-extrabold text-herb-900">Rs. {o.totalAmount.toLocaleString()}</td>
                                <td className="py-3">
                                  <span className={`inline-flex rounded-full border px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider ${
                                    o.status === "Fulfilled" ? "border-emerald-200 bg-emerald-50 text-emerald-700" :
                                    o.status === "Processing" ? "border-amber-200 bg-amber-50 text-amber-700" :
                                    "border-slate-300 bg-slate-50 text-slate-500"
                                  }`}>
                                    {o.status}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Recently Added Products & Customers side feeds */}
                <div className="lg:col-span-4 space-y-8">
                  {/* Recently Joined Customers */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-4">New Joined Clients</span>
                    
                    {(!dashboardData?.recentActivity?.recentCustomers || dashboardData.recentActivity.recentCustomers.length === 0) ? (
                      <div className="text-center py-6 text-slate-400 text-[10px] border border-dashed border-slate-200 rounded-lg">
                        No clients registered.
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {dashboardData.recentActivity.recentCustomers.map((c) => (
                          <div key={c._id} className="flex items-center gap-3.5">
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-[11px] font-bold uppercase font-mono shrink-0">
                              {c.name.charAt(0)}
                            </span>
                            <div className="truncate">
                              <span className="text-xs font-bold text-slate-800 block truncate">{c.name}</span>
                              <span className="text-[9px] text-slate-400 block truncate">{c.email}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        <Footer />

        {/* ==================== QUICK ACTION MODALS ==================== */}

        {/* 1. Add Product Modal */}
        {activeModal === "product" && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setActiveModal(null)} />
            <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white p-6 shadow-soft border border-slate-100 font-mono">
              <button onClick={() => setActiveModal(null)} className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 transition"><X size={18} /></button>
              <h2 className="text-base font-bold text-slate-900 mb-5">Quick Add Product</h2>
              <form onSubmit={handleSubmitProd(onSubmitProduct)} className="space-y-4">
                <div>
                  <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase">Name</label>
                  <input type="text" {...registerProd("name")} className="w-full h-9 border border-slate-300 rounded-lg px-3 text-xs outline-none focus:border-herb-500" placeholder="Product Name" />
                  {errorsProd.name && <p className="text-[9px] text-red-500 font-bold mt-1">{errorsProd.name.message}</p>}
                </div>
                <div>
                  <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase">Category</label>
                  <input type="text" {...registerProd("category")} className="w-full h-9 border border-slate-300 rounded-lg px-3 text-xs outline-none focus:border-herb-500" placeholder="Category" />
                  {errorsProd.category && <p className="text-[9px] text-red-500 font-bold mt-1">{errorsProd.category.message}</p>}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase">Price</label>
                    <input type="number" step="any" {...registerProd("price")} className="w-full h-9 border border-slate-300 rounded-lg px-3 text-xs outline-none focus:border-herb-500" placeholder="Price" />
                    {errorsProd.price && <p className="text-[9px] text-red-500 font-bold mt-1">{errorsProd.price.message}</p>}
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase">Stock</label>
                    <input type="number" {...registerProd("stock")} className="w-full h-9 border border-slate-300 rounded-lg px-3 text-xs outline-none focus:border-herb-500" placeholder="Stock" />
                    {errorsProd.stock && <p className="text-[9px] text-red-500 font-bold mt-1">{errorsProd.stock.message}</p>}
                  </div>
                </div>
                <div>
                  <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase">Description</label>
                  <textarea rows={2} {...registerProd("description")} className="w-full border border-slate-300 rounded-lg p-3 text-xs outline-none focus:border-herb-500 min-h-[60px]" placeholder="Product Description..." />
                  {errorsProd.description && <p className="text-[9px] text-red-500 font-bold mt-1">{errorsProd.description.message}</p>}
                </div>
                <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
                  <button type="button" onClick={() => setActiveModal(null)} className="rounded-full bg-white text-slate-700 border border-slate-300 px-4 py-2 text-xs font-bold transition hover:bg-slate-50 cursor-pointer">Cancel</button>
                  <button type="submit" disabled={!isValidProd} className="rounded-full bg-herb-600 text-white px-5 py-2 text-xs font-bold transition hover:bg-herb-700 disabled:opacity-50 cursor-pointer">[ Create Product ]</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 2. Add Customer Modal */}
        {activeModal === "customer" && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setActiveModal(null)} />
            <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white p-6 shadow-soft border border-slate-100 font-mono">
              <button onClick={() => setActiveModal(null)} className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 transition"><X size={18} /></button>
              <h2 className="text-base font-bold text-slate-900 mb-5">Quick Add Customer</h2>
              <form onSubmit={handleSubmitCust(onSubmitCustomer)} className="space-y-4">
                <div>
                  <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase">Full Name</label>
                  <input type="text" {...registerCust("name")} className="w-full h-9 border border-slate-300 rounded-lg px-3 text-xs outline-none focus:border-herb-500" placeholder=" Liam Henderson" />
                  {errorsCust.name && <p className="text-[9px] text-red-500 font-bold mt-1">{errorsCust.name.message}</p>}
                </div>
                <div>
                  <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase">Email Address</label>
                  <input type="email" {...registerCust("email")} className="w-full h-9 border border-slate-300 rounded-lg px-3 text-xs outline-none focus:border-herb-500" placeholder="email@example.com" />
                  {errorsCust.email && <p className="text-[9px] text-red-500 font-bold mt-1">{errorsCust.email.message}</p>}
                </div>
                <div>
                  <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase">Phone Number</label>
                  <input type="text" {...registerCust("phone")} className="w-full h-9 border border-slate-300 rounded-lg px-3 text-xs outline-none focus:border-herb-500" placeholder="+1 (555) 019" />
                  {errorsCust.phone && <p className="text-[9px] text-red-500 font-bold mt-1">{errorsCust.phone.message}</p>}
                </div>
                <div>
                  <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase">Physical Address</label>
                  <input type="text" {...registerCust("address")} className="w-full h-9 border border-slate-300 rounded-lg px-3 text-xs outline-none focus:border-herb-500" placeholder="Address..." />
                  {errorsCust.address && <p className="text-[9px] text-red-500 font-bold mt-1">{errorsCust.address.message}</p>}
                </div>
                <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
                  <button type="button" onClick={() => setActiveModal(null)} className="rounded-full bg-white text-slate-700 border border-slate-300 px-4 py-2 text-xs font-bold transition hover:bg-slate-50 cursor-pointer">Cancel</button>
                  <button type="submit" disabled={!isValidCust} className="rounded-full bg-herb-600 text-white px-5 py-2 text-xs font-bold transition hover:bg-herb-700 disabled:opacity-50 cursor-pointer">[ Register Customer ]</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 3. Create Order Modal */}
        {activeModal === "order" && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setActiveModal(null)} />
            <div className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-white p-6 shadow-soft border border-slate-100 font-mono">
              <button onClick={() => setActiveModal(null)} className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 transition"><X size={18} /></button>
              <h2 className="text-base font-bold text-slate-900 mb-5">Quick Create Order Invoice</h2>
              <form onSubmit={handleSubmitOrder(onSubmitOrder)} className="space-y-4">
                <div>
                  <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase">Choose Customer</label>
                  <select {...registerOrder("customer")} className="w-full h-9 border border-slate-300 rounded-lg bg-white px-3 text-xs outline-none">
                    <option value="">-- Choose Client --</option>
                    {customersList.map((c) => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                  </select>
                  {errorsOrder.customer && <p className="text-[9px] text-red-500 font-bold mt-1">{errorsOrder.customer.message}</p>}
                </div>
                <div>
                  <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase">Fulfillment Status</label>
                  <select {...registerOrder("status")} className="w-full h-9 border border-slate-300 rounded-lg bg-white px-3 text-xs outline-none">
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Fulfilled">Fulfilled</option>
                  </select>
                </div>

                <div className="border border-slate-150 rounded-xl p-3 bg-slate-50/50">
                  <span className="text-[9px] text-slate-450 uppercase font-bold block mb-2">Order Products</span>
                  <div className="flex gap-2 items-end mb-3">
                    <div className="flex-1">
                      <select value={selectedProductId} onChange={(e) => setSelectedProductId(e.target.value)} className="w-full h-9 border border-slate-300 rounded-lg bg-white px-2 text-[11px] outline-none">
                        <option value="">-- Choose Product --</option>
                        {productsList.map((p) => (
                          <option key={p._id} value={p._id}>{p.name} (Rs. {p.price})</option>
                        ))}
                      </select>
                    </div>
                    <div className="w-16">
                      <input type="number" min="1" value={selectedProductQty} onChange={(e) => setSelectedProductQty(Math.max(1, parseInt(e.target.value) || 1))} className="w-full h-9 border border-slate-300 rounded-lg px-2 text-xs outline-none" />
                    </div>
                    <button type="button" onClick={addProductToOrder} className="h-9 rounded-lg border border-herb-600 bg-herb-600 text-white px-3 text-xs font-bold transition hover:bg-herb-700 flex items-center justify-center cursor-pointer"><PlusCircle size={14} /></button>
                  </div>

                  {orderItems.length > 0 && (
                    <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                      {orderItems.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center text-[11px] bg-white border border-slate-150 rounded p-1.5">
                          <span className="truncate max-w-[150px] font-bold">{item.name}</span>
                          <div className="flex items-center gap-3">
                            <span>x{item.quantity}</span>
                            <button type="button" onClick={() => setOrderItems(orderItems.filter((i) => i.product !== item.product))} className="text-red-500 hover:text-red-700"><MinusCircle size={13} /></button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
                  <button type="button" onClick={() => setActiveModal(null)} className="rounded-full bg-white text-slate-700 border border-slate-300 px-4 py-2 text-xs font-bold transition hover:bg-slate-50 cursor-pointer">Cancel</button>
                  <button type="submit" disabled={!isValidOrder || orderItems.length === 0} className="rounded-full bg-herb-600 text-white px-5 py-2 text-xs font-bold transition hover:bg-herb-700 disabled:opacity-50 cursor-pointer">[ Create Invoice ]</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </ProtectedRoute>
  );
}
