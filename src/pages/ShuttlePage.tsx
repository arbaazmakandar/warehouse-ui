import { useEffect, useState } from "react";

import PageHeader from "@/components/common/PageHeader";
import ShuttleStatus from "@/features/shuttle/ShuttleStatus";
import ShuttleList from "@/features/shuttle/ShuttleList";
import ShuttleDetails from "@/features/shuttle/ShuttleDetails";

import { shuttleService } from "@/features/shuttle/shuttleService";
import type { Shuttle } from "@/features/shuttle/shuttle.types";

function ShuttlePage() {
  const [shuttles, setShuttles] = useState<
    Shuttle[]
  >([]);
  const [selectedShuttle, setSelectedShuttle] =
    useState<Shuttle | null>(null);

  const [loading, setLoading] = useState(true);
  const [hasLoaded, setHasLoaded] =
    useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function fetchShuttles() {
      try {
        setLoading(true);
        setError("");

        const response =
          await shuttleService.getShuttles();

        if (!isMounted) return;

        setShuttles(response);
        setHasLoaded(true);

        setSelectedShuttle(
          (current) =>
            response.find(
              (shuttle) =>
                shuttle.identifier ===
                current?.identifier,
            ) ??
            response[0] ??
            null,
        );
      } catch {
        if (!isMounted) return;

        setError(
          "Unable to load shuttle data. Please try again.",
        );
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchShuttles();

    return () => {
      isMounted = false;
    };
  }, [retryCount]);

  if (loading && !hasLoaded) {
    return (
      <p className="text-muted-foreground">
        Loading shuttles...
      </p>
    );
  }

  if (error && !hasLoaded) {
    return (
      <div className="space-y-3">
        <p className="text-destructive">
          {error}
        </p>
        <button
          type="button"
          onClick={() =>
            setRetryCount((count) => count + 1)
          }
          className="rounded-md bg-primary px-4 py-2 text-primary-foreground"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Shuttle Management"
        description="Monitor warehouse shuttle status and battery levels."
      />

      {error && (
        <div className="flex items-center justify-between rounded-md border border-destructive/30 p-3">
          <p className="text-sm text-destructive">
            {error}
          </p>
          <button
            type="button"
            onClick={() =>
              setRetryCount((count) => count + 1)
            }
            className="text-sm font-medium underline"
          >
            Retry
          </button>
        </div>
      )}

      <ShuttleStatus shuttles={shuttles} />

      <div className="grid gap-6 lg:grid-cols-2">
        <ShuttleList
          shuttles={shuttles}
          selectedShuttle={selectedShuttle}
          onSelect={setSelectedShuttle}
        />

        <ShuttleDetails
          shuttle={selectedShuttle}
        />
      </div>
    </div>
  );
}

export default ShuttlePage;
