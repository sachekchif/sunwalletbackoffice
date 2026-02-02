// If you don't have this file, create it
export const isAuthenticated = (): boolean => {
  const token = sessionStorage.getItem("token");
  return !!token;
};

export const getUser = () => {
  const userStr = sessionStorage.getItem("user");
  return userStr ? JSON.parse(userStr) : null;
};

export const logout = () => {
  sessionStorage.removeItem("token");
  sessionStorage.removeItem("user");
  // Optional: Call logout API if needed
};
