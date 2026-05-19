import API from "../../../services/api";
export const savePg        = (pgId) => API.post(`/saved-pgs/${pgId}`);
export const getMySavedPgs = ()     => API.get("/saved-pgs");
export const unsavePg      = (pgId) => API.delete(`/saved-pgs/${pgId}`);
export const checkIsSaved  = (pgId) => API.get(`/saved-pgs/${pgId}/status`);