export type PalletStatus =
  | "IN_WAREHOUSE"
  | "UNLOADED";

export interface Pallet {
  id: number;
  pallet_number: string;
  barcode: string;
  product_name: string;
  quantity: number;
  location_code: string | null;
  status: PalletStatus;
  loaded_at: string | null;
  unloaded_at: string | null;
}

export interface LoadPalletPayload {
  pallet_number: string;
  barcode: string;
  product_name: string;
  quantity: number;
  location_code: string;
}

export interface UnloadPalletPayload {
  location_code: string;
}

export interface PalletMutationResponse {
  message: string;
  pallet: Pallet;
}
