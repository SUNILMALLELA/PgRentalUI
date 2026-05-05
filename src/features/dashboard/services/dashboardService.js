import API from "../../../services/api";

export const getDashboardStats = () => API.get("/user/dashboard/stats");
export const getUserBookings   = () => API.get("/user/dashboard/bookings");
