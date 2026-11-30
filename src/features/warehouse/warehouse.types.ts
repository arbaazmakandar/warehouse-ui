export interface WarehouseLocation {
  id: number;
  code: string;
  row: number;
  column: string;
  location_type: "STORAGE" | "TRANSFER";
  is_occupied: boolean;
}
