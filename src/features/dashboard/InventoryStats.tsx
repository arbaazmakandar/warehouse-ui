import {
  Warehouse,
  PackageCheck,
  PackageOpen,
  Activity,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import type { DashboardStats } from "./dashboard.types";

interface InventoryStatsProps {
  stats: DashboardStats;
}

function InventoryStats({
  stats,
}: InventoryStatsProps) {
  const items = [
    {
      title: "Total Storage Locations",
      value: stats.totalStorageLocations,
      description: "Available storage capacity",
      icon: Warehouse,
    },
    {
      title: "Occupied Locations",
      value: stats.occupiedLocations,
      description: "Currently holding pallets",
      icon: PackageCheck,
    },
    {
      title: "Available Locations",
      value: stats.availableLocations,
      description: "Ready for pallet storage",
      icon: PackageOpen,
    },
    {
      title: "Warehouse Utilization",
      value: `${stats.utilizationPercentage}%`,
      description: "Storage capacity utilized",
      icon: Activity,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <Card
            key={item.title}
            className="border-border/70 shadow-sm"
          >
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {item.title}
              </CardTitle>
              <Icon className="size-5 text-muted-foreground" />
            </CardHeader>

            <CardContent>
              <div className="text-2xl font-bold tracking-tight">
                {item.value}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {item.description}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

export default InventoryStats;
