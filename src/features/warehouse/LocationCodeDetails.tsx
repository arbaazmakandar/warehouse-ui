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
import type { Pallet } from "@/features/pallets/pallet.types";

interface WarehouseDetailsProps {
  location: WarehouseLocation | null;
  pallets: Pallet[];
}

function LocationCodeDetails({
  location,
  pallets,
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

  const pallet = isOccupied
    ? pallets.find(
        (item) =>
          item.location_code === location.code &&
          item.status === "IN_WAREHOUSE",
      )
    : undefined;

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
                    ? "text-red-600"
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

        {isOccupied && (
          <div className="space-y-3 border-t pt-4">
            <div className="flex items-center gap-2">
              <Package className="size-4 text-muted-foreground" />
              <h3 className="text-sm font-semibold">
                Pallet Details
              </h3>
            </div>

            {pallet ? (
              <div className="space-y-3 rounded-lg border bg-muted/30 p-3">
                <div>
                  <p className="text-xs text-muted-foreground">
                    Pallet Number
                  </p>
                  <p className="mt-1 text-sm font-semibold">
                    {pallet.pallet_number}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">
                    Product Name
                  </p>
                  <p className="mt-1 text-sm font-medium">
                    {pallet.product_name}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Barcode
                    </p>
                    <p className="mt-1 break-all text-sm font-medium">
                      {pallet.barcode}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground">
                      Quantity
                    </p>
                    <p className="mt-1 text-sm font-medium">
                      {pallet.quantity}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">
                    Loaded At
                  </p>
                  <p className="mt-1 text-sm font-medium">
                    {pallet.loaded_at
                      ? new Date(
                          pallet.loaded_at,
                        ).toLocaleString()
                      : "Not available"}
                  </p>
                </div>
              </div>
            ) : (
              <p className="rounded-lg border p-3 text-xs text-muted-foreground">
                No pallet details found for this
                location.
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default LocationCodeDetails;
