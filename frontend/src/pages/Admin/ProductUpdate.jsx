import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  useCreateProductMutation,
  useUpdateProductMutation,
  useUploadProductImageMutation,
  useGetProductByIdQuery,
} from "../../redux/api/productApiSlice";
import { useFetchCategoriesQuery } from "../../redux/api/categoryApiSlice";
import { toast } from "react-toastify";
import AdminMenu from "./AdminMenu";
import { FaUpload, FaSave, FaPlus } from "react-icons/fa";

/* ── Reusable field ── */
const Field = ({ label, children }) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-xs font-black uppercase tracking-widest text-zinc-400 dark:text-slate-500">{label}</label>
    {children}
  </div>
);

const inputCls = `w-full px-4 py-3 rounded-xl text-sm border
  bg-white dark:bg-[#111114]
  border-zinc-200 dark:border-white/10
  text-zinc-900 dark:text-white
  focus:outline-none focus:border-pink-500 dark:focus:border-pink-500
  focus:ring-2 focus:ring-pink-500/20
  transition-all placeholder-zinc-400 dark:placeholder-slate-600`;

const ProductUpdate = () => {
  const { id: productId } = useParams(); // present when editing
  const isEditMode = Boolean(productId);
  const navigate = useNavigate();

  const [image,       setImage]       = useState(null);
  const [imageUrl,    setImageUrl]    = useState("");
  const [name,        setName]        = useState("");
  const [description, setDescription] = useState("");
  const [price,       setPrice]       = useState("");
  const [category,    setCategory]    = useState("");
  const [quantity,    setQuantity]    = useState("");
  const [brand,       setBrand]       = useState("");
  const [stock,       setStock]       = useState(0);

  // Fetch existing product when editing
  const { data: product } = useGetProductByIdQuery(productId, { skip: !isEditMode });
  const { data: categories } = useFetchCategoriesQuery();

  const [uploadProductImage, { isLoading: uploading }] = useUploadProductImageMutation();
  const [createProduct,      { isLoading: creating  }] = useCreateProductMutation();
  const [updateProduct,      { isLoading: updating  }] = useUpdateProductMutation();

  // Populate fields when editing
  useEffect(() => {
    if (product && isEditMode) {
      setName(product.name || "");
      setDescription(product.description || "");
      setPrice(product.price || "");
      setCategory(product.category?._id || product.category || "");
      setQuantity(product.quantity || "");
      setBrand(product.brand || "");
      setStock(product.countInStock || 0);
      setImageUrl(product.image || "");
    }
  }, [product, isEditMode]);

  const uploadFileHandler = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast.error("Please select an image file"); return; }
    setImage(file);
    const formData = new FormData();
    formData.append("image", file);
    try {
      const res = await uploadProductImage(formData).unwrap();
      toast.success("Image uploaded ✓");
      setImageUrl(res.image);
    } catch (err) {
      toast.error(err?.data?.message || "Image upload failed");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!imageUrl) { toast.error("Please upload a product image"); return; }
    const productData = { name, description, price, category, quantity, brand, countInStock: stock, image: imageUrl };
    try {
      if (isEditMode) {
        const formData = new FormData();
        Object.entries(productData).forEach(([k, v]) => formData.append(k, v));
        await updateProduct({ productId, formData }).unwrap();
        toast.success("Product updated ✓");
        navigate("/admin/allproductslist");
      } else {
        const res = await createProduct(productData).unwrap();
        toast.success(`${res.name} created ✓`);
        navigate("/admin/allproductslist");
      }
    } catch (err) {
      toast.error(err?.data?.message || "Operation failed");
    }
  };

  const busy = uploading || creating || updating;

  return (
    <div className="container xl:mx-[9rem] sm:mx-0 bg-[#fafafa] dark:bg-[#0A0A0B] min-h-screen rounded-[2rem] transition-colors">
      <div className="flex flex-col md:flex-row">
        <AdminMenu />

        <div className="flex-1 p-6 md:p-10">
          {/* Header */}
          <div className="mb-8">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-pink-500 mb-1">
              Admin › Products
            </p>
            <h1 className="text-3xl font-black text-zinc-900 dark:text-white">
              {isEditMode ? "Edit Product" : "Create Product"}
            </h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
            {/* Image Upload */}
            <Field label="Product Image">
              <label className={`relative flex flex-col items-center justify-center w-full h-52 rounded-2xl border-2 border-dashed cursor-pointer transition-all group
                ${imageUrl ? "border-pink-400 dark:border-pink-500/60" : "border-zinc-200 dark:border-white/10 hover:border-pink-400 dark:hover:border-pink-500/40"}`}>
                {imageUrl ? (
                  <img src={imageUrl} alt="Preview" className="h-48 w-full object-contain rounded-xl p-2" />
                ) : (
                  <div className="flex flex-col items-center gap-3 text-zinc-400 dark:text-slate-500 group-hover:text-pink-500 transition-colors">
                    <FaUpload size={28} />
                    <span className="text-sm font-bold">{uploading ? "Uploading…" : "Click to upload image"}</span>
                    <span className="text-xs">PNG, JPG, WEBP</span>
                  </div>
                )}
                <input type="file" accept="image/*" onChange={uploadFileHandler} className="hidden" />
              </label>
              {imageUrl && (
                <label className="text-xs text-pink-500 font-bold cursor-pointer hover:underline flex items-center gap-1">
                  <FaUpload size={10} /> Change image
                  <input type="file" accept="image/*" onChange={uploadFileHandler} className="hidden" />
                </label>
              )}
            </Field>

            {/* Name + Price */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Field label="Product Name">
                <input type="text" className={inputCls} placeholder="e.g. Nike Air Max" value={name} onChange={e => setName(e.target.value)} required />
              </Field>
              <Field label="Price (₹)">
                <input type="number" min="0" step="0.01" className={inputCls} placeholder="e.g. 4999" value={price} onChange={e => setPrice(e.target.value)} required />
              </Field>
            </div>

            {/* Brand + Category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Field label="Brand">
                <input type="text" className={inputCls} placeholder="e.g. Nike" value={brand} onChange={e => setBrand(e.target.value)} required />
              </Field>
              <Field label="Category">
                <select className={inputCls} value={category} onChange={e => setCategory(e.target.value)} required>
                  <option value="">Select category…</option>
                  {categories?.map(c => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
              </Field>
            </div>

            {/* Quantity + Stock */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Field label="Quantity (sold units)">
                <input type="number" min="0" className={inputCls} placeholder="0" value={quantity} onChange={e => setQuantity(e.target.value)} required />
              </Field>
              <Field label="Count in Stock">
                <input type="number" min="0" className={inputCls} placeholder="0" value={stock} onChange={e => setStock(e.target.value)} required />
              </Field>
            </div>

            {/* Description */}
            <Field label="Description">
              <textarea
                rows={5}
                className={`${inputCls} resize-none`}
                placeholder="Write a detailed product description…"
                value={description}
                onChange={e => setDescription(e.target.value)}
                required
              />
            </Field>

            {/* Submit */}
            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={busy}
                className="flex items-center gap-2 px-8 py-3.5 rounded-2xl text-sm font-black text-white
                  bg-pink-500 hover:bg-pink-600
                  shadow-xl shadow-pink-500/30
                  transition-all hover:scale-[1.02] active:scale-[0.98]
                  disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isEditMode ? <FaSave size={14} /> : <FaPlus size={14} />}
                {busy ? "Saving…" : isEditMode ? "Save Changes" : "Create Product"}
              </button>
              <button
                type="button"
                onClick={() => navigate("/admin/allproductslist")}
                className="px-6 py-3.5 rounded-2xl text-sm font-bold
                  bg-zinc-100 dark:bg-white/8
                  text-zinc-600 dark:text-slate-400
                  hover:bg-zinc-200 dark:hover:bg-white/15
                  transition-all"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProductUpdate;
