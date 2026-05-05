import API from "../../../services/api";

export const loginUser    = (data) => API.post("/auth/login",    data);
export const registerUser = (data) => API.post("/auth/register", data);
