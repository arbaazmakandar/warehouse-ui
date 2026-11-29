import api, {
  ACCESS_TOKEN_KEY,
} from "@/services/api";

export const REFRESH_TOKEN_KEY =
  "warehouse_refresh_token";

interface LoginCredentials {
  username: string;
  password: string;
}

interface LoginResponse {
  access: string;
  refresh: string;
}

export type UserRole =
  | "ADMIN"
  | "AUDITOR"
  | "TECHNICIAN";

export interface CurrentUser {
  id: number;
  username: string;
  is_active: boolean;
  role: UserRole;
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

  async getCurrentUser(): Promise<CurrentUser> {
    const response = await api.get<CurrentUser>(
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
