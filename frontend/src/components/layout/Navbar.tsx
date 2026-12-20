
import { Search, Bell, CircleUser } from "lucide-react";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-10 flex h-20 items-center justify-between border-b border-gray-200 bg-white px-8">

      <div>
        <h1 className="text-xl font-bold">Support Operations</h1>
        <p className="text-sm text-gray-500">
          Manage ride disputes intelligently
        </p>
      </div>

      <div className="flex items-center gap-6">

        <div className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2">
          <Search size={18} className="text-gray-400" />
          <input
            type="text"
            placeholder="Search disputes..."
            aria-label="Search disputes"
            className="w-40 bg-transparent text-sm outline-none"
          />
        </div>

        <button
          aria-label="Notifications"
          className="relative text-gray-600"
        >
          <Bell size={22} />
          <span className="absolute right-0 top-0 h-2 w-2 rounded-full bg-red-500" />
        </button>

        <div className="flex items-center gap-2">
          <CircleUser size={32} />
          <div>
            <p className="text-sm font-semibold">Admin</p>
            <p className="text-xs text-gray-500">Support Team</p>
          </div>
        </div>

      </div>
    </header>
  );
}
