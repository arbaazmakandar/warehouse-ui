import api from "@/services/api";

import type { WarehouseLocation } from "../warehouse/warehouse.types";
import type { Pallet } from "../pallets/pallet.types";
import type { Shuttle } from "../shuttle/shuttle.types";
import type { OccupancyHistory } from "../history/history.types";

export const dashboardService = {
  async getLocations(): Promise<
    WarehouseLocation[]
  > {
    const response = await api.get<
      WarehouseLocation[]
    >("/api/locations/");

    return response.data;
  },
  async getPallets(): Promise<Pallet[]> {
    const response = await api.get<Pallet[]>(
      "/api/pallets/",
    );
    return response.data;
  },

  async getShuttles(): Promise<Shuttle[]> {
    const response = await api.get<Shuttle[]>(
      "/api/shuttle/",
    );
    return response.data;
  },

  async getOccupancyHistory(): Promise<
    OccupancyHistory[]
  > {
    const response = await api.get<
      OccupancyHistory[]
    >("/api/warehouse_history/");
    return response.data;
  },
};
