import api, { extractApiError } from "../services/api";

const DESTINATION_MEDIA = {
  goa: {
    country: "India",
    rating: 4.8,
    days: 4,
    image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80",
  },
  manali: {
    country: "India",
    rating: 4.9,
    days: 5,
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=80",
  },
  kashmir: {
    country: "India",
    rating: 4.9,
    days: 6,
    image: "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80",
  },
  jaipur: {
    country: "India",
    rating: 4.7,
    days: 4,
    image: "https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=80",
  },
  kerala: {
    country: "India",
    rating: 4.8,
    days: 5,
    image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80",
  },
  agra: {
    country: "India",
    rating: 4.8,
    days: 3,
    image: "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80",
  },
};

const CATEGORY_FALLBACK_IMAGE = {
  beach: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
  mountain: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80",
  culture: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80",
};

export function enrichDestination(row) {
  const key = String(row.name || "").trim().toLowerCase();
  const media = DESTINATION_MEDIA[key] || {};
  const categoryKey = String(row.category || "").toLowerCase();

  return {
    ...row,
    country: row.country || media.country || "India",
    rating: row.rating || media.rating || 4.8,
    days: row.days || media.days || 5,
    desc: row.description || row.desc || "",
    details: row.details || row.description || "",
    image: row.image || media.image || CATEGORY_FALLBACK_IMAGE[categoryKey] || CATEGORY_FALLBACK_IMAGE.culture,
    high: row.high || ["Curated stay", "Local guided tour", "Flexible dates", "24/7 support"],
  };
}

export async function fetchDestinations(filters = {}) {
  const params = {};
  if (filters.name) params.name = filters.name;
  if (filters.category && filters.category !== "All") params.category = filters.category;
  if (filters.minPrice !== "" && filters.minPrice !== undefined) params.minPrice = filters.minPrice;
  if (filters.maxPrice !== "" && filters.maxPrice !== undefined) params.maxPrice = filters.maxPrice;
  if (filters.sortBy) params.sortBy = filters.sortBy;
  if (filters.order) params.order = filters.order;

  try {
    const res = await api.get("/destinations", { params });
    const rows = res.data?.data || [];
    return {
      count: res.data?.count ?? rows.length,
      data: rows.map(enrichDestination),
    };
  } catch (error) {
    throw new Error(extractApiError(error));
  }
}

export async function fetchDestinationById(id) {
  try {
    const res = await api.get(`/destinations/${encodeURIComponent(id)}`);
    return enrichDestination(res.data.data);
  } catch (error) {
    throw new Error(extractApiError(error));
  }
}

export async function fetchDestinationSummary() {
  try {
    const res = await api.get("/destinations/summary");
    return res.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
}

export async function createDestination(data) {
  try {
    const res = await api.post("/destinations", data);
    return enrichDestination(res.data.data);
  } catch (error) {
    throw new Error(extractApiError(error));
  }
}

export async function updateDestination(id, data) {
  try {
    const res = await api.put(`/destinations/${encodeURIComponent(id)}`, data);
    return enrichDestination(res.data.data);
  } catch (error) {
    throw new Error(extractApiError(error));
  }
}

export async function deleteDestination(id) {
  try {
    const res = await api.delete(`/destinations/${encodeURIComponent(id)}`);
    return res.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
}
