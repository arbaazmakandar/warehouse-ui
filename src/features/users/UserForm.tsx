import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import type {
  WarehouseUser,
  UserRole,
  CreateUserPayload,
  UpdateUserPayload,
} from "./user.types";

interface UserFormProps {
  user: WarehouseUser | null;
  submitting: boolean;
  isEditingSelf: boolean;
  error: string;
  onSubmit: (
    payload:
      | CreateUserPayload
      | UpdateUserPayload,
  ) => void;
  onCancel: () => void;
}

function UserForm({
  user,
  submitting,
  isEditingSelf,
  error,
  onSubmit,
  onCancel,
}: UserFormProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] =
    useState<UserRole>("TECHNICIAN");
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    setUsername(user?.username ?? "");
    setPassword("");
    setRole(user?.role ?? "TECHNICIAN");
    setIsActive(user?.is_active ?? true);
  }, [user]);

  function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (user) {
      const payload: UpdateUserPayload = {
        username,
        role,
        is_active: isActive,
      };

      if (password.trim()) {
        payload.password = password;
      }

      onSubmit(payload);
      return;
    }

    const payload: CreateUserPayload = {
      username,
      password,
      role,
      is_active: isActive,
    };

    onSubmit(payload);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4"
    >
      <div className="space-y-2">
        <label
          htmlFor="username"
          className="text-sm font-medium"
        >
          Username
        </label>
        <Input
          id="username"
          value={username}
          onChange={(event) =>
            setUsername(event.target.value)
          }
          placeholder="Enter username"
          required
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="password"
          className="text-sm font-medium"
        >
          Password{" "}
          {user &&
            "(leave blank to keep current password)"}
        </label>
        <Input
          id="password"
          type="password"
          value={password}
          onChange={(event) =>
            setPassword(event.target.value)
          }
          placeholder={
            user
              ? "New password (optional)"
              : "Enter password"
          }
          required={!user}
        />
        {error && (
          <p className="text-sm text-destructive">
            {error}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <label
          htmlFor="role"
          className="text-sm font-medium"
        >
          Role
        </label>
        <select
          id="role"
          value={role}
          onChange={(event) =>
            setRole(
              event.target.value as UserRole,
            )
          }
          disabled={isEditingSelf}
          className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="ADMIN">Admin</option>
          <option value="AUDITOR">Auditor</option>
          <option value="TECHNICIAN">
            Technician
          </option>
        </select>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(event) =>
            setIsActive(event.target.checked)
          }
          disabled={isEditingSelf}
          className="size-4"
        />
        Active account
      </label>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
        >
          Cancel
        </Button>

        <Button
          type="submit"
          disabled={submitting}
        >
          {submitting
            ? "Saving..."
            : user
              ? "Update User"
              : "Create User"}
        </Button>
      </div>
    </form>
  );
}

export default UserForm;
