import { NavLink } from "react-router";
import {
  LayoutDashboard,
  Warehouse,
  Package,
  Truck,
  Users,
  MapPin,
  History,
} from "lucide-react";

import { Separator } from "@/components/ui/separator";
import type { UserRole } from "@/features/auth/authService";

interface SidebarProps {
  role: UserRole;
}

const navigation = [
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
    roles: ["ADMIN", "AUDITOR", "TECHNICIAN"],
  },
  {
    name: "Locations",
    path: "/locations",
    icon: MapPin,
    roles: ["ADMIN", "AUDITOR", "TECHNICIAN"],
  },
  {
    name: "Inventory",
    path: "/inventory",
    icon: Package,
    roles: ["ADMIN", "AUDITOR", "TECHNICIAN"],
  },
  {
    name: "Shuttles",
    path: "/shuttles",
    icon: Truck,
    roles: ["ADMIN", "AUDITOR", "TECHNICIAN"],
  },
  {
    name: "History",
    path: "/history",
    icon: History,
    roles: ["ADMIN", "AUDITOR"],
  },
  {
    name: "Users",
    path: "/users",
    icon: Users,
    roles: ["ADMIN"],
  },
];

function Sidebar({ role }: SidebarProps) {
  const visibleNavigation = navigation.filter(
    (item) => item.roles.includes(role),
  );

  return (
    <aside className="hidden min-h-screen w-64 shrink-0 flex-col border-r border-slate-800 bg-[#101827] text-slate-300 md:flex">
      <div className="flex h-16 items-center gap-3 px-6">
        <div className="flex size-9 items-center justify-center rounded-lg bg-blue-600 text-white">
          <Warehouse size={20} />
        </div>

        <div>
          <h1 className="text-sm font-semibold tracking-wide text-white">
            Aeon Warehouse
          </h1>
          <p className="text-xs text-slate-400">
            Management System
          </p>
        </div>
      </div>

      <Separator className="bg-slate-800" />

      <div className="px-4 py-6">
        <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Workspace
        </p>

        <nav className="space-y-1">
          {visibleNavigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  }`
                }
              >
                <Icon size={18} />
                {item.name}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto p-4">
        <Separator className="mb-4 bg-slate-800" />

        <div className="rounded-lg bg-slate-800/70 p-3">
          <p className="text-xs font-medium text-slate-200">
            Warehouse System
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            Operational Dashboard
          </p>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
