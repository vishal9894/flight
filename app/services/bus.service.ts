
import api from "../lib/axios";
import { BusSearchRequest, BusSearchResponse, BusSeatLayoutRequest, BusSeatLayoutResponse } from "../types/bus";


export const searchBus = async (
  request: BusSearchRequest,
  signal?: AbortSignal,
) => {
  const response = await api.post<BusSearchResponse>(
    "/bus/api/v1/bus/search",
    request,
    { signal },
  );
  const result = response.data;
  const apiError = result.data?.Error;

  if (!result.success || (apiError && apiError.ErrorCode !== 0)) {
    throw new Error(apiError?.ErrorMessage || "Bus search failed.");
  }

  return result;
};



export const getBusSeatLayout = async (
  request: BusSeatLayoutRequest,
  signal?: AbortSignal,
) => {
  const response = await api.post<BusSeatLayoutResponse>(
    "/bus/api/v1/bus/seat-layout",
    request,
    { signal },
  );
  const result = response.data;
  const apiError = result.data?.Error;

  if (!result.success || (apiError && apiError.ErrorCode !== 0)) {
    throw new Error(apiError?.ErrorMessage || "Unable to load the seat layout.");
  }

  return result;
};