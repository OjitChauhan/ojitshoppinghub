import { useState } from "react";
import Message from "../../components/Message";
import Loader from "../../components/Loader";
import { Link } from "react-router-dom";
import {
  useGetOrdersQuery,
  useDeliverOrderMutation,
  useMarkAsPaidMutation,
} from "../../redux/api/orderApiSlice";
import { toast } from "react-toastify";
import AdminMenu from "./AdminMenu";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaEye, FaTruck, FaCheckCircle, FaTimesCircle,
  FaMoneyBillWave, FaTimes, FaShoppingBag, FaUser,
  FaMapMarkerAlt, FaBoxOpen
} from "react-icons/fa";

/* ── Status Badge ── */
const Badge = ({ ok, okLabel, failLabel }) => (
  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wide ${
    ok
      ? "bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
      : "bg-rose-100 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400"
  }`}>
    {ok ? <FaCheckCircle size={8} /> : <FaTimesCircle size={8} />}
    {ok ? okLabel : failLabel}
  </span>
);

/* ── Side Drawer ── */
const OrderDrawer = ({ order, onClose, onDeliver, onPay, delivering, paying }) => {
  if (!order) return null;
  return (
    <AnimatePresence>
      <motion.div
        key="backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[1000]"
        onClick={onClose}
      />
      <motion.aside
        key="drawer"
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 30, stiffness: 300 }}
        className="fixed top-0 right-0 h-full w-full sm:w-[420px] z-[1001] bg-white dark:bg-[#111114] border-l border-zinc-200 dark:border-white/8 shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-zinc-100 dark:border-white/8">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-pink-500">Order Details</p>
            <p className="font-mono text-xs text-zinc-400 dark:text-slate-500 truncate max-w-[280px]">{order._id}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-white/8 text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-all">
            <FaTimes size={16} />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">

          {/* Status cards */}
          <div className="grid grid-cols-2 gap-3">
            <div className={`rounded-2xl p-4 border ${order.isPaid ? "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20" : "bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/20"}`}>
              <p className="text-[9px] font-black uppercase tracking-widest text-zinc-400 dark:text-slate-500 mb-1">Payment</p>
              <p className={`font-black text-sm ${order.isPaid ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                {order.isPaid ? "✓ Paid" : "✗ Unpaid"}
              </p>
              {order.isPaid && order.paidAt && (
                <p className="text-[10px] text-zinc-400 mt-0.5">{new Date(order.paidAt).toLocaleDateString()}</p>
              )}
            </div>
            <div className={`rounded-2xl p-4 border ${order.isDelivered ? "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20" : "bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20"}`}>
              <p className="text-[9px] font-black uppercase tracking-widest text-zinc-400 dark:text-slate-500 mb-1">Delivery</p>
              <p className={`font-black text-sm ${order.isDelivered ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}`}>
                {order.isDelivered ? "✓ Delivered" : "⏳ Pending"}
              </p>
              {order.isDelivered && order.deliveredAt && (
                <p className="text-[10px] text-zinc-400 mt-0.5">{new Date(order.deliveredAt).toLocaleDateString()}</p>
              )}
            </div>
          </div>

          {/* Admin Actions */}
          <div className="space-y-3">
            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 dark:text-slate-500">Admin Actions</p>

            {/* Mark Paid */}
            {!order.isPaid && (
              <button
                onClick={() => onPay(order._id)}
                disabled={paying}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-sm transition-all shadow-lg shadow-emerald-500/25 active:scale-95 disabled:opacity-50"
              >
                <FaMoneyBillWave size={14} />
                {paying ? "Processing…" : "✓ Mark as Paid"}
              </button>
            )}
            {order.isPaid && (
              <div className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-zinc-100 dark:bg-white/5 text-zinc-400 dark:text-slate-500 font-black text-sm cursor-not-allowed">
                <FaCheckCircle size={14} className="text-emerald-500" /> Payment Confirmed
              </div>
            )}

            {/* Mark Delivered */}
            {!order.isDelivered && (
              <button
                onClick={() => onDeliver(order._id)}
                disabled={delivering}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-blue-500 hover:bg-blue-600 text-white font-black text-sm transition-all shadow-lg shadow-blue-500/25 active:scale-95 disabled:opacity-50"
              >
                <FaTruck size={14} />
                {delivering ? "Updating…" : "🚚 Mark as Delivered"}
              </button>
            )}
            {order.isDelivered && (
              <div className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-zinc-100 dark:bg-white/5 text-zinc-400 dark:text-slate-500 font-black text-sm cursor-not-allowed">
                <FaTruck size={14} className="text-blue-500" /> Delivery Confirmed
              </div>
            )}
          </div>

          {/* Customer */}
          <div className="rounded-2xl border border-zinc-100 dark:border-white/8 p-4 space-y-2">
            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 dark:text-slate-500 flex items-center gap-1.5 mb-3">
              <FaUser size={9} /> Customer
            </p>
            <p className="font-bold text-zinc-900 dark:text-white text-sm">{order.user?.username || "N/A"}</p>
            <p className="text-zinc-400 dark:text-slate-500 text-xs">{order.user?.email || "N/A"}</p>
          </div>

          {/* Shipping Address */}
          {order.shippingAddress && (
            <div className="rounded-2xl border border-zinc-100 dark:border-white/8 p-4">
              <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 dark:text-slate-500 flex items-center gap-1.5 mb-3">
                <FaMapMarkerAlt size={9} /> Shipping Address
              </p>
              <p className="text-sm text-zinc-700 dark:text-slate-300 leading-relaxed">
                {order.shippingAddress.address}, {order.shippingAddress.city},<br />
                {order.shippingAddress.postalCode}, {order.shippingAddress.country}
              </p>
            </div>
          )}

          {/* Order Items */}
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 dark:text-slate-500 flex items-center gap-1.5 mb-3">
              <FaBoxOpen size={9} /> Items ({order.orderItems?.length})
            </p>
            <div className="space-y-2">
              {order.orderItems?.map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-zinc-50 dark:bg-white/4 border border-zinc-100 dark:border-white/6">
                  <img src={item.image} alt={item.name} className="w-12 h-12 rounded-lg object-cover border border-zinc-200 dark:border-white/10" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-zinc-900 dark:text-white text-sm truncate">{item.name}</p>
                    <p className="text-xs text-zinc-400 dark:text-slate-500">Qty: {item.qty} × ₹{Number(item.price).toLocaleString("en-IN")}</p>
                  </div>
                  <p className="font-black text-pink-500 text-sm whitespace-nowrap">
                    ₹{(item.qty * item.price).toLocaleString("en-IN")}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Totals */}
          <div className="rounded-2xl border border-zinc-100 dark:border-white/8 p-4 space-y-2">
            <div className="flex justify-between text-sm text-zinc-500 dark:text-slate-400">
              <span>Items</span><span>₹{Number(order.itemsPrice || 0).toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between text-sm text-zinc-500 dark:text-slate-400">
              <span>Shipping</span><span>₹{Number(order.shippingPrice || 0).toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between text-sm text-zinc-500 dark:text-slate-400">
              <span>Tax</span><span>₹{Number(order.taxPrice || 0).toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between text-sm font-black text-zinc-900 dark:text-white border-t border-zinc-100 dark:border-white/8 pt-2 mt-1">
              <span>Total</span><span className="text-pink-500">₹{Number(order.totalPrice).toLocaleString("en-IN")}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-zinc-100 dark:border-white/8">
          <Link
            to={`/order/${order._id}`}
            onClick={onClose}
            className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl bg-pink-500 hover:bg-pink-600 text-white font-black text-sm transition-all"
          >
            <FaShoppingBag size={13} /> View Full Order Page
          </Link>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
};

/* ── Main Component ── */
const OrderList = () => {
  const { data: orders, isLoading, error, refetch } = useGetOrdersQuery();
  const [deliverOrder, { isLoading: delivering }] = useDeliverOrderMutation();
  const [markAsPaid,   { isLoading: paying     }] = useMarkAsPaidMutation();
  const [selected, setSelected] = useState(null);

  const handleDeliver = async (orderId) => {
    try {
      await deliverOrder(orderId).unwrap();
      toast.success("Marked as delivered ✓");
      refetch();
      setSelected(prev => prev?._id === orderId ? { ...prev, isDelivered: true, deliveredAt: new Date() } : prev);
    } catch (err) {
      toast.error(err?.data?.message || "Failed to update delivery");
    }
  };

  const handlePay = async (orderId) => {
    try {
      await markAsPaid(orderId).unwrap();
      toast.success("Marked as paid ✓");
      refetch();
      setSelected(prev => prev?._id === orderId ? { ...prev, isPaid: true, paidAt: new Date() } : prev);
    } catch (err) {
      toast.error(err?.data?.message || "Failed to update payment");
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#0A0A0B] transition-colors rounded-[2rem]">
      <div className="flex flex-col md:flex-row">
        <AdminMenu />

        <div className="flex-1 p-6 md:p-10">
          {/* Header */}
          <div className="mb-8">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-pink-500 mb-1">Admin › Orders</p>
            <h1 className="text-3xl font-black text-zinc-900 dark:text-white flex items-center gap-3">
              All Orders
              {orders && (
                <span className="text-base font-bold px-3 py-1 bg-pink-500 text-white rounded-full">{orders.length}</span>
              )}
            </h1>
            <p className="text-xs text-zinc-400 dark:text-slate-500 mt-1">Click any row to open order details & actions.</p>
          </div>

          {isLoading ? <Loader /> : error ? (
            <Message variant="danger">{error?.data?.message || error.error}</Message>
          ) : (
            <div className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-white/8 bg-white dark:bg-[#111114] shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-zinc-100 dark:border-white/6">
                      {["Item", "Order ID", "Customer", "Date", "Total", "Payment", "Delivery", "Actions"].map(h => (
                        <th key={h} className="text-left px-4 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-400 dark:text-slate-600 whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-50 dark:divide-white/4">
                    {orders.map((order) => (
                      <tr
                        key={order._id}
                        className="hover:bg-pink-50/60 dark:hover:bg-pink-500/6 transition-colors cursor-pointer"
                        onClick={() => setSelected(order)}
                      >
                        <td className="px-4 py-3">
                          <img src={order.orderItems[0]?.image} alt="" className="w-11 h-11 rounded-xl object-cover border border-zinc-100 dark:border-white/8" />
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-mono text-xs text-zinc-400 dark:text-slate-500 max-w-[100px] truncate block">{order._id}</span>
                        </td>
                        <td className="px-4 py-3 font-semibold text-zinc-800 dark:text-slate-200 whitespace-nowrap">
                          {order.user?.username ?? "N/A"}
                        </td>
                        <td className="px-4 py-3 text-zinc-400 dark:text-slate-500 whitespace-nowrap text-xs">
                          {order.createdAt?.substring(0, 10)}
                        </td>
                        <td className="px-4 py-3 font-black text-zinc-900 dark:text-white whitespace-nowrap">
                          ₹{Number(order.totalPrice).toLocaleString("en-IN")}
                        </td>
                        <td className="px-4 py-3">
                          <Badge ok={order.isPaid} okLabel="Paid" failLabel="Unpaid" />
                        </td>
                        <td className="px-4 py-3">
                          <Badge ok={order.isDelivered} okLabel="Delivered" failLabel="Pending" />
                        </td>

                        {/* Inline action buttons */}
                        <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <button
                              onClick={() => setSelected(order)}
                              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10px] font-black text-white bg-zinc-700 hover:bg-zinc-600 transition-all active:scale-95"
                            >
                              <FaEye size={9} /> View
                            </button>
                            {!order.isPaid && (
                              <button
                                onClick={() => handlePay(order._id)}
                                disabled={paying}
                                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10px] font-black text-white bg-emerald-500 hover:bg-emerald-600 transition-all active:scale-95 disabled:opacity-50 whitespace-nowrap"
                              >
                                <FaMoneyBillWave size={9} /> Paid
                              </button>
                            )}
                            {!order.isDelivered && (
                              <button
                                onClick={() => handleDeliver(order._id)}
                                disabled={delivering}
                                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10px] font-black text-white bg-blue-500 hover:bg-blue-600 transition-all active:scale-95 disabled:opacity-50 whitespace-nowrap"
                              >
                                <FaTruck size={9} /> Deliver
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {orders?.length === 0 && (
                  <div className="py-20 text-center">
                    <p className="text-4xl mb-3">📦</p>
                    <p className="text-sm text-zinc-400 dark:text-slate-500">No orders yet.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Side Drawer */}
      {selected && (
        <OrderDrawer
          order={selected}
          onClose={() => setSelected(null)}
          onDeliver={handleDeliver}
          onPay={handlePay}
          delivering={delivering}
          paying={paying}
        />
      )}
    </div>
  );
};

export default OrderList;
