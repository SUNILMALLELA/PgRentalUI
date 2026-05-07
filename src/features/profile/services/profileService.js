import API from "../../../services/api";
export const getUserInfo = () =>
  API.get("/user/profile");
export const updateUserProfile = (data) =>
  API.put("/user/update", data);
export const changePassword = (data) =>
  API.put("/user/change-password", data);