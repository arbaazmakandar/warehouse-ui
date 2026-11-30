
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";

import type { Shuttle } from "./shuttle.types";

interface ShuttleOverviewProps {
  shuttles: Shuttle[];
  selectedShuttle: Shuttle | null;
}

function ShuttleOverview({
  shuttles,
  selectedShuttle,
}: ShuttleOverviewProps) {
  const total = shuttles.length;

  const idle = shuttles.filter(
    (shuttle) => shuttle.status === "IDLE",
  ).length;

  const moving = shuttles.filter(
    (shuttle) => shuttle.status === "MOVING",
  ).length;

  const operating = shuttles.filter(
    (shuttle) =>
      shuttle.status === "LOADING" ||
      shuttle.status === "UNLOADING",
  ).length;

  const maintenance = shuttles.filter(
    (shuttle) => shuttle.status === "MAINTENANCE",
  ).length;

  const stats = [
    { label: "Total Shuttles", value: total },
    { label: "Idle", value: idle },
    { label: "Moving", value: moving },
    { label: "In Operation", value: operating },
    { label: "Maintenance", value: maintenance },
  ];

  return (
    <div className="min-w-0 space-y-6">
      {/* Shuttle Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.label}
              </CardTitle>
            </CardHeader>

            <CardContent>
              <p className="text-2xl font-bold">
                {stat.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Selected Shuttle Details */}
      {!selectedShuttle ? (
        <Card>
          <CardContent className="flex min-h-48 items-center justify-center">
            <p className="text-sm text-muted-foreground">
              Select a shuttle to view its details.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <CardTitle>
                Shuttle Details
              </CardTitle>

              <Badge variant="outline">
                {selectedShuttle.status}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            <div>
              <p className="text-sm text-muted-foreground">
                Shuttle Identifier
              </p>

              <p className="mt-1 text-xl font-semibold">
                {selectedShuttle.identifier}
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Battery Level
                </p>

                <p className="font-semibold">
                  {selectedShuttle.battery_percentage}%
                </p>
              </div>

              <div className="mt-3 h-3 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{
                    width: `${selectedShuttle.battery_percentage}%`,
                  }}
                />
              </div>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">
                Current Status
              </p>

              <p className="mt-1 font-medium">
                {selectedShuttle.status}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default ShuttleOverview;
