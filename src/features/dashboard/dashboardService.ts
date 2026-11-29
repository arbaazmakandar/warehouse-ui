import api from "@/services/api";

import type {
  WarehouseLocation,
  Pallet,
  Shuttle,
  OccupancyHistory,
} from "./dashboard.types";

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
