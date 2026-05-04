import { NavLink } from "react-router-dom";
import {
  FaTachometerAlt, FaBox, FaListAlt, FaShoppingCart,
  FaUsers, FaTags, FaPlus
} from "react-icons/fa";

const links = [
  { to: "/admin/dashboard",    label: "Dashboard",    icon: FaTachometerAlt },
  { to: "/admin/productlist",  label: "Create Product", icon: FaPlus },
  { to: "/admin/allproductslist", label: "All Products", icon: FaBox },
  { to: "/admin/orderlist",    label: "Orders",       icon: FaShoppingCart },
  { to: "/admin/userlist",     label: "Users",        icon: FaUsers },
  { to: "/admin/categorylist", label: "Categories",   icon: FaTags },
];

const AdminMenu = () => (
  <aside className="w-full md:w-56 shrink-0 bg-white dark:bg-[#0d0d10] border-b md:border-b-0 md:border-r border-zinc-200 dark:border-white/8 md:min-h-screen px-4 py-6">
    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-400 dark:text-slate-600 mb-4 px-2">
      Admin Panel
    </p>
    <nav className="flex flex-row md:flex-col gap-1 flex-wrap">
      {links.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all
             ${isActive
               ? "bg-pink-500 text-white shadow-md shadow-pink-500/30"
               : "text-zinc-600 dark:text-slate-400 hover:bg-zinc-100 dark:hover:bg-white/6 hover:text-zinc-900 dark:hover:text-white"
             }`
          }
        >
          <Icon size={14} />
          {label}
        </NavLink>
      ))}
    </nav>
  </aside>
);

export default AdminMenu;