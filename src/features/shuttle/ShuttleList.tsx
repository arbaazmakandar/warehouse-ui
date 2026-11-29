import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Shuttle } from "./shuttle.types";

interface ShuttleListProps {
  shuttles: Shuttle[];
  selectedShuttle: Shuttle | null;
  onSelect: (shuttle: Shuttle) => void;
}

function ShuttleList({
  shuttles,
  selectedShuttle,
  onSelect,
}: ShuttleListProps) {
  const getStatusVariant = (
    status: Shuttle["status"],
  ) => {
    switch (status) {
      case "IDLE":
        return "secondary";
      case "MOVING":
        return "default";
      case "LOADING":
      case "UNLOADING":
        return "outline";
      case "MAINTENANCE":
        return "destructive";
      default:
        return "secondary";
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Shuttle Fleet</CardTitle>
      </CardHeader>

      <CardContent className="space-y-3">
        {shuttles.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No shuttles available.
          </p>
        ) : (
          shuttles.map((shuttle) => (
            <button
              key={shuttle.identifier}
              type="button"
              onClick={() => onSelect(shuttle)}
              className={`w-full rounded-lg border p-4 text-left transition-colors hover:bg-muted ${
                selectedShuttle?.identifier ===
                shuttle.identifier
                  ? "border-primary bg-muted"
                  : ""
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold">
                  {shuttle.identifier}
                </span>

                <Badge
                  variant={getStatusVariant(
                    shuttle.status,
                  )}
                >
                  {shuttle.status}
                </Badge>
              </div>

              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  Battery
                </span>
                <span className="font-medium">
                  {shuttle.battery_percentage}%
                </span>
              </div>

              <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{
                    width: `${shuttle.battery_percentage}%`,
                  }}
                />
              </div>
            </button>
          ))
        )}
      </CardContent>
    </Card>
  );
}

export default ShuttleList;
