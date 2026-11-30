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

function LocationSlot({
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
      : "Free";

  const style = isTransfer
    ? "border-amber-300 bg-amber-50 text-amber-800"
    : isOccupied
      ? "border-red-300 bg-red-100 text-red-900"
      : "border-emerald-300 bg-emerald-100 text-emerald-900";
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

export default LocationSlot;
