export interface WarehouseLocation {
  id: number;
  code: string;
  row: number;
  column: string;
  location_type: "STORAGE" | "TRANSFER";
  is_occupied: boolean;
}

export type PalletStatus =
  | "IN_WAREHOUSE"
  | "UNLOADED";

export interface Pallet {
  id: number;
  pallet_number: string;
  barcode: string;
  product_name: string;
  quantity: number;
  location_code: string | null;
  status: PalletStatus;
  loaded_at: string | null;
  unloaded_at: string | null;
}

export type ShuttleStatus =
  | "IDLE"
  | "MOVING"
  | "LOADING"
  | "UNLOADING"
  | "MAINTENANCE";

export interface Shuttle {
  identifier: string;
  status: ShuttleStatus;
  battery_percentage: number;
}

export interface OccupancyHistory {
  date: string;
  occupied_count: number;
}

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
  totalShuttles: number;
  activeShuttles: number;
  idleShuttles: number;
  maintenanceShuttles: number;
}
