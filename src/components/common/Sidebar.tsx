import { NavLink } from "react-router";
import {
  LayoutDashboard,
  Warehouse,
  Package,
  Truck,
  Users,
  MapPin,
  History,
  X,
} from "lucide-react";

import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import type { UserRole } from "@/features/auth/authService";

interface SidebarProps {
  role: UserRole;
  mobileOpen: boolean;
  onClose: () => void;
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

function Sidebar({
  role,
  mobileOpen,
  onClose,
}: SidebarProps) {
  const visibleNavigation = navigation.filter(
    (item) => item.roles.includes(role),
  );

  const sidebarContent = (
    <>
      <div className="flex h-16 items-center justify-between px-6">
        <div className="flex items-center gap-3">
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

        <Button
          variant="ghost"
          size="icon"
          className="text-slate-300 hover:bg-slate-800 hover:text-white md:hidden"
          onClick={onClose}
          aria-label="Close navigation"
        >
          <X size={20} />
        </Button>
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
                onClick={onClose}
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
    </>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden min-h-screen w-64 shrink-0 flex-col border-r border-slate-800 bg-[#101827] text-slate-300 md:flex">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-black/50"
            onClick={onClose}
          />

          <aside className="absolute inset-y-0 left-0 flex w-64 max-w-[85vw] flex-col bg-[#101827] text-slate-300 shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}

export default Sidebar;
