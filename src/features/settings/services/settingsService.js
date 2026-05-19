import API from "../../../services/api";

export const getSettings    = ()    => API.get("/settings");
export const updateSettings = (dto) => API.put("/settings", dto);
export const deleteAccount  = ()    => API.delete("/settings/account");
