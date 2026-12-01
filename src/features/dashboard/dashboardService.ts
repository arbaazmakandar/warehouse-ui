import api from "@/services/api";

import type { WarehouseLocation } from "../warehouse/warehouse.types";

export const dashboardService = {
  async getLocations(): Promise<
    WarehouseLocation[]
  > {
    const response = await api.get<
      WarehouseLocation[]
    >("/api/locations/");

    return response.data;
  },
};
