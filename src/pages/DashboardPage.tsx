import { useEffect, useState } from "react";
import axios from "axios";

import { dashboardService } from "@/features/dashboard/dashboardService";
import type { DashboardData } from "@/features/dashboard/dashboard.types";

import InventoryStats from "@/features/dashboard/InventoryStats";
import WarehouseSummary from "@/features/dashboard/WarehouseSummary";
import { Button } from "@/components/ui/button";

const initialData: DashboardData = {
  locations: [],
  pallets: [],
  shuttles: [],
  history: [],
};

function DashboardPage() {
  const [data, setData] =
    useState<DashboardData>(initialData);
  const [loading, setLoading] = useState(true);
  const [hasLoaded, setHasLoaded] =
    useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [error, setError] = useState<
    string | null
  >(null);

  useEffect(() => {
    async function fetchDashboard() {
      setLoading(true);
      setError(null);

      try {
        const [locations, pallets, shuttles] =
          await Promise.all([
            dashboardService.getLocations(),
            dashboardService.getPallets(),
            dashboardService.getShuttles(),
          ]);

        let history: DashboardData["history"] =
          [];

        try {
          history =
            await dashboardService.getOccupancyHistory();
        } catch (err) {
          // Technicians are not allowed to view history.
          if (
            !axios.isAxiosError(err) ||
            err.response?.status !== 403
          ) {
            throw err;
          }
        }

        setData({
          locations,
          pallets,
          shuttles,
          history,
        });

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
                "Unable to load dashboard data.",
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

    void fetchDashboard();
  }, [retryCount]);

  const stats = (() => {
    const storageLocations =
      data.locations.filter(
        (location) =>
          location.location_type === "STORAGE",
      );

    const occupiedLocations =
      storageLocations.filter(
        (location) => location.is_occupied,
      ).length;

    const palletsInWarehouse =
      data.pallets.filter(
        (pallet) =>
          pallet.status === "IN_WAREHOUSE",
      ).length;

    const activeShuttles = data.shuttles.filter(
      (shuttle) =>
        [
          "MOVING",
          "LOADING",
          "UNLOADING",
        ].includes(shuttle.status),
    ).length;

    const idleShuttles = data.shuttles.filter(
      (shuttle) => shuttle.status === "IDLE",
    ).length;

    const maintenanceShuttles =
      data.shuttles.filter(
        (shuttle) =>
          shuttle.status === "MAINTENANCE",
      ).length;

    return {
      totalStorageLocations:
        storageLocations.length,
      occupiedLocations,
      availableLocations:
        storageLocations.length -
        occupiedLocations,
      utilizationPercentage:
        storageLocations.length > 0
          ? Math.round(
              (occupiedLocations /
                storageLocations.length) *
                100,
            )
          : 0,
      totalPallets: data.pallets.length,
      palletsInWarehouse,
      unloadedPallets:
        data.pallets.length - palletsInWarehouse,
      totalShuttles: data.shuttles.length,
      activeShuttles,
      idleShuttles,
      maintenanceShuttles,
    };
  })();

  // Initial loading state.
  if (loading && !hasLoaded) {
    return (
      <div className="p-6 text-muted-foreground">
        Loading dashboard...
      </div>
    );
  }

  // Initial failure: no previously loaded data exists.
  if (error && !hasLoaded) {
    return (
      <div className="space-y-4 p-6">
        <h1 className="text-2xl font-bold">
          Dashboard
        </h1>

        <div className="rounded-lg border p-5 space-y-3">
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
          Dashboard
        </h1>
        <p className="text-sm text-muted-foreground">
          Overview of your warehouse operations.
        </p>
      </div>

      {/* Show errors without hiding previously loaded data. */}
      {error && (
        <div className="flex flex-col gap-3 rounded-lg border border-destructive/30 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-destructive">
              Unable to refresh dashboard data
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

      {loading && hasLoaded && !error && (
        <p className="text-sm text-muted-foreground">
          Refreshing dashboard data...
        </p>
      )}

      <InventoryStats stats={stats} />
      <WarehouseSummary stats={stats} />
    </div>
  );
}

export default DashboardPage;
