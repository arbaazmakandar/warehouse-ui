import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { DashboardStats } from "./dashboard.types";

interface WarehouseSummaryProps {
  stats: DashboardStats;
}

function WarehouseSummary({
  stats,
}: WarehouseSummaryProps) {
  return (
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
  );
}

export default WarehouseSummary;
