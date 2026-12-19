"use client";

import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useEffect, useState, useCallback } from "react";
import api from "@/services/api";
import { Loader, toast } from "@/components/ui";
import EmptyState from "@/components/EmptyState";
import ConfirmationDialog from "@/components/ConfirmationDialog";
import { Plus, User, Search, Edit2, Trash2, Mail, Phone, MapPin, X } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

// Zod Customer Validation Schema
const customerSchema = z.object({
  name: z.string().min(1, { message: "Name is required" }),
  email: z.string().min(1, { message: "Email is required" }).email({ message: "Invalid email address" }),
  phone: z.string().min(1, { message: "Phone number is required" }),
  address: z.string().min(1, { message: "Physical address is required" }),
});

function CustomerSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft animate-pulse">
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-[#444] min-w-[700px] text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              <th className="py-3.5 px-4 w-1/4">Customer Name</th>
              <th className="py-3.5 px-4 w-1/4">Email</th>
              <th className="py-3.5 px-4 w-1/4">Phone</th>
              <th className="py-3.5 px-4 w-1/4">Address</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {[...Array(6)].map((_, i) => (
              <tr key={i}>
                <td className="py-4 px-4 flex items-center gap-2">
                  <div className="h-7 w-7 rounded-full bg-slate-200 shrink-0" />
                  <div className="h-4 w-32 bg-slate-200 rounded animate-pulse" />
                </td>
                <td className="py-4 px-4">
                  <div className="h-4 w-40 bg-slate-200 rounded" />
                </td>
                <td className="py-4 px-4">
                  <div className="h-4 w-28 bg-slate-200 rounded" />
                </td>
                <td className="py-4 px-4 max-w-[220px]">
                  <div className="h-4 w-48 bg-slate-200 rounded" />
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

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  
  // Delete state
  const [deleteId, setDeleteId] = useState(null);

  // React Hook Form
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isValid, isSubmitting },
  } = useForm({
    resolver: zodResolver(customerSchema),
    mode: "onChange",
  });

  // Fetch Customers
  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get("/api/customers");
      if (res.data && res.data.success) {
        setCustomers(res.data.data);
      }
    } catch (error) {
      console.error("Customers error:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  // Filtered customers (client-side search filter for performance and smooth UI)
  const filteredCustomers = customers.filter((c) => {
    const term = search.toLowerCase();
    return (
      c.name.toLowerCase().includes(term) ||
      c.email.toLowerCase().includes(term) ||
      c.phone.toLowerCase().includes(term) ||
      c.address.toLowerCase().includes(term)
    );
  });

  // Handle Form Submission (Create or Edit)
  const onSubmitForm = async (formData) => {
    try {
      if (editingCustomer) {
        const res = await api.put(`/api/customers/${editingCustomer._id}`, formData);
        if (res.data && res.data.success) {
          toast.success("Customer profile updated successfully!");
          setIsModalOpen(false);
          setEditingCustomer(null);
          reset();
          fetchCustomers();
        }
      } else {
        const res = await api.post("/api/customers", formData);
        if (res.data && res.data.success) {
          toast.success("Customer added successfully!");
          setIsModalOpen(false);
          reset();
          fetchCustomers();
        }
      }
    } catch (error) {
      console.error("Save customer error:", error);
    }
  };

  // Open modal to add customer
  const handleOpenAdd = () => {
    setEditingCustomer(null);
    reset({
      name: "",
      email: "",
      phone: "",
      address: "",
    });
    setIsModalOpen(true);
  };

  // Open modal to edit customer
  const handleOpenEdit = (customer) => {
    setEditingCustomer(customer);
    setValue("name", customer.name);
    setValue("email", customer.email);
    setValue("phone", customer.phone);
    setValue("address", customer.address);
    setIsModalOpen(true);
  };

  // Handle Delete Confirmation
  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/api/customers/${deleteId}`);
      toast.success("Customer profile deleted successfully!");
      setDeleteId(null);
      fetchCustomers();
    } catch (error) {
      console.error("Delete customer error:", error);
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
                CRM Module
              </div>
              <h1 className="text-3xl font-extrabold text-herb-900 tracking-tight">Customer Relations</h1>
              <p className="mt-1.5 text-xs text-slate-500 max-w-xl">
                Maintain vendor profiles, track order destinations, and update purchase directories.
              </p>
            </div>
            <button
              onClick={handleOpenAdd}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-herb-600 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-herb-700 focus:outline-none focus:ring-2 focus:ring-herb-500 focus:ring-offset-2 cursor-pointer shadow-sm self-start md:self-auto"
            >
              <Plus size={14} />
              Add Customer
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
              placeholder="Search by name, email, phone..."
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

          {/* Table or Empty State */}
          {loading ? (
            <CustomerSkeleton />
          ) : customers.length === 0 ? (
            <div className="py-12">
              <EmptyState
                title="No Customers Yet"
                message="Your client database is currently empty. Start adding retail or wholesale clients to keep track of orders."
                actionLabel="Register Customer"
                onAction={handleOpenAdd}
                icon={User}
              />
            </div>
          ) : filteredCustomers.length === 0 ? (
            <div className="py-12">
              <EmptyState
                title="No Search Results"
                message={`No customer profiles matched the query "${search}".`}
                actionLabel="Clear Filter"
                onAction={() => setSearch("")}
                icon={Search}
              />
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-[#444] min-w-[700px] text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                      <th className="py-3.5 px-4">Customer Name</th>
                      <th className="py-3.5 px-4">Email</th>
                      <th className="py-3.5 px-4">Phone</th>
                      <th className="py-3.5 px-4">Address</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredCustomers.map((c) => (
                      <tr key={c._id} className="hover:bg-slate-50/50 transition">
                        <td className="py-4 px-4 font-bold text-slate-800 flex items-center gap-2">
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-herb-50 text-herb-600 border border-herb-100 text-[10px] font-bold uppercase font-mono">
                            {c.name.charAt(0)}
                          </span>
                          {c.name}
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-1.5 text-slate-600">
                            <Mail size={12} className="text-slate-400" />
                            {c.email}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-1.5 text-slate-600">
                            <Phone size={12} className="text-slate-400" />
                            {c.phone}
                          </div>
                        </td>
                        <td className="py-4 px-4 max-w-[220px]">
                          <div className="flex items-center gap-1.5 text-slate-600 truncate">
                            <MapPin size={12} className="text-slate-400 shrink-0" />
                            {c.address}
                          </div>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <div className="flex gap-2 justify-end">
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(c)}
                              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-herb-700 cursor-pointer"
                              title="Edit Profile"
                            >
                              <Edit2 size={11} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteId(c._id)}
                              className="flex h-7 w-7 items-center justify-center rounded-lg border border-red-100 bg-red-50/50 text-red-500 transition hover:bg-red-50 hover:text-red-700 cursor-pointer"
                              title="Delete Customer"
                            >
                              <Trash2 size={11} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>

        <Footer />

        {/* Create/Edit Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
            
            <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white p-6 shadow-soft border border-slate-100 font-mono">
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 transition"
              >
                <X size={18} />
              </button>

              <h2 className="text-base font-bold text-slate-900 mb-5">
                {editingCustomer ? "Edit Customer Profile" : "Register New Customer"}
              </h2>

              <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
                {/* Full Name */}
                <div>
                  <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase tracking-wide">
                    Full Name
                  </label>
                  <input
                    type="text"
                    {...register("name")}
                    placeholder="e.g. Liam Henderson"
                    className={`w-full h-9 border rounded-lg bg-white px-3 text-xs outline-none focus:ring-2 focus:ring-herb-100 transition ${
                      errors.name ? "border-red-400 focus:border-red-400" : "border-slate-300 focus:border-herb-500"
                    }`}
                  />
                  {errors.name && (
                    <p className="mt-1 text-[10px] text-red-500 font-bold">{errors.name.message}</p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase tracking-wide">
                    Email Address
                  </label>
                  <input
                    type="email"
                    {...register("email")}
                    placeholder="e.g. liam@example.com"
                    className={`w-full h-9 border rounded-lg bg-white px-3 text-xs outline-none focus:ring-2 focus:ring-herb-100 transition ${
                      errors.email ? "border-red-400 focus:border-red-400" : "border-slate-300 focus:border-herb-500"
                    }`}
                  />
                  {errors.email && (
                    <p className="mt-1 text-[10px] text-red-500 font-bold">{errors.email.message}</p>
                  )}
                </div>

                {/* Phone */}
                <div>
                  <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase tracking-wide">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    {...register("phone")}
                    placeholder="e.g. +1 (555) 019-2834"
                    className={`w-full h-9 border rounded-lg bg-white px-3 text-xs outline-none focus:ring-2 focus:ring-herb-100 transition ${
                      errors.phone ? "border-red-400 focus:border-red-400" : "border-slate-300 focus:border-herb-500"
                    }`}
                  />
                  {errors.phone && (
                    <p className="mt-1 text-[10px] text-red-500 font-bold">{errors.phone.message}</p>
                  )}
                </div>

                {/* Address */}
                <div>
                  <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase tracking-wide">
                    Physical Address
                  </label>
                  <input
                    type="text"
                    {...register("address")}
                    placeholder="e.g. 782 Lavender Blvd, Sector 4, Bangalore"
                    className={`w-full h-9 border rounded-lg bg-white px-3 text-xs outline-none focus:ring-2 focus:ring-herb-100 transition ${
                      errors.address ? "border-red-400 focus:border-red-400" : "border-slate-300 focus:border-herb-500"
                    }`}
                  />
                  {errors.address && (
                    <p className="mt-1 text-[10px] text-red-500 font-bold">{errors.address.message}</p>
                  )}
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
                    {isSubmitting ? "[ Saving... ]" : editingCustomer ? "[ Update Profile ]" : "[ Add Customer ]"}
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
          title="Delete Customer Profile?"
          message="Are you sure you want to delete this customer? This will remove all their vendor info and data from CRM history."
          confirmLabel="Delete Profile"
        />
      </main>
    </ProtectedRoute>
  );
}
