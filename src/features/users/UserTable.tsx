import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import type { WarehouseUser } from "./user.types";

interface UserTableProps {
  users: WarehouseUser[];
  currentUserId: number | null;
  onSelect: (user: WarehouseUser) => void;
  onEdit: (user: WarehouseUser) => void;
  onDelete: (user: WarehouseUser) => void;
}

function UserTable({
  users,
  currentUserId,
  onSelect,
  onEdit,
  onDelete,
}: UserTableProps) {
  return (
    <div className="min-w-0 rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Username</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {users.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={4}
                className="h-24 text-center text-muted-foreground"
              >
                No users found.
              </TableCell>
            </TableRow>
          ) : (
            users.map((user) => (
              <TableRow
                key={user.id}
                onClick={() => onSelect(user)}
                className="cursor-pointer"
              >
                {" "}
                <TableCell className="font-medium">
                  {user.username}
                </TableCell>
                <TableCell>
                  <Badge variant="outline">
                    {user.role}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      user.is_active
                        ? "secondary"
                        : "destructive"
                    }
                  >
                    {user.is_active
                      ? "Active"
                      : "Inactive"}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onEdit(user)}
                    >
                      Edit
                    </Button>

                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={
                        user.id === currentUserId
                      }
                      onClick={() =>
                        onDelete(user)
                      }
                    >
                      Delete
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

export default UserTable;
