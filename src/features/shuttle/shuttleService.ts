import api from "@/services/api";
import type { Shuttle } from "./shuttle.types";

export const shuttleService = {
  async getShuttles(): Promise<Shuttle[]> {
    const response = await api.get<Shuttle[]>(
      "/api/shuttle/",
    );
    return response.data;
  },
};
