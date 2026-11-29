import {
  MapPin,
  Package,
  CheckCircle2,
  ArrowLeftRight,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import type { WarehouseLocation } from "./warehouse.types";

interface WarehouseDetailsProps {
  location: WarehouseLocation | null;
}

function WarehouseDetails({
  location,
}: WarehouseDetailsProps) {
  if (!location) {
    return (
      <Card className="shadow-sm">
        <CardContent className="flex min-h-52 flex-col items-center justify-center text-center">
          <MapPin className="mb-3 size-8 text-muted-foreground" />
          <p className="text-sm font-medium">
            Select a warehouse location
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Choose a slot from the grid to view
            its details.
          </p>
        </CardContent>
      </Card>
    );
  }

  const isTransfer =
    location.location_type === "TRANSFER";
  const isOccupied = location.is_occupied;

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <MapPin className="size-4 text-muted-foreground" />
          Location Details
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-5">
        <div>
          <p className="text-xs text-muted-foreground">
            Location Code
          </p>
          <p className="mt-1 text-2xl font-bold">
            {location.code}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg border p-3">
            <p className="text-xs text-muted-foreground">
              Row
            </p>
            <p className="mt-1 font-semibold">
              {location.row}
            </p>
          </div>

          <div className="rounded-lg border p-3">
            <p className="text-xs text-muted-foreground">
              Column
            </p>
            <p className="mt-1 font-semibold">
              {location.column}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between border-t pt-4">
          <span className="text-sm text-muted-foreground">
            Location Type
          </span>
          <span className="flex items-center gap-2 text-sm font-medium">
            {isTransfer ? (
              <ArrowLeftRight className="size-4 text-amber-600" />
            ) : (
              <Package className="size-4 text-muted-foreground" />
            )}
            {isTransfer ? "Transfer" : "Storage"}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            Occupancy
          </span>
          <span className="flex items-center gap-2 text-sm font-medium">
            <CheckCircle2
              className={`size-4 ${
                isTransfer
                  ? "text-amber-600"
                  : isOccupied
                    ? "text-blue-600"
                    : "text-emerald-600"
              }`}
            />
            {isTransfer
              ? "Transfer Point"
              : isOccupied
                ? "Occupied"
                : "Available"}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

export default WarehouseDetails;
