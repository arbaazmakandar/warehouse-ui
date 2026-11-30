import {
  useEffect,
  useRef,
  useState,
} from "react";
import axios from "axios";

import { warehouseService } from "@/features/warehouse/warehouseService";
import WarehouseGrid from "@/features/warehouse/WarehouseGrid";
import LocationCodeDetails from "@/features/warehouse/LocationCodeDetails";
import { palletService } from "@/features/pallets/palletService";

import type { WarehouseLocation } from "@/features/warehouse/warehouse.types";
import type { Pallet } from "@/features/pallets/pallet.types";

import { Button } from "@/components/ui/button";

function WarehouseLocationsPage() {
  const [locations, setLocations] = useState<
    WarehouseLocation[]
  >([]);
  const [selectedLocation, setSelectedLocation] =
    useState<WarehouseLocation | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasLoaded, setHasLoaded] =
    useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [error, setError] = useState<
    string | null
  >(null);

  const [pallets, setPallets] = useState<
    Pallet[]
  >([]);
  const isFetchingRef = useRef(false);

  useEffect(() => {
    let isMounted = true;

    async function fetchLocations(
      showLoading = false,
    ) {
      // Prevent overlapping API requests.
      if (isFetchingRef.current) return;

      isFetchingRef.current = true;

      if (showLoading) {
        setLoading(true);
      }

      try {
        const [
          locationsResponse,
          palletsResponse,
        ] = await Promise.all([
          warehouseService.getLocations(),
          palletService.getPallets(),
        ]);

        if (!isMounted) return;

        setLocations(locationsResponse);
        setPallets(palletsResponse);
        setHasLoaded(true);
        setError(null);

        // Keep selected location synchronized.
        setSelectedLocation((previous) => {
          if (!previous) return null;

          return (
            locationsResponse.find(
              (location) =>
                location.id === previous.id,
            ) ?? null
          );
        });
      } catch (err) {
        if (!isMounted) return;

        if (axios.isAxiosError(err)) {
          if (!err.response) {
            setError(
              "Unable to connect to the server. Check your connection and try again.",
            );
          } else if (err.response.status >= 500) {
            setError(
              "The server encountered an error. Please try again.",
            );
          } else {
            setError(
              err.response.data?.detail ||
                "Unable to load warehouse locations.",
            );
          }
        } else {
          setError(
            "An unexpected error occurred.",
          );
        }
      } finally {
        isFetchingRef.current = false;

        if (isMounted && showLoading) {
          setLoading(false);
        }
      }
    }

    // Initial fetch.
    void fetchLocations(true);

    // Refresh every 3 seconds while the page is visible.
    const intervalId = window.setInterval(() => {
      if (
        document.visibilityState === "visible"
      ) {
        void fetchLocations();
      }
    }, 3000);

    // Refresh immediately when the user returns to this tab.
    function handleVisibilityChange() {
      if (
        document.visibilityState === "visible"
      ) {
        void fetchLocations();
      }
    }

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange,
    );

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange,
      );
    };
  }, [retryCount]);

  if (loading && !hasLoaded) {
    return (
      <div className="p-6 text-muted-foreground">
        Loading warehouse locations...
      </div>
    );
  }

  if (error && !hasLoaded) {
    return (
      <div className="space-y-4 p-6">
        <h1 className="text-2xl font-bold">
          Warehouse Locations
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

  const occupiedCount = locations.filter(
    (location) =>
      location.location_type === "STORAGE" &&
      location.is_occupied,
  ).length;

  const availableCount = locations.filter(
    (location) =>
      location.location_type === "STORAGE" &&
      !location.is_occupied,
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Warehouse Locations
        </h1>
        <p className="text-sm text-muted-foreground">
          View storage occupancy, check location
          availability, and inspect pallet details
          at the occupied location.
        </p>
      </div>

      {error && (
        <div className="flex flex-col gap-3 rounded-lg border border-destructive/30 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-destructive">
              Unable to refresh warehouse
              locations
            </p>
            <p className="text-sm text-muted-foreground">
              {error} Showing previously loaded
              data, which may be outdated.
            </p>
          </div>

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

      <div className="flex flex-wrap gap-4 text-sm">
        <div className="flex items-center gap-2">
          <span className="size-3 rounded-sm bg-red-500" />
          Occupied ({occupiedCount})
        </div>
        <div className="flex items-center gap-2">
          <span className="size-3 rounded-sm bg-emerald-500" />
          Free Storage ({availableCount})
        </div>
        <div className="flex items-center gap-2">
          <span className="size-3 rounded-sm bg-amber-500" />
          Transfer Point
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <WarehouseGrid
          locations={locations}
          onSelect={setSelectedLocation}
        />
        <LocationCodeDetails
          location={selectedLocation}
          pallets={pallets}
        />
      </div>
    </div>
  );
}

export default WarehouseLocationsPage;
