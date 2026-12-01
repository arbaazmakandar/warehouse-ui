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

interface WarehouseOverviewProps {
  stats: {
    totalStorageLocations: number;
    occupiedLocations: number;
    availableLocations: number;
    utilizationPercentage: number;
  };
}

function WarehouseOverview({
  stats,
}: WarehouseOverviewProps) {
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
    <div className="space-y-6">
      {/* Inventory Statistics */}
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

      {/* Warehouse Capacity Summary */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">
            Warehouse Capacity
          </CardTitle>

          <p className="text-sm text-muted-foreground">
            Storage utilization overview
          </p>
        </CardHeader>

        <CardContent className="space-y-5">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium">
                Overall utilization
              </span>

              <span className="text-sm font-semibold tabular-nums">
                {stats.utilizationPercentage}%
              </span>
            </div>

            <div
              className="h-3 overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-label="Warehouse utilization"
              aria-valuenow={
                stats.utilizationPercentage
              }
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-blue-600 transition-all"
                style={{
                  width: `${stats.utilizationPercentage}%`,
                }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">
                Occupied locations
              </p>

              <p className="mt-1 text-2xl font-semibold tabular-nums">
                {stats.occupiedLocations}
              </p>
            </div>

            <div className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">
                Available locations
              </p>

              <p className="mt-1 text-2xl font-semibold tabular-nums">
                {stats.availableLocations}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between border-t pt-4 text-sm">
            <span className="text-muted-foreground">
              Total storage capacity
            </span>

            <span className="font-semibold">
              {stats.totalStorageLocations}{" "}
              locations
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default WarehouseOverview;
