export type UserRole =
  | "ADMIN"
  | "AUDITOR"
  | "TECHNICIAN";

export interface WarehouseUser {
  id: number;
  username: string;
  is_active: boolean;
  role: UserRole;
}

export interface CreateUserPayload {
  username: string;
  password: string;
  role: UserRole;
  is_active: boolean;
}

export interface UpdateUserPayload {
  username?: string;
  password?: string;
  role?: UserRole;
  is_active?: boolean;
}
