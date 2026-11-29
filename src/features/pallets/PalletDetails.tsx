import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Pallet } from "./pallet.types";
import { Button } from "@/components/ui/button";

interface PalletDetailsProps {
  pallet: Pallet | null;
  canManagePallets: boolean;
  onUnload: (locationCode: string) => void;
  unloading: boolean;
}

function formatDate(value: string | null) {
  if (!value) return "—";

  return new Date(value).toLocaleString();
}

function PalletDetails({
  pallet,
  canManagePallets,
  onUnload,
  unloading,
}: PalletDetailsProps) {
  if (!pallet) {
    return (
      <Card>
        <CardContent className="flex min-h-40 items-center justify-center text-sm text-muted-foreground">
          Select a pallet to view its details.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle>
            {pallet.pallet_number}
          </CardTitle>
          <Badge
            variant={
              pallet.status === "IN_WAREHOUSE"
                ? "default"
                : "secondary"
            }
          >
            {pallet.status === "IN_WAREHOUSE"
              ? "In Warehouse"
              : "Unloaded"}
          </Badge>
        </div>
      </CardHeader>

      <CardContent>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-muted-foreground">
              Product
            </dt>
            <dd className="font-medium">
              {pallet.product_name}
            </dd>
          </div>

          <div>
            <dt className="text-sm text-muted-foreground">
              Barcode
            </dt>
            <dd className="font-medium">
              {pallet.barcode}
            </dd>
          </div>

          <div>
            <dt className="text-sm text-muted-foreground">
              Quantity
            </dt>
            <dd className="font-medium">
              {pallet.quantity}
            </dd>
          </div>

          <div>
            <dt className="text-sm text-muted-foreground">
              Location
            </dt>
            <dd className="font-medium">
              {pallet.location_code ?? "—"}
            </dd>
          </div>

          <div>
            <dt className="text-sm text-muted-foreground">
              Loaded At
            </dt>
            <dd className="font-medium">
              {formatDate(pallet.loaded_at)}
            </dd>
          </div>

          <div>
            <dt className="text-sm text-muted-foreground">
              Unloaded At
            </dt>
            <dd className="font-medium">
              {formatDate(pallet.unloaded_at)}
            </dd>
          </div>
        </dl>
        {canManagePallets &&
          pallet.status === "IN_WAREHOUSE" && (
            <div className="mt-6 border-t pt-4">
              <Button
                variant="destructive"
                disabled={unloading}
                onClick={() => {
                  if (pallet.location_code) {
                    onUnload(
                      pallet.location_code,
                    );
                  }
                }}
              >
                {unloading
                  ? "Unloading..."
                  : "Unload Pallet"}
              </Button>
            </div>
          )}
      </CardContent>
    </Card>
  );
}

export default PalletDetails;
