import api from "@/services/api";
import type { WarehouseLocation } from "./warehouse.types";

export const warehouseService = {
  async getLocations(): Promise<
    WarehouseLocation[]
  > {
    const response = await api.get<
      WarehouseLocation[]
    >("/api/locations/");

    return response.data;
  },
};
