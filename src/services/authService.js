import { mockUser } from "./mockData";

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Mock login
export const loginUser = async (email, password) => {
  await delay(800);

  if (email === mockUser.email && password === mockUser.password) {
    const user = { email: mockUser.email, name: mockUser.name };
    localStorage.setItem("user", JSON.stringify(user));
    return user;
  }

  throw new Error("Invalid email or password");
};

// Mock logout
export const logoutUser = () => {
  localStorage.removeItem("user");
};

// Get current logged in user
export const getCurrentUser = () => {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
};
