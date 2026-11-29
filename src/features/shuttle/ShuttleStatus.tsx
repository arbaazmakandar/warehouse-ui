import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Shuttle } from "./shuttle.types";

interface ShuttleStatusProps {
  shuttles: Shuttle[];
}

function ShuttleStatus({
  shuttles,
}: ShuttleStatusProps) {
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
  );
}

export default ShuttleStatus;
