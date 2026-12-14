const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000";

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

/**
 * Enrich a database destination row with UI display defaults without mutating backend schema.
 */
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

async function parseApiResponse(res) {
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const details = Array.isArray(payload.details) ? payload.details.join("; ") : "";
    const message = details
      ? `${payload.error || "Request failed"}: ${details}`
      : payload.error || `Request failed with status ${res.status}`;
    throw new Error(message);
  }
  return payload;
}

export async function fetchDestinations(filters = {}) {
  const params = new URLSearchParams();
  if (filters.name) params.set("name", filters.name);
  if (filters.category && filters.category !== "All") params.set("category", filters.category);
  if (filters.minPrice !== "" && filters.minPrice !== undefined) params.set("minPrice", filters.minPrice);
  if (filters.maxPrice !== "" && filters.maxPrice !== undefined) params.set("maxPrice", filters.maxPrice);
  if (filters.sortBy) params.set("sortBy", filters.sortBy);
  if (filters.order) params.set("order", filters.order);

  const query = params.toString();
  const res = await fetch(`${API_BASE}/api/destinations${query ? `?${query}` : ""}`);
  const payload = await parseApiResponse(res);
  return {
    count: payload.count ?? payload.data.length,
    data: (payload.data || []).map(enrichDestination),
  };
}

export async function fetchDestinationById(id) {
  const res = await fetch(`${API_BASE}/api/destinations/${encodeURIComponent(id)}`);
  const payload = await parseApiResponse(res);
  return enrichDestination(payload.data);
}

export async function fetchDestinationSummary() {
  const res = await fetch(`${API_BASE}/api/destinations/summary`);
  return parseApiResponse(res);
}

export async function createDestination(data) {
  const res = await fetch(`${API_BASE}/api/destinations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const payload = await parseApiResponse(res);
  return enrichDestination(payload.data);
}

export async function updateDestination(id, data) {
  const res = await fetch(`${API_BASE}/api/destinations/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const payload = await parseApiResponse(res);
  return enrichDestination(payload.data);
}

export async function deleteDestination(id) {
  const res = await fetch(`${API_BASE}/api/destinations/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  return parseApiResponse(res);
}
