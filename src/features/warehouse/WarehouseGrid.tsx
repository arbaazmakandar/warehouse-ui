import { useState } from "react";

import WarehouseSlot from "./WarehouseSlot";
import type { WarehouseLocation } from "./warehouse.types";

interface WarehouseGridProps {
  locations: WarehouseLocation[];
  onSelect: (location: WarehouseLocation) => void;
}

function WarehouseGrid({
  locations,
  onSelect,
}: WarehouseGridProps) {
  const [selectedCode, setSelectedCode] =
    useState<string | null>(null);

  const sortedLocations = [...locations].sort(
    (a, b) => {
      if (a.row !== b.row) {
        return a.row - b.row;
      }

      return a.column.localeCompare(b.column);
    },
  );

  function handleSelect(
    location: WarehouseLocation,
  ) {
    setSelectedCode(location.code);
    onSelect(location);
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-5 gap-3">
        {sortedLocations.map((location) => (
          <WarehouseSlot
            key={location.id}
            location={location}
            isSelected={
              selectedCode === location.code
            }
            onSelect={handleSelect}
          />
        ))}
      </div>
    </div>
  );
}

export default WarehouseGrid;
