import api from "@/services/api";

import type {
  WarehouseUser,
  CreateUserPayload,
  UpdateUserPayload,
} from "./user.types";

export const userService = {
  async getUsers(): Promise<WarehouseUser[]> {
    const response = await api.get<
      WarehouseUser[]
    >("/api/users/");
    return response.data;
  },

  async createUser(
    payload: CreateUserPayload,
  ): Promise<WarehouseUser> {
    const response =
      await api.post<WarehouseUser>(
        "/api/users/",
        payload,
      );

    return response.data;
  },

  async updateUser(
    id: number,
    payload: UpdateUserPayload,
  ): Promise<WarehouseUser> {
    const response =
      await api.patch<WarehouseUser>(
        `/api/users/${id}/`,
        payload,
      );

    return response.data;
  },

  async deleteUser(id: number): Promise<void> {
    await api.delete(`/api/users/${id}/`);
  },
};
