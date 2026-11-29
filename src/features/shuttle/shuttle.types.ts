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
