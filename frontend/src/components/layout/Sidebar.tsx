
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Ticket,
  Car,
  Wallet,
  Sparkles,
  ChartNoAxesCombined,
  ClipboardList,
  Settings,
  CircleUser,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Disputes", path: "/disputes", icon: Ticket },
  { name: "Ride History", path: "/rides", icon: Car },
  { name: "Refunds", path: "/refunds", icon: Wallet },
  { name: "AI Insights", path: "/ai-insights", icon: Sparkles },
  { name: "Analytics", path: "/analytics", icon: ChartNoAxesCombined },
  { name: "Audit Logs", path: "/audit-logs", icon: ClipboardList },
  { name: "Settings", path: "/settings", icon: Settings },
];

export default function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 flex h-screen w-64 flex-col bg-[#101010] text-white">

      <div className="border-b border-neutral-800 p-6">
        <h1 className="text-2xl font-bold">
          RideResolve
          <span className="text-green-400"> AI</span>
        </h1>

        <p className="mt-1 text-xs text-neutral-400">
          Support Operations
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto p-4">
        <p className="mb-4 px-3 text-xs text-neutral-500">
          WORKSPACE
        </p>

        {menuItems.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) =>
              `mb-2 flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition-colors ${
                isActive
                  ? "bg-neutral-800 text-white"
                  : "text-neutral-400 hover:bg-neutral-900 hover:text-white"
              }`
            }
          >
            <Icon size={20} />
            <span>{name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="flex items-center gap-3 border-t border-neutral-800 p-5">
        <CircleUser size={32} />

        <div>
          <p className="text-sm font-medium">Support Admin</p>
          <p className="text-xs text-neutral-400">Administrator</p>
        </div>
      </div>

    </aside>
  );
}
