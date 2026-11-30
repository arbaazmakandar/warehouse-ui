import type { OccupancyHistory } from "../history/history.types";
import type { Pallet } from "../pallets/pallet.types";
import type { Shuttle } from "../shuttle/shuttle.types";
import type { WarehouseLocation } from "../warehouse/warehouse.types";

export interface DashboardData {
  locations: WarehouseLocation[];
  pallets: Pallet[];
  shuttles: Shuttle[];
  history: OccupancyHistory[];
}

export interface DashboardStats {
  totalStorageLocations: number;
  occupiedLocations: number;
  availableLocations: number;
  utilizationPercentage: number;
  totalPallets: number;
  palletsInWarehouse: number;
  unloadedPallets: number;
}
