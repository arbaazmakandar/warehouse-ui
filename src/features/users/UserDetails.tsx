import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

import type { WarehouseUser } from "./user.types";

interface UserDetailsProps {
  user: WarehouseUser | null;
}

function UserDetails({ user }: UserDetailsProps) {
  if (!user) {
    return (
      <Card className="min-w-0">
        <CardContent className="flex min-h-40 items-center justify-center text-sm text-muted-foreground">
          Select a user to view details.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle>User Details</CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        <div>
          <p className="text-sm text-muted-foreground">
            Username
          </p>
          <p className="font-medium">
            {user.username}
          </p>
        </div>

        <div>
          <p className="text-sm text-muted-foreground">
            User ID
          </p>
          <p className="font-medium">{user.id}</p>
        </div>

        <div>
          <p className="text-sm text-muted-foreground">
            Role
          </p>
          <Badge variant="outline">
            {user.role}
          </Badge>
        </div>

        <div>
          <p className="text-sm text-muted-foreground">
            Account Status
          </p>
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
        </div>
      </CardContent>
    </Card>
  );
}

export default UserDetails;
