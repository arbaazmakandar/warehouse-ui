import api from "@/services/api";
import type { OccupancyHistory } from "./history.types";

export const historyService = {
  async getOccupancyHistory(): Promise<
    OccupancyHistory[]
  > {
    const response = await api.get<
      OccupancyHistory[]
    >("/api/warehouse_history/");

    return response.data;
  },
};
