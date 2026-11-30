import {
  useCallback,
  useEffect,
  useState,
} from "react";
import axios from "axios";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { warehouseService } from "@/features/warehouse/warehouseService";
import { palletService } from "./palletService";

import type { WarehouseLocation } from "@/features/warehouse/warehouse.types";
import type {
  LoadPalletPayload,
  Pallet,
} from "./pallet.types";

interface PalletFormProps {
  onSuccess: (
    pallet: Pallet,
    message: string,
  ) => void;
}

function PalletForm({
  onSuccess,
}: PalletFormProps) {
  const [locations, setLocations] = useState<
    WarehouseLocation[]
  >([]);

  const [loadingLocations, setLoadingLocations] =
    useState(true);

  const [locationsError, setLocationsError] =
    useState<string | null>(null);
  const [formData, setFormData] = useState({
    pallet_number: "",
    barcode: "",
    product_name: "",
    quantity: "",
    location_code: "",
  });

  const [submitting, setSubmitting] =
    useState(false);
  const [error, setError] = useState<
    string | null
  >(null);

  const loadAvailableLocations =
    useCallback(async () => {
      setLoadingLocations(true);
      setLocationsError(null);

      try {
        const response =
          await warehouseService.getLocations();

        setLocations(response);
      } catch (err) {
        if (axios.isAxiosError(err)) {
          setLocationsError(
            err.response?.data?.detail ||
              "Unable to load available locations.",
          );
        } else {
          setLocationsError(
            "Unable to load available locations.",
          );
        }
      } finally {
        setLoadingLocations(false);
      }
    }, []);

  useEffect(() => {
    void loadAvailableLocations();
  }, [loadAvailableLocations]);

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    setError(null);

    if (!formData.location_code) {
      setError(
        "Please select a storage location.",
      );
      return;
    }

    const quantity = Number(formData.quantity);

    if (
      !Number.isInteger(quantity) ||
      quantity <= 0
    ) {
      setError(
        "Quantity must be a positive whole number.",
      );
      return;
    }

    const payload: LoadPalletPayload = {
      pallet_number:
        formData.pallet_number.trim(),
      barcode: formData.barcode.trim(),
      product_name: formData.product_name.trim(),
      quantity,
      location_code: formData.location_code,
    };

    if (
      !payload.pallet_number ||
      !payload.barcode ||
      !payload.product_name
    ) {
      setError("Please complete all fields.");
      return;
    }

    setSubmitting(true);

    try {
      const response =
        await palletService.loadPallet(payload);

      setFormData({
        pallet_number: "",
        barcode: "",
        product_name: "",
        quantity: "",
        location_code: "",
      });

      await loadAvailableLocations();

      onSuccess(
        response.pallet,
        response.message,
      );
    } catch (err) {
      if (axios.isAxiosError(err)) {
        if (!err.response) {
          setError(
            err.code === "ECONNABORTED"
              ? "The server is taking too long to respond. Please try again."
              : "Unable to connect to the server. Please check whether the backend is running.",
          );
        } else if (err.response.status === 400) {
          const data = err.response.data;

          const validationErrors = [
            data?.detail,
            data?.pallet_number,
            data?.barcode,
            data?.location_code,
            data?.product_name,
            data?.quantity,
          ].flatMap((error) =>
            Array.isArray(error)
              ? error
              : error
                ? [error]
                : [],
          );

          setError(
            validationErrors.length > 0
              ? validationErrors.join("\n")
              : "Invalid pallet details. Please check your input.",
          );
        } else if (err.response.status === 403) {
          setError(
            "You do not have permission to load pallets.",
          );
        } else if (err.response.status >= 500) {
          setError(
            "Server error. Please try again later.",
          );
        } else {
          setError(
            err.response.data?.detail ||
              "Unable to load pallet. Please try again.",
          );
        }
      } else {
        setError("An unexpected error occurred.");
      }
    } finally {
      setSubmitting(false);
    }
  }
  const availableLocations = locations
    .filter(
      (location) =>
        location.location_type === "STORAGE" &&
        !location.is_occupied,
    )
    .sort((a, b) => a.code.localeCompare(b.code));
  return (
    <Card>
      <CardHeader>
        <CardTitle>Load New Pallet</CardTitle>
      </CardHeader>

      <CardContent>
        <form
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          <div className="space-y-2">
            <label
              htmlFor="pallet_number"
              className="text-sm font-medium"
            >
              Pallet Number
            </label>
            <Input
              id="pallet_number"
              name="pallet_number"
              value={formData.pallet_number}
              onChange={handleChange}
              placeholder="e.g. PAL-1001"
              required
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="barcode"
              className="text-sm font-medium"
            >
              Barcode
            </label>
            <Input
              id="barcode"
              name="barcode"
              value={formData.barcode}
              onChange={handleChange}
              placeholder="Enter barcode"
              required
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="product_name"
              className="text-sm font-medium"
            >
              Product Name
            </label>
            <Input
              id="product_name"
              name="product_name"
              value={formData.product_name}
              onChange={handleChange}
              placeholder="Enter product name"
              required
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="quantity"
              className="text-sm font-medium"
            >
              Quantity
            </label>
            <Input
              id="quantity"
              name="quantity"
              type="number"
              min="1"
              step="1"
              value={formData.quantity}
              onChange={handleChange}
              placeholder="Enter quantity"
              required
            />
          </div>
          <div className="space-y-2">
            <label
              htmlFor="location_code"
              className="text-sm font-medium"
            >
              Storage Location
            </label>

            <p className="text-xs text-muted-foreground">
              Select an available storage location
              for this pallet.
            </p>

            <select
              id="location_code"
              name="location_code"
              value={formData.location_code}
              onChange={(event) =>
                setFormData((previous) => ({
                  ...previous,
                  location_code:
                    event.target.value,
                }))
              }
              disabled={
                loadingLocations ||
                !!locationsError ||
                availableLocations.length === 0
              }
              required
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="">
                {loadingLocations
                  ? "Loading locations..."
                  : availableLocations.length ===
                      0
                    ? "No available locations"
                    : "Select a storage location"}
              </option>

              {availableLocations.map(
                (location) => (
                  <option
                    key={location.id}
                    value={location.code}
                  >
                    {location.code}
                  </option>
                ),
              )}
            </select>

            {locationsError && (
              <div className="space-y-2">
                <p className="text-sm text-destructive">
                  {locationsError}
                </p>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    void loadAvailableLocations()
                  }
                  disabled={loadingLocations}
                >
                  Retry
                </Button>
              </div>
            )}

            {!loadingLocations &&
              !locationsError && (
                <p className="text-xs text-muted-foreground">
                  {availableLocations.length}{" "}
                  available storage locations
                </p>
              )}
          </div>

          {error && (
            <p className="text-sm text-destructive whitespace-pre-line">
              {error}
            </p>
          )}

          <Button
            type="submit"
            className="w-full"
            disabled={
              submitting || loadingLocations
            }
          >
            {submitting
              ? "Loading Pallet..."
              : "Load Pallet"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

export default PalletForm;
