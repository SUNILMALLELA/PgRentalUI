import API from "../../../services/api";

/* ── public / both roles ──────────────────────────────── */
export const getAllPgs   = ()         => API.get("/pgs");
export const getPgById  = (id)        => API.get(`/pgs/${id}`);
export const searchPgs  = (params)    => API.get("/pgs/search", { params });

/* ── owner only ───────────────────────────────────────── */
export const getMyPgs   = ()          => API.get("/pgs/my");
export const createPg   = (data)      => API.post("/pgs", data);
export const updatePg   = (id, data)  => API.put(`/pgs/${id}`, data);
export const deletePg   = (id)        => API.delete(`/pgs/${id}`);
