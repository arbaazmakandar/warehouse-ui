import { useEffect, useState } from "react";
import axios from "axios";

import { historyService } from "@/features/history/historyService";
import type { OccupancyHistory } from "@/features/history/history.types";

import { Button } from "@/components/ui/button";
import HistoryOverview from "@/features/history/HistoryOverview";
import {
  Card,
  CardContent,
} from "@/components/ui/card";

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
        <HistoryOverview history={history} />
      )}
    </div>
  );
}

export default WarehouseHistoryPage;
