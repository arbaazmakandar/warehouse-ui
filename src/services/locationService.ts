import api from "./api";

export const getLocations = async () => {
  const response = await api.get(
    "/api/locations/",
  );
  return response.data;
};
