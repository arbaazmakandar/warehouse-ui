import {
  Package,
  ArrowLeftRight,
} from "lucide-react";

import type { WarehouseLocation } from "./warehouse.types";

interface WarehouseSlotProps {
  location: WarehouseLocation;
  onSelect: (location: WarehouseLocation) => void;
  isSelected: boolean;
  disabled?: boolean;
}

function WarehouseSlot({
  location,
  onSelect,
  isSelected,
  disabled = false,
}: WarehouseSlotProps) {
  const isTransfer =
    location.location_type === "TRANSFER";
  const isOccupied = location.is_occupied;

  const statusLabel = isTransfer
    ? "Transfer"
    : isOccupied
      ? "Occupied"
      : "Available";

  const style = isTransfer
    ? "border-amber-300 bg-amber-50 text-amber-800"
    : isOccupied
      ? "border-blue-200 bg-blue-50 text-blue-800"
      : "border-emerald-200 bg-emerald-50 text-emerald-800";

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onSelect(location)}
      aria-pressed={isSelected}
      aria-label={`${location.code}, ${statusLabel}`}
      className={`flex min-h-20 flex-col items-center justify-center gap-1 rounded-xl border p-2 transition-all ${style} ${
        disabled
          ? "cursor-not-allowed opacity-70"
          : "cursor-pointer hover:brightness-95"
      } ${
        isSelected
          ? "ring-2 ring-primary ring-offset-2"
          : ""
      }`}
    >
      {isTransfer ? (
        <ArrowLeftRight className="size-5" />
      ) : (
        <Package className="size-5" />
      )}

      <span className="text-sm font-semibold">
        {location.code}
      </span>

      <span className="text-xs font-medium">
        {statusLabel}
      </span>
    </button>
  );
}

export default WarehouseSlot;
