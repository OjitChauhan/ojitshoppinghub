import { Link } from "react-router-dom";
import moment from "moment";
import { useAllProductsQuery, useDeleteProductMutation } from "../../redux/api/productApiSlice";
import AdminMenu from "./AdminMenu";
import Loader from "../../components/Loader";
import { toast } from "react-toastify";
import { FaEdit, FaTrash, FaPlus } from "react-icons/fa";

const AllProducts = () => {
  const { data: products, isLoading, isError, refetch } = useAllProductsQuery();
  const [deleteProduct, { isLoading: deleting }] = useDeleteProductMutation();

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await deleteProduct(id).unwrap();
      toast.success(`${name} deleted`);
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || "Delete failed");
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#0A0A0B] transition-colors rounded-[2rem]">
      <div className="flex flex-col md:flex-row">
        <AdminMenu />

        <div className="flex-1 p-6 md:p-10">
          {/* Header */}
          <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-pink-500 mb-1">
                Admin › Products
              </p>
              <h1 className="text-3xl font-black text-zinc-900 dark:text-white flex items-center gap-3">
                All Products
                {products && (
                  <span className="text-base font-bold px-3 py-1 bg-pink-500 text-white rounded-full">
                    {products.length}
                  </span>
                )}
              </h1>
            </div>
            <Link
              to="/admin/productlist"
              className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-pink-500 hover:bg-pink-600 text-white font-black text-sm transition-all shadow-xl shadow-pink-500/30 hover:scale-105 active:scale-95"
            >
              <FaPlus size={12} /> Add Product
            </Link>
          </div>

          {isLoading ? (
            <Loader />
          ) : isError ? (
            <div className="text-center py-16 text-pink-500 font-semibold">Error loading products.</div>
          ) : (
            <div className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-white/8 bg-white dark:bg-[#111114] shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-zinc-100 dark:border-white/6">
                      {["Image", "Name", "Price", "Category", "Brand", "Stock", "Added", "Actions"].map(h => (
                        <th key={h} className="text-left px-4 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-400 dark:text-slate-600 whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-50 dark:divide-white/4">
                    {products.map(product => (
                      <tr key={product._id} className="hover:bg-pink-50/50 dark:hover:bg-pink-500/5 transition-colors">
                        <td className="px-4 py-3">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-12 h-12 rounded-xl object-cover border border-zinc-100 dark:border-white/8"
                          />
                        </td>
                        <td className="px-4 py-3 font-semibold text-zinc-900 dark:text-white max-w-[180px] truncate">
                          {product.name}
                        </td>
                        <td className="px-4 py-3 font-black text-pink-500 whitespace-nowrap">
                          ₹{Number(product.price).toLocaleString("en-IN")}
                        </td>
                        <td className="px-4 py-3 text-zinc-500 dark:text-slate-400 whitespace-nowrap">
                          {product.category?.name || "—"}
                        </td>
                        <td className="px-4 py-3 text-zinc-500 dark:text-slate-400">
                          {product.brand}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                            product.countInStock > 0
                              ? "bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                              : "bg-red-100 dark:bg-red-500/15 text-red-600 dark:text-red-400"
                          }`}>
                            {product.countInStock > 0 ? `${product.countInStock} left` : "Out"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-zinc-400 dark:text-slate-500 text-xs whitespace-nowrap">
                          {moment(product.createdAt).format("DD MMM YYYY")}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Link to={`/admin/product/update/${product._id}`}>
                              <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-pink-500 hover:bg-pink-600 transition-all active:scale-95">
                                <FaEdit size={10} /> Edit
                              </button>
                            </Link>
                            <button
                              onClick={() => handleDelete(product._id, product.name)}
                              disabled={deleting}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-red-500 hover:bg-red-600 transition-all active:scale-95 disabled:opacity-50"
                            >
                              <FaTrash size={10} /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {products?.length === 0 && (
                  <div className="py-20 text-center">
                    <p className="text-4xl mb-3">📦</p>
                    <p className="text-sm text-zinc-400 dark:text-slate-500">No products yet.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AllProducts;
