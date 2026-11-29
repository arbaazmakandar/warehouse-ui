import api from "@/services/api";
import type {
  Pallet,
  LoadPalletPayload,
  UnloadPalletPayload,
  PalletMutationResponse,
} from "./pallet.types";

export const palletService = {
  async getPallets(): Promise<Pallet[]> {
    const response = await api.get<Pallet[]>(
      "/api/pallets/",
    );
    return response.data;
  },

  async loadPallet(
    payload: LoadPalletPayload,
  ): Promise<PalletMutationResponse> {
    const response =
      await api.post<PalletMutationResponse>(
        "/api/pallets/load/",
        payload,
      );
    return response.data;
  },

  async unloadPallet(
    payload: UnloadPalletPayload,
  ): Promise<PalletMutationResponse> {
    const response =
      await api.post<PalletMutationResponse>(
        "/api/pallets/unload/",
        payload,
      );
    return response.data;
  },
};
