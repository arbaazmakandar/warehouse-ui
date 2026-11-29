import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Shuttle } from "./shuttle.types";

interface ShuttleDetailsProps {
  shuttle: Shuttle | null;
}

function ShuttleDetails({
  shuttle,
}: ShuttleDetailsProps) {
  if (!shuttle) {
    return (
      <Card>
        <CardContent className="flex min-h-48 items-center justify-center">
          <p className="text-sm text-muted-foreground">
            Select a shuttle to view its details.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <CardTitle>Shuttle Details</CardTitle>
          <Badge variant="outline">
            {shuttle.status}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <div>
          <p className="text-sm text-muted-foreground">
            Shuttle Identifier
          </p>
          <p className="mt-1 text-xl font-semibold">
            {shuttle.identifier}
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Battery Level
            </p>
            <p className="font-semibold">
              {shuttle.battery_percentage}%
            </p>
          </div>

          <div className="mt-3 h-3 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary"
              style={{
                width: `${shuttle.battery_percentage}%`,
              }}
            />
          </div>
        </div>

        <div>
          <p className="text-sm text-muted-foreground">
            Current Status
          </p>
          <p className="mt-1 font-medium">
            {shuttle.status}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export default ShuttleDetails;
