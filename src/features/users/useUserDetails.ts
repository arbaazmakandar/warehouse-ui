import { useState } from "react";

import type { WarehouseUser } from "./user.types";

export function useUserDetails() {
  const [selectedUser, setSelectedUser] =
    useState<WarehouseUser | null>(null);

  return {
    selectedUser,
    setSelectedUser,
  };
}
