export const getToken = () => {
  return localStorage.getItem("accessToken");
};

export const isAdminLoggedIn = () => {
  return !!getToken() && localStorage.getItem("role") === "admin";
};
