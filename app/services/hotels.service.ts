import api from "../lib/axios";


export const FetchCities = async () => {
  try {
    const response = await api.get("/hotel/api/hotels/cities", {
        params: {
              countryCode: "IN"
,
        },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching cities:", error);
    throw error;
  }
};