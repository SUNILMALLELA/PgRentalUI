import API from "../../../services/api";

/* ── user ────────────────────────────────────────────── */
export const createBooking       = (data)          => API.post("/bookings", data);
export const getMyBookings       = ()              => API.get("/bookings/my");

/* ── owner ───────────────────────────────────────────── */
export const getOwnerBookings    = ()              => API.get("/bookings/owner");
export const updateBookingStatus = (id, status)    =>
  API.put(`/bookings/${id}/status`, null, { params: { status } });
