import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import type { Pallet } from "./pallet.types";

interface PalletTableProps {
  pallets: Pallet[];
  selectedPalletId: number | null;
  onSelectPallet: (pallet: Pallet) => void;
}

function PalletTable({
  pallets,
  selectedPalletId,
  onSelectPallet,
}: PalletTableProps) {
  if (pallets.length === 0) {
    return (
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        No pallets found.
      </div>
    );
  }

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Pallet Number</TableHead>
            <TableHead>Product</TableHead>
            <TableHead>Barcode</TableHead>
            <TableHead className="text-right">
              Quantity
            </TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {pallets.map((pallet) => (
            <TableRow
              key={pallet.id}
              onClick={() =>
                onSelectPallet(pallet)
              }
              className={`cursor-pointer ${
                selectedPalletId === pallet.id
                  ? "bg-muted"
                  : ""
              }`}
            >
              <TableCell className="font-medium">
                {pallet.pallet_number}
              </TableCell>
              <TableCell>
                {pallet.product_name}
              </TableCell>
              <TableCell>
                {pallet.barcode}
              </TableCell>
              <TableCell className="text-right">
                {pallet.quantity}
              </TableCell>
              <TableCell>
                {pallet.location_code ?? "—"}
              </TableCell>
              <TableCell>
                <Badge
                  variant={
                    pallet.status ===
                    "IN_WAREHOUSE"
                      ? "default"
                      : "secondary"
                  }
                >
                  {pallet.status ===
                  "IN_WAREHOUSE"
                    ? "In Warehouse"
                    : "Unloaded"}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export default PalletTable;
