import { useEffect, useState } from "react";
import axios from "axios";

import { historyService } from "@/features/history/historyService";
import type { OccupancyHistory } from "@/features/history/history.types";

import { Button } from "@/components/ui/button";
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

function WarehouseHistoryPage() {
  const [history, setHistory] = useState<
    OccupancyHistory[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [hasLoaded, setHasLoaded] =
    useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [error, setError] = useState<
    string | null
  >(null);

  useEffect(() => {
    async function fetchHistory() {
      setLoading(true);
      setError(null);

      try {
        const response =
          await historyService.getOccupancyHistory();

        setHistory(response);
        setHasLoaded(true);
      } catch (err) {
        if (axios.isAxiosError(err)) {
          if (!err.response) {
            setError(
              "Unable to connect to the backend server.",
            );
          } else if (err.response.status >= 500) {
            setError(
              "The server encountered an error. Please try again.",
            );
          } else {
            setError(
              err.response.data?.detail ||
                "Unable to load warehouse history.",
            );
          }
        } else {
          setError(
            "An unexpected error occurred.",
          );
        }
      } finally {
        setLoading(false);
      }
    }

    void fetchHistory();
  }, [retryCount]);

  if (loading && !hasLoaded) {
    return (
      <div className="p-6 text-muted-foreground">
        Loading warehouse history...
      </div>
    );
  }

  if (error && !hasLoaded) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold tracking-tight">
          Warehouse History
        </h1>

        <div className="space-y-3 rounded-lg border p-5">
          <p className="text-sm text-destructive">
            {error}
          </p>

          <Button
            onClick={() =>
              setRetryCount((count) => count + 1)
            }
            disabled={loading}
          >
            {loading ? "Retrying..." : "Retry"}
          </Button>
        </div>
      </div>
    );
  }

  const latestSnapshot = history.at(-1);
  const latestOccupied =
    latestSnapshot?.occupied_count ?? 0;
  const latestAvailable = 24 - latestOccupied;
  const latestUtilization = Math.round(
    (latestOccupied / 24) * 100,
  );

  const formatDate = (date: string) =>
    new Date(
      `${date}T00:00:00`,
    ).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Warehouse History
        </h1>
        <p className="text-sm text-muted-foreground">
          Review historical warehouse occupancy
          and utilization.
        </p>
      </div>

      {error && (
        <div className="flex flex-col gap-3 rounded-lg border border-destructive/30 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-destructive">
            {error}
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              setRetryCount((count) => count + 1)
            }
            disabled={loading}
          >
            {loading ? "Retrying..." : "Retry"}
          </Button>
        </div>
      )}

      {loading && hasLoaded && (
        <p className="text-sm text-muted-foreground">
          Refreshing warehouse history...
        </p>
      )}

      {history.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center">
            <p className="font-medium">
              No history available
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Occupancy snapshots will appear here
              once recorded.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Card>
              <CardHeader>
                <CardDescription>
                  Total Snapshots
                </CardDescription>
                <CardTitle className="text-2xl">
                  {history.length}
                </CardTitle>
              </CardHeader>
            </Card>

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
                  Available Locations
                </CardDescription>
                <CardTitle className="text-2xl">
                  {latestAvailable}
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

          <Card>
            <CardHeader>
              <CardTitle>
                Occupancy Trend
              </CardTitle>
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
                          width: `${(snapshot.occupied_count / 24) * 100}%`,
                        }}
                      />
                    </div>

                    <span className="text-right text-xs font-medium tabular-nums">
                      {snapshot.occupied_count}/24
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>
                Occupancy Records
              </CardTitle>
              <CardDescription>
                Daily warehouse occupancy
                snapshots.
              </CardDescription>
            </CardHeader>

            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>
                      Occupied
                    </TableHead>
                    <TableHead>
                      Available
                    </TableHead>
                    <TableHead className="text-right">
                      Utilization
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {[...history]
                    .reverse()
                    .map((snapshot) => {
                      const available =
                        24 -
                        snapshot.occupied_count;
                      const utilization =
                        Math.round(
                          (snapshot.occupied_count /
                            24) *
                            100,
                        );

                      return (
                        <TableRow
                          key={snapshot.date}
                        >
                          <TableCell>
                            {formatDate(
                              snapshot.date,
                            )}
                          </TableCell>
                          <TableCell>
                            {
                              snapshot.occupied_count
                            }
                          </TableCell>
                          <TableCell>
                            {available}
                          </TableCell>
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
        </>
      )}
    </div>
  );
}

export default WarehouseHistoryPage;
