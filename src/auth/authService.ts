import api, {
  ACCESS_TOKEN_KEY,
  REFRESH_TOKEN_KEY,
} from "@/services/api";

import type { WarehouseUser } from "@/features/users/user.types";

interface LoginCredentials {
  username: string;
  password: string;
}

interface LoginResponse {
  access: string;
  refresh: string;
}

export const authService = {
  async login(
    credentials: LoginCredentials,
  ): Promise<void> {
    const response =
      await api.post<LoginResponse>(
        "/api/auth/login/",
        credentials,
      );

    localStorage.setItem(
      ACCESS_TOKEN_KEY,
      response.data.access,
    );
    localStorage.setItem(
      REFRESH_TOKEN_KEY,
      response.data.refresh,
    );
  },

  async getCurrentUser(): Promise<WarehouseUser> {
    const response = await api.get<WarehouseUser>(
      "/api/auth/who-am-i/",
    );

    return response.data;
  },

  async logout(): Promise<void> {
    const refreshToken = localStorage.getItem(
      REFRESH_TOKEN_KEY,
    );

    try {
      if (refreshToken) {
        await api.post("/api/auth/logout/", {
          refresh: refreshToken,
        });
      }
    } finally {
      localStorage.removeItem(ACCESS_TOKEN_KEY);
      localStorage.removeItem(REFRESH_TOKEN_KEY);
    }
  },
};
