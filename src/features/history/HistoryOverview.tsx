import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import type { OccupancyHistory } from "./history.types";

interface HistoryOverviewProps {
  history: OccupancyHistory[];
}

const TOTAL_STORAGE_LOCATIONS = 24;

function HistoryOverview({
  history,
}: HistoryOverviewProps) {
  const latestSnapshot = history.at(-1);

  const latestOccupied =
    latestSnapshot?.occupied_count ?? 0;

  const latestFree =
    TOTAL_STORAGE_LOCATIONS - latestOccupied;

  const latestUtilization = Math.round(
    (latestOccupied / TOTAL_STORAGE_LOCATIONS) *
      100,
  );

  function formatDate(date: string) {
    return new Date(
      `${date}T00:00:00`,
    ).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <div className="space-y-6">
      {/* History Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>
              Occupied Locations
            </CardDescription>
            <CardTitle className="text-2xl">
              {latestOccupied}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>
              Free Locations
            </CardDescription>
            <CardTitle className="text-2xl">
              {latestFree}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>
              Latest Utilization
            </CardDescription>
            <CardTitle className="text-2xl">
              {latestUtilization}%
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Occupancy Trend */}
      <Card>
        <CardHeader>
          <CardTitle>Occupancy Trend</CardTitle>
          <CardDescription>
            Occupied storage locations across
            recorded snapshots.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="space-y-4">
            {history.map((snapshot) => (
              <div
                key={snapshot.date}
                className="grid grid-cols-[90px_minmax(0,1fr)_45px] items-center gap-3"
              >
                <span className="text-xs text-muted-foreground">
                  {formatDate(snapshot.date)}
                </span>

                <div className="h-3 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-blue-600"
                    style={{
                      width: `${(snapshot.occupied_count / TOTAL_STORAGE_LOCATIONS) * 100}%`,
                    }}
                  />
                </div>

                <span className="text-right text-xs font-medium tabular-nums">
                  {snapshot.occupied_count}/
                  {TOTAL_STORAGE_LOCATIONS}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Occupancy Records */}
      <Card>
        <CardHeader>
          <CardTitle>Occupancy Records</CardTitle>
          <CardDescription>
            Daily warehouse occupancy snapshots.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Occupied</TableHead>
                <TableHead>Free</TableHead>
                <TableHead className="text-right">
                  Utilization
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {[...history].map((snapshot) => {
                const free =
                  TOTAL_STORAGE_LOCATIONS -
                  snapshot.occupied_count;

                const utilization = Math.round(
                  (snapshot.occupied_count /
                    TOTAL_STORAGE_LOCATIONS) *
                    100,
                );

                return (
                  <TableRow key={snapshot.date}>
                    <TableCell>
                      {formatDate(snapshot.date)}
                    </TableCell>

                    <TableCell>
                      {snapshot.occupied_count}
                    </TableCell>

                    <TableCell>{free}</TableCell>

                    <TableCell className="text-right font-medium">
                      {utilization}%
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

export default HistoryOverview;
