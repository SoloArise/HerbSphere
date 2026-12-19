"use client";

import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useState, useCallback, useEffect, Suspense } from "react";
import api from "@/services/api";
import { Loader, toast } from "@/components/ui";
import { Sparkles, Clipboard, RefreshCw, RotateCcw, AlertCircle, Check, HelpCircle, Tag, MessageSquare, ArrowLeft, Download, FileText, PlusCircle, X } from "lucide-react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

// Zod validation schema for AI Generator Form inputs
const aiFormSchema = z.object({
  productName: z.string().min(1, { message: "Product Name is required" }).max(100, { message: "Cannot exceed 100 characters" }),
  ingredients: z.string().min(1, { message: "Ingredients are required" }).max(500, { message: "Cannot exceed 500 characters" }),
  benefits: z.string().min(1, { message: "Benefits are required" }).max(500, { message: "Cannot exceed 500 characters" }),
  targetAudience: z.string().min(1, { message: "Target Audience is required" }).max(100, { message: "Cannot exceed 100 characters" }),
  tone: z.string().min(1, { message: "Tone selection is required" }),
});

function AIContentForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [errorDetails, setErrorDetails] = useState(null);
  const [copiedSection, setCopiedSection] = useState(null);

  // Modal State for 1-Click Save to Catalog
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [savePrice, setSavePrice] = useState("450");
  const [saveStock, setSaveStock] = useState("50");
  const [saveCategory, setSaveCategory] = useState("Herbal Product");
  const [savingCatalog, setSavingCatalog] = useState(false);

  // React Hook Form
  const {
    register,
    handleSubmit,
    reset,
    getValues,
    formState: { errors, isValid },
  } = useForm({
    resolver: zodResolver(aiFormSchema),
    defaultValues: {
      productName: "",
      ingredients: "",
      benefits: "",
      targetAudience: "",
      tone: "Professional",
    },
    mode: "onChange",
  });

  // Read URL query params and pre-fill form
  useEffect(() => {
    const pName = searchParams.get("productName");
    const pCategory = searchParams.get("category");
    const pIngredients = searchParams.get("ingredients");
    if (pName || pIngredients) {
      reset({
        productName: pName || "",
        ingredients: pIngredients || pCategory || "",
        benefits: `Organic botanical grade ${pCategory || "herbal product"}, high purity, sustainably harvested.`,
        targetAudience: "Wellness enthusiasts & Eco consumers",
        tone: "Eco-Luxury",
      });
      if (pCategory) setSaveCategory(pCategory);
      toast.info("Auto-filled product details for AI Copywriting!");
    }
  }, [searchParams, reset]);

  // Export as Markdown
  const handleExportMarkdown = () => {
    if (!result) return;
    const prodName = getValues("productName") || "Botanical Product";
    const mdContent = `# ${prodName} - AI Marketing Specification

## Product Description
${result.description}

## Marketing Highlights
${result.marketingCaption}

## Instagram & Social Captions
${result.instagramCaption}

## Key Selling Points
${result.sellingPoints?.map((p) => `- ${p}`).join("\n")}

## Call To Action
> ${result.callToAction}

## SEO Keywords
${result.seoKeywords?.map((k) => `\`${k}\``).join(" ")}

## Categorization Tags
${result.productTags?.map((t) => `#${t}`).join(" ")}
`;

    const blob = new Blob([mdContent], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${prodName.toLowerCase().replace(/\s+/g, "-")}-spec.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Exported Markdown specification!");
  };

  // Export as PDF
  const handleExportPDF = () => {
    if (!result) return;
    const prodName = getValues("productName") || "Botanical Product";
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      toast.error("Please allow popups to export PDF.");
      return;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${prodName} - Botanical Datasheet</title>
        <style>
          body { font-family: system-ui, -apple-system, sans-serif; padding: 40px; color: #1e293b; line-height: 1.6; background: #fff; }
          h1 { color: #206640; border-bottom: 2px solid #def7e5; padding-bottom: 8px; margin-bottom: 8px; font-size: 24px; }
          .subtitle { color: #64748b; font-size: 12px; margin-bottom: 24px; }
          h2 { color: #247f4e; font-size: 14px; margin-top: 24px; border-bottom: 1px solid #f1f5f9; padding-bottom: 4px; text-transform: uppercase; letter-spacing: 0.5px; }
          p, li { font-size: 13px; color: #334155; }
          .tag { display: inline-block; background: #f2fbf4; border: 1px solid #def7e5; color: #206640; font-size: 11px; padding: 2px 8px; border-radius: 12px; margin-right: 4px; margin-bottom: 4px; }
          .cta { background: #f2fbf4; border-left: 4px solid #2f9e62; padding: 12px; font-weight: bold; margin-top: 16px; border-radius: 0 8px 8px 0; }
          .footer { margin-top: 40px; font-size: 10px; color: #94a3b8; border-top: 1px solid #f1f5f9; padding-top: 12px; text-align: center; }
        </style>
      </head>
      <body>
        <h1>🌿 ${prodName}</h1>
        <div class="subtitle">HerbSphere Botanical OS &bull; Official AI Marketing Datasheet</div>
        
        <h2>Product Description</h2>
        <p>${result.description.replace(/\n/g, "<br/>")}</p>
        
        <h2>Marketing Copy</h2>
        <p>${result.marketingCaption}</p>

        <h2>Social Media Caption</h2>
        <p>${result.instagramCaption}</p>
        
        <h2>Key Selling Points</h2>
        <ul>
          ${result.sellingPoints?.map((pt) => `<li>${pt}</li>`).join("")}
        </ul>
        
        <h2>Call To Action</h2>
        <div class="cta">${result.callToAction}</div>
        
        <h2>Categorization Tags</h2>
        <div>
          ${result.productTags?.map((t) => `<span class="tag">#${t}</span>`).join(" ")}
        </div>

        <div class="footer">
          Generated automatically by HerbSphere AI Engine &bull; ${new Date().toLocaleDateString()}
        </div>

        <script>
          window.onload = function() { window.print(); };
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  // 1-Click Save to Catalog
  const handleSaveToCatalogSubmit = async (e) => {
    e.preventDefault();
    if (!result) return;
    setSavingCatalog(true);
    try {
      const payload = {
        name: getValues("productName"),
        category: saveCategory || "Botanical Extract",
        price: Number(savePrice) || 450,
        stock: Number(saveStock) || 50,
        description: result.description || result.marketingCaption || "AI Generated Botanical Product",
        image: "/images/placeholder.jpg",
      };

      await api.post("/products", payload);
      toast.success(`"${payload.name}" saved to Products Directory!`);
      setIsSaveModalOpen(false);
      router.push("/products");
    } catch (err) {
      console.error("Save to catalog error:", err);
      toast.error(err.response?.data?.message || "Failed to save product to catalog.");
    } finally {
      setSavingCatalog(false);
    }
  };

  // Custom Markdown parser function (zero dependencies, styled layout renderer)
  const renderMarkdown = (text) => {
    if (!text) return "";
    const lines = text.split("\n");
    return lines.map((line, idx) => {
      let cleanLine = line.trim();
      if (!cleanLine) return <div key={idx} className="h-2" />;
      
      // Header matching
      if (cleanLine.startsWith("### ")) {
        return <h4 key={idx} className="text-xs font-bold text-slate-800 mt-3 mb-1 uppercase tracking-wide">{cleanLine.substring(4)}</h4>;
      }
      if (cleanLine.startsWith("## ")) {
        return <h3 key={idx} className="text-sm font-bold text-slate-900 mt-4 mb-1.5">{cleanLine.substring(3)}</h3>;
      }
      if (cleanLine.startsWith("# ")) {
        return <h2 key={idx} className="text-base font-extrabold text-herb-900 mt-5 mb-2">{cleanLine.substring(2)}</h2>;
      }
      
      // Bullet list matching
      let isBullet = false;
      if (cleanLine.startsWith("- ") || cleanLine.startsWith("* ")) {
        cleanLine = cleanLine.substring(2);
        isBullet = true;
      }

      // Bold text parser (**bold**)
      const parts = cleanLine.split(/\*\*([^*]+)\*\*/g);
      const formattedParts = parts.map((part, pIdx) => {
        if (pIdx % 2 === 1) {
          return <strong key={pIdx} className="font-extrabold text-slate-900">{part}</strong>;
        }
        return part;
      });

      if (isBullet) {
        return (
          <li key={idx} className="list-disc list-inside ml-2.5 my-1 text-[11px] leading-relaxed text-slate-650 font-sans">
            {formattedParts}
          </li>
        );
      }

      return (
        <p key={idx} className="my-1.5 text-[11px] leading-relaxed text-slate-650 font-sans">
          {formattedParts}
        </p>
      );
    });
  };

  // Trigger Content generation API Call
  const handleGenerate = async (formData) => {
    setLoading(true);
    setResult(null);
    setErrorDetails(null);

    // Timeout logic race
    const apiCall = api.post("/api/ai/generate-content", formData);
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error("GATEWAY_TIMEOUT")), 20000);
    });

    try {
      const response = await Promise.race([apiCall, timeoutPromise]);
      if (response.data && response.data.success) {
        setResult(response.data.data);
        toast.success("AI content generated successfully!");
      } else {
        throw new Error("EMPTY_RESPONSE");
      }
    } catch (err) {
      console.error("AI client catch:", err);
      let message = "Unable to connect to AI server. Please try again.";
      if (err.message === "GATEWAY_TIMEOUT") {
        message = "AI generation timed out. The model is taking longer than usual, please try again.";
      } else if (err.message === "EMPTY_RESPONSE") {
        message = "AI returned an empty response. Please verify input fields details.";
      } else if (err.response?.data?.message) {
        message = err.response.data.message;
      }
      setErrorDetails(message);
      toast.error("Generation failed.");
    } finally {
      setLoading(false);
    }
  };

  // Copy sections or whole output to clipboard
  const handleCopy = (text, sectionName) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedSection(sectionName);
    toast.info(`${sectionName} copied!`);
    setTimeout(() => setCopiedSection(null), 2500);
  };

  // Copy full payload compilation
  const handleCopyAll = () => {
    if (!result) return;
    const fullText = `=== PRODUCT DESCRIPTION ===
${result.description}

=== MARKETING COPY ===
${result.marketingCaption}

=== SOCIAL MEDIA CAPTION ===
${result.instagramCaption}

=== KEY SELLING POINTS ===
${result.sellingPoints?.join("\n")}

=== CALL TO ACTION ===
${result.callToAction}

=== SEO METADATA ===
Keywords: ${result.seoKeywords?.join(", ")}
Tags: ${result.productTags?.join(", ")}`;

    handleCopy(fullText, "Complete Copywriter Output");
  };

  // Reset form and results
  const handleReset = () => {
    reset({
      productName: "",
      ingredients: "",
      benefits: "",
      targetAudience: "",
      tone: "Professional",
    });
    setResult(null);
    setErrorDetails(null);
    toast.info("Generator form cleared.");
  };

  // Regenerate resubmits form values
  const handleRegenerate = () => {
    const currentValues = getValues();
    handleGenerate(currentValues);
  };

  return (
    <ProtectedRoute>
      <main className="min-h-screen bg-[#f8fbf7] flex flex-col font-mono relative">
        <Navbar />

        {/* Global Loading Glass Overlay */}
        {loading && (
          <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white/70 backdrop-blur-md">
            <div className="bg-white border border-slate-200 p-8 rounded-2xl shadow-soft text-center max-w-sm flex flex-col items-center gap-4">
              <div className="relative flex items-center justify-center mb-1">
                <div className="absolute animate-ping h-8 w-8 rounded-full bg-herb-100 opacity-75" />
                <Sparkles className="text-herb-600 animate-spin" size={24} />
              </div>
              <Loader label="GEMINI WRITING MARKETING COPY..." />
              <p className="text-[10px] text-slate-400 mt-2 font-mono leading-normal">
                Generating compliant description & social captions using gemini-2.0-flash.
              </p>
            </div>
          </div>
        )}

        <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 flex-1">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
            <div>
              <Link href="/dashboard" className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-400 hover:text-slate-600 transition mb-3">
                <ArrowLeft size={11} /> Back to Control Center
              </Link>
              <div className="flex items-center gap-2 mb-1">
                <div className="p-1 bg-amber-50 border border-amber-100 text-amber-600 rounded-lg"><Sparkles size={16} /></div>
                <h1 className="text-3xl font-extrabold text-herb-900 tracking-tight">AI Content Copywriter</h1>
              </div>
              <p className="text-xs text-slate-500 max-w-xl">
                Autogenerate compliant descriptions, Instagram tags, captions, and SEO bullet points for your aromatics catalog.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Input Form Column */}
            <div className="lg:col-span-5">
              <div className="border border-slate-200 bg-white p-5 rounded-2xl shadow-sm">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-4 border-b border-slate-100 pb-2">
                  Product Characteristics
                </span>

                <form onSubmit={handleSubmit(handleGenerate)} className="space-y-4">
                  {/* Name */}
                  <div>
                    <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase">Product Name</label>
                    <input
                      type="text"
                      {...register("productName")}
                      placeholder="e.g. Wild Forest Honey Tea"
                      className={`w-full h-9 border rounded-lg bg-white px-3 text-xs outline-none focus:ring-2 focus:ring-herb-100 transition ${
                        errors.productName ? "border-red-400 focus:border-red-400" : "border-slate-300 focus:border-herb-500"
                      }`}
                    />
                    {errors.productName && <p className="text-[9px] text-red-500 font-bold mt-1">{errors.productName.message}</p>}
                  </div>

                  {/* Ingredients */}
                  <div>
                    <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase">Ingredients</label>
                    <textarea
                      rows={2}
                      {...register("ingredients")}
                      placeholder="e.g. Raw Forest Honey, Ginger Root, Lemon Verbena"
                      className={`w-full border rounded-lg bg-white p-3 text-xs outline-none focus:ring-2 focus:ring-herb-100 transition min-h-[60px] ${
                        errors.ingredients ? "border-red-400 focus:border-red-400" : "border-slate-300 focus:border-herb-500"
                      }`}
                    />
                    {errors.ingredients && <p className="text-[9px] text-red-500 font-bold mt-1">{errors.ingredients.message}</p>}
                  </div>

                  {/* Benefits */}
                  <div>
                    <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase">Benefits</label>
                    <textarea
                      rows={2}
                      {...register("benefits")}
                      placeholder="e.g. Natural throat soothing, immune support, energy booster"
                      className={`w-full border rounded-lg bg-white p-3 text-xs outline-none focus:ring-2 focus:ring-herb-100 transition min-h-[60px] ${
                        errors.benefits ? "border-red-400 focus:border-red-400" : "border-slate-300 focus:border-herb-500"
                      }`}
                    />
                    {errors.benefits && <p className="text-[9px] text-red-500 font-bold mt-1">{errors.benefits.message}</p>}
                  </div>

                  {/* Target Audience */}
                  <div>
                    <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase">Target Audience</label>
                    <input
                      type="text"
                      {...register("targetAudience")}
                      placeholder="e.g. Health-conscious professionals, wellness enthusiasts"
                      className={`w-full h-9 border rounded-lg bg-white px-3 text-xs outline-none focus:ring-2 focus:ring-herb-100 transition ${
                        errors.targetAudience ? "border-red-400 focus:border-red-400" : "border-slate-300 focus:border-herb-500"
                      }`}
                    />
                    {errors.targetAudience && <p className="text-[9px] text-red-500 font-bold mt-1">{errors.targetAudience.message}</p>}
                  </div>

                  {/* Tone */}
                  <div>
                    <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase">Brand Tone</label>
                    <select
                      {...register("tone")}
                      className="w-full h-9 border border-slate-300 rounded-lg bg-white px-3 text-xs outline-none focus:border-herb-500"
                    >
                      <option value="Professional & Sincere">Professional & Sincere</option>
                      <option value="Playful & Social">Playful & Social</option>
                      <option value="Informative & Clinical">Informative & Clinical</option>
                      <option value="Warm & Friendly">Warm & Friendly</option>
                      <option value="Bold & Energetic">Bold & Energetic</option>
                      <option value="Minimalist & Scientific">Minimalist & Scientific</option>
                    </select>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="flex-1 rounded-full border border-slate-300 bg-white text-slate-600 px-3 py-2.5 text-xs font-bold transition hover:bg-slate-50 flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <RotateCcw size={12} /> Reset
                    </button>

                    <button
                      type="submit"
                      disabled={loading || !isValid}
                      className="flex-2 rounded-full bg-herb-600 text-white px-4 py-2.5 text-xs font-bold transition hover:bg-herb-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      {loading ? (
                        <>
                          <RefreshCw className="animate-spin" size={13} />
                          [ Generating... ]
                        </>
                      ) : (
                        <>
                          <Sparkles size={13} /> Generate Content
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Output Column */}
            <div className="lg:col-span-7">
              {/* Errors Block */}
              {errorDetails && (
                <div className="border border-red-200 bg-red-50/50 rounded-2xl p-5 mb-6 flex gap-3 text-xs font-mono text-red-700">
                  <AlertCircle size={18} className="shrink-0 mt-0.5" />
                  <div>
                    <strong className="block mb-1 font-bold">Copywriting Engine Error</strong>
                    <p className="leading-relaxed text-[11px]">{errorDetails}</p>
                    <button
                      onClick={handleRegenerate}
                      className="mt-3 inline-flex items-center gap-1 rounded bg-red-100 px-3 py-1 text-[10px] font-bold text-red-800 hover:bg-red-200 transition cursor-pointer"
                    >
                      <RefreshCw size={10} /> Retry Request
                    </button>
                  </div>
                </div>
              )}

              {result ? (
                <div className="space-y-6">
                  {/* Global Actions bar */}
                  <div className="flex flex-wrap justify-between items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 shadow-sm select-none">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
                      <MessageSquare size={13} className="text-herb-600" />
                      AI Copy Actions
                    </span>

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => setIsSaveModalOpen(true)}
                        className="rounded-full bg-emerald-600 text-white px-3.5 py-1.5 text-[10px] font-bold transition hover:bg-emerald-700 flex items-center gap-1 shadow-sm cursor-pointer"
                      >
                        <PlusCircle size={11} /> Save to Catalog
                      </button>

                      <button
                        onClick={handleExportPDF}
                        className="rounded-full border border-slate-300 bg-white text-slate-700 px-3 py-1.5 text-[10px] font-bold transition hover:bg-slate-50 flex items-center gap-1 cursor-pointer"
                        title="Export printable PDF Datasheet"
                      >
                        <FileText size={11} className="text-red-500" /> PDF
                      </button>

                      <button
                        onClick={handleExportMarkdown}
                        className="rounded-full border border-slate-300 bg-white text-slate-700 px-3 py-1.5 text-[10px] font-bold transition hover:bg-slate-50 flex items-center gap-1 cursor-pointer"
                        title="Download Markdown file"
                      >
                        <Download size={11} className="text-herb-600" /> .MD
                      </button>

                      <button
                        onClick={handleCopyAll}
                        className="rounded-full bg-herb-600 text-white px-3.5 py-1.5 text-[10px] font-bold transition hover:bg-herb-700 flex items-center gap-1 shadow-sm cursor-pointer"
                      >
                        {copiedSection === "Complete Copywriter Output" ? <Check size={11} /> : <Clipboard size={11} />}
                        Copy All
                      </button>
                    </div>
                  </div>

                  {/* 1. Description */}
                  <div className="border border-slate-200 bg-white p-5 rounded-2xl shadow-sm relative group">
                    <div className="flex justify-between items-center border-b border-slate-100 pb-2.5 mb-3">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Product Description</span>
                      <button
                        onClick={() => handleCopy(result.description, "Product Description")}
                        className="text-[9px] border border-slate-250 bg-white rounded px-2 py-0.5 hover:bg-slate-50 text-slate-500 font-bold transition flex items-center gap-1 cursor-pointer"
                      >
                        {copiedSection === "Product Description" ? <Check size={10} className="text-emerald-500" /> : <Clipboard size={10} />}
                        Copy
                      </button>
                    </div>
                    <div className="bg-slate-50/50 border border-slate-100 rounded-xl p-3.5">
                      {renderMarkdown(result.description)}
                    </div>
                  </div>

                  {/* captions grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Marketing */}
                    <div className="border border-slate-200 bg-white p-5 rounded-2xl shadow-sm flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-center border-b border-slate-100 pb-2.5 mb-3">
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Marketing Copy</span>
                          <button
                            onClick={() => handleCopy(result.marketingCaption, "Marketing Copy")}
                            className="text-[9px] border border-slate-250 bg-white rounded px-2 py-0.5 hover:bg-slate-50 text-slate-500 font-bold transition flex items-center gap-1 cursor-pointer"
                          >
                            {copiedSection === "Marketing Copy" ? <Check size={10} className="text-emerald-500" /> : <Clipboard size={10} />}
                            Copy
                          </button>
                        </div>
                        <div className="bg-slate-50/50 border border-slate-100 rounded-xl p-3 text-[11px] leading-relaxed text-slate-650 min-h-[90px] font-sans">
                          {result.marketingCaption}
                        </div>
                      </div>
                    </div>

                    {/* Instagram */}
                    <div className="border border-slate-200 bg-white p-5 rounded-2xl shadow-sm flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-center border-b border-slate-100 pb-2.5 mb-3">
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Instagram Captions</span>
                          <button
                            onClick={() => handleCopy(result.instagramCaption, "Instagram Caption")}
                            className="text-[9px] border border-slate-250 bg-white rounded px-2 py-0.5 hover:bg-slate-50 text-slate-500 font-bold transition flex items-center gap-1 cursor-pointer"
                          >
                            {copiedSection === "Instagram Caption" ? <Check size={10} className="text-emerald-500" /> : <Clipboard size={10} />}
                            Copy
                          </button>
                        </div>
                        <div className="bg-slate-50/50 border border-slate-100 rounded-xl p-3 text-[11px] leading-relaxed text-slate-650 min-h-[90px] font-sans">
                          {result.instagramCaption}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Selling points */}
                  <div className="border border-slate-200 bg-white p-5 rounded-2xl shadow-sm relative">
                    <div className="flex justify-between items-center border-b border-slate-100 pb-2.5 mb-3">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Selling Points</span>
                      <button
                        onClick={() => handleCopy(result.sellingPoints?.join("\n"), "Selling Points")}
                        className="text-[9px] border border-slate-250 bg-white rounded px-2 py-0.5 hover:bg-slate-50 text-slate-500 font-bold transition flex items-center gap-1 cursor-pointer"
                      >
                        {copiedSection === "Selling Points" ? <Check size={10} className="text-emerald-500" /> : <Clipboard size={10} />}
                        Copy
                      </button>
                    </div>
                    <ul className="list-disc list-inside bg-slate-50/50 border border-slate-100 rounded-xl p-3.5 space-y-1 text-[11px] text-slate-650 font-sans">
                      {result.sellingPoints?.map((point, index) => (
                        <li key={index} className="leading-relaxed">{point}</li>
                      ))}
                    </ul>
                  </div>

                  {/* CTA */}
                  <div className="border border-slate-200 bg-white p-5 rounded-2xl shadow-sm">
                    <div className="flex justify-between items-center border-b border-slate-100 pb-2.5 mb-3">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Call to Action (CTA)</span>
                      <button
                        onClick={() => handleCopy(result.callToAction, "Call to Action")}
                        className="text-[9px] border border-slate-250 bg-white rounded px-2 py-0.5 hover:bg-slate-50 text-slate-500 font-bold transition flex items-center gap-1 cursor-pointer"
                      >
                        {copiedSection === "Call to Action" ? <Check size={10} className="text-emerald-500" /> : <Clipboard size={10} />}
                        Copy
                      </button>
                    </div>
                    <div className="bg-herb-50/30 border border-herb-100 text-herb-900 rounded-xl p-3.5 font-bold text-[11px] leading-relaxed">
                      {result.callToAction}
                    </div>
                  </div>

                  {/* Metadata */}
                  <div className="border border-slate-200 bg-white p-5 rounded-2xl shadow-sm space-y-4">
                    <div>
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block mb-2">SEO Keywords</span>
                      <div className="flex flex-wrap gap-1.5 p-3 bg-slate-50/50 border border-slate-100 rounded-xl">
                        {result.seoKeywords?.map((keyword, index) => (
                          <span key={index} className="text-[9px] font-bold border border-slate-200 rounded-full px-2.5 py-0.5 bg-white text-slate-600">
                            {keyword}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block mb-2">Categorization Tags</span>
                      <div className="flex flex-wrap gap-1.5 p-3 bg-slate-50/50 border border-slate-100 rounded-xl">
                        {result.productTags?.map((tag, index) => (
                          <span key={index} className="text-[9px] font-bold border border-herb-200 rounded-full px-2.5 py-0.5 bg-herb-50 text-herb-700">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500 rounded-2xl shadow-sm flex flex-col items-center justify-center min-h-[350px]">
                  <div className="w-12 h-12 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center mb-4">
                    <Sparkles className="text-slate-400" size={20} />
                  </div>
                  <h3 className="text-sm font-bold text-slate-700 mb-1">AI Marketing Suite Ready</h3>
                  <p className="text-[11px] text-slate-400 max-w-sm leading-relaxed mb-6 font-sans">
                    Define product specs, ingredients, target demographics, and select tone values on the left side form.
                  </p>
                  <button
                    onClick={handleSubmit(handleGenerate)}
                    disabled={!isValid}
                    className="rounded-full bg-herb-600 text-white px-5 py-2 text-xs font-bold transition hover:bg-herb-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-sm"
                  >
                    [ Write Copy with Gemini ]
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 1-Click Save to Catalog Modal */}
        {isSaveModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity"
              onClick={() => setIsSaveModalOpen(false)}
            />
            <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-soft transition-all font-mono">
              <button
                type="button"
                onClick={() => setIsSaveModalOpen(false)}
                className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 transition cursor-pointer"
              >
                <X size={18} />
              </button>

              <div className="flex items-center gap-2 mb-4">
                <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg border border-emerald-100">
                  <PlusCircle size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800">Save AI Product to Catalog</h3>
                  <p className="text-[10px] text-slate-400">Direct insert into your Products Directory</p>
                </div>
              </div>

              <form onSubmit={handleSaveToCatalogSubmit} className="space-y-4">
                <div>
                  <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase">Product Title</label>
                  <input
                    type="text"
                    value={getValues("productName")}
                    readOnly
                    className="w-full h-9 border border-slate-200 rounded-lg bg-slate-50 px-3 text-xs text-slate-600 outline-none font-bold"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase">Category</label>
                  <input
                    type="text"
                    value={saveCategory}
                    onChange={(e) => setSaveCategory(e.target.value)}
                    required
                    placeholder="e.g. Essential Oil, Herbal Tea, Raw Material"
                    className="w-full h-9 border border-slate-300 rounded-lg bg-white px-3 text-xs outline-none focus:border-herb-500 focus:ring-2 focus:ring-herb-100"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase">Price (Rs.)</label>
                    <input
                      type="number"
                      value={savePrice}
                      onChange={(e) => setSavePrice(e.target.value)}
                      required
                      min="1"
                      className="w-full h-9 border border-slate-300 rounded-lg bg-white px-3 text-xs outline-none focus:border-herb-500 focus:ring-2 focus:ring-herb-100"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 font-bold block mb-1 uppercase">Initial Stock</label>
                    <input
                      type="number"
                      value={saveStock}
                      onChange={(e) => setSaveStock(e.target.value)}
                      required
                      min="0"
                      className="w-full h-9 border border-slate-300 rounded-lg bg-white px-3 text-xs outline-none focus:border-herb-500 focus:ring-2 focus:ring-herb-100"
                    />
                  </div>
                </div>

                <div className="mt-6 flex justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsSaveModalOpen(false)}
                    className="rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingCatalog}
                    className="rounded-full bg-emerald-600 text-white px-5 py-2 text-xs font-bold transition hover:bg-emerald-700 disabled:opacity-50 flex items-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    {savingCatalog ? <RefreshCw className="animate-spin" size={13} /> : <PlusCircle size={13} />}
                    {savingCatalog ? "Saving..." : "Save Product"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <Footer />
      </main>
    </ProtectedRoute>
  );
}

export default function AIContentPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#f8fbf7] flex items-center justify-center font-mono">
        <Loader label="LOADING AI SUITE..." />
      </div>
    }>
      <AIContentForm />
    </Suspense>
  );
}
