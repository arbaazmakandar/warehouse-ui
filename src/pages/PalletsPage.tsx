import { useEffect, useState } from "react";
import axios from "axios";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { authService } from "@/auth/authService";
import type { WarehouseUser } from "@/features/users/user.types";

import { palletService } from "@/features/pallets/palletService";
import PalletTable from "@/features/pallets/PalletTable";
import PalletDetails from "@/features/pallets/PalletDetails";
import PalletForm from "@/features/pallets/PalletForm";

import type { Pallet } from "@/features/pallets/pallet.types";

function PalletsPage() {
  const [pallets, setPallets] = useState<
    Pallet[]
  >([]);
  const [selectedPallet, setSelectedPallet] =
    useState<Pallet | null>(null);
  const [currentUser, setCurrentUser] =
    useState<WarehouseUser | null>(null);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [hasLoaded, setHasLoaded] =
    useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [error, setError] = useState<
    string | null
  >(null);
  const [successMessage, setSuccessMessage] =
    useState<string | null>(null);
  const [unloading, setUnloading] =
    useState(false);
  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setError(null);

      try {
        const [palletResponse, userResponse] =
          await Promise.all([
            palletService.getPallets(),
            authService.getCurrentUser(),
          ]);

        setPallets(palletResponse);
        setCurrentUser(userResponse);
        setHasLoaded(true);

        setSelectedPallet((previous) => {
          if (!previous) return null;

          return (
            palletResponse.find(
              (pallet) =>
                pallet.id === previous.id,
            ) ?? null
          );
        });
      } catch (err) {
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
                "Unable to load pallet data.",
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

    void fetchData();
  }, [retryCount]);

  const filteredPallets = pallets.filter(
    (pallet) =>
      pallet.pallet_number
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );

  const canManagePallets =
    currentUser?.role === "ADMIN" ||
    currentUser?.role === "TECHNICIAN";

  function handlePalletLoaded(
    pallet: Pallet,
    message: string,
  ) {
    setPallets((previous) => [
      pallet,
      ...previous.filter(
        (item) => item.id !== pallet.id,
      ),
    ]);
    setSelectedPallet(pallet);
    setSuccessMessage(message);
    setError(null);
  }

  async function handleUnload(
    locationCode: string,
  ) {
    setUnloading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const response =
        await palletService.unloadPallet({
          location_code: locationCode,
        });

      const updatedPallet = response.pallet;

      setPallets((previous) =>
        previous.map((pallet) =>
          pallet.id === updatedPallet.id
            ? updatedPallet
            : pallet,
        ),
      );

      setSelectedPallet(updatedPallet);
      setSuccessMessage(response.message);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        if (!err.response) {
          setError(
            "Unable to connect to the server.",
          );
        } else if (err.response.status === 400) {
          const detail =
            err.response.data?.detail ||
            err.response.data?.location_code?.[0];

          setError(
            detail ||
              "Unable to unload this pallet.",
          );
        } else if (err.response.status === 403) {
          setError(
            "You do not have permission to unload pallets.",
          );
        } else {
          setError(
            "Unable to unload pallet. Please try again.",
          );
        }
      } else {
        setError("An unexpected error occurred.");
      }
    } finally {
      setUnloading(false);
    }
  }

  if (loading && !hasLoaded) {
    return (
      <div className="p-6 text-muted-foreground">
        Loading pallets...
      </div>
    );
  }

  if (error && !hasLoaded) {
    return (
      <div className="space-y-4 p-6">
        <h1 className="text-2xl font-bold">
          Pallet Inventory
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
          Pallet Inventory & Operations
        </h1>

        <p className="text-sm text-muted-foreground">
          {canManagePallets
            ? "Search, inspect, load, and unload warehouse pallets."
            : "Search and inspect warehouse pallet inventory."}
        </p>
      </div>

      {error && (
        <div className="flex flex-col gap-3 rounded-lg border border-destructive/30 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-destructive">
              Unable to refresh pallet data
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

      {successMessage && (
        <div className="rounded-lg border border-emerald-500/30 p-3 text-sm text-emerald-700">
          {successMessage}
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Input
          placeholder="Search by pallet number..."
          value={search}
          onChange={(event) =>
            setSearch(event.target.value)
          }
          className="sm:max-w-sm"
        />
        <p className="text-sm text-muted-foreground">
          {filteredPallets.length} of{" "}
          {pallets.length} pallets
        </p>
      </div>

      {loading && hasLoaded && !error && (
        <p className="text-sm text-muted-foreground">
          Refreshing pallet data...
        </p>
      )}

      <PalletTable
        pallets={filteredPallets}
        selectedPalletId={
          selectedPallet?.id ?? null
        }
        onSelectPallet={setSelectedPallet}
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <PalletDetails
          pallet={selectedPallet}
          canManagePallets={canManagePallets}
          onUnload={handleUnload}
          unloading={unloading}
        />
        {canManagePallets && (
          <PalletForm
            onSuccess={handlePalletLoaded}
          />
        )}
      </div>
    </div>
  );
}

export default PalletsPage;
