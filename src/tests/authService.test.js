import { describe, it, expect, beforeEach } from "vitest";
import { loginUser, logoutUser, getCurrentUser } from "../services/authService";

describe("authService", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  // loginUser
  describe("loginUser", () => {
    it("returns user object on valid credentials", async () => {
      const user = await loginUser("admin@test.com", "admin123");
      expect(user).toEqual({ email: "admin@test.com", name: "Kiran" });
    });

    it("saves user to localStorage on successful login", async () => {
      await loginUser("admin@test.com", "admin123");
      const stored = JSON.parse(localStorage.getItem("user"));
      expect(stored).toEqual({ email: "admin@test.com", name: "Kiran" });
    });

    it("throws error on invalid email", async () => {
      await expect(loginUser("wrong@test.com", "admin123")).rejects.toThrow(
        "Invalid email or password",
      );
    });

    it("throws error on invalid password", async () => {
      await expect(loginUser("admin@test.com", "wrongpass")).rejects.toThrow(
        "Invalid email or password",
      );
    });

    it("throws error on both invalid credentials", async () => {
      await expect(loginUser("wrong@test.com", "wrongpass")).rejects.toThrow(
        "Invalid email or password",
      );
    });

    it("throws error on empty credentials", async () => {
      await expect(loginUser("", "")).rejects.toThrow(
        "Invalid email or password",
      );
    });
  });

  // logoutUser
  describe("logoutUser", () => {
    it("removes user from localStorage", async () => {
      await loginUser("admin@test.com", "admin123");
      logoutUser();
      expect(localStorage.getItem("user")).toBeNull();
    });

    it("does not throw if user is not logged in", () => {
      expect(() => logoutUser()).not.toThrow();
    });
  });

  // getCurrentUser
  describe("getCurrentUser", () => {
    it("returns user when logged in", async () => {
      await loginUser("admin@test.com", "admin123");
      const user = getCurrentUser();
      expect(user).toEqual({ email: "admin@test.com", name: "Kiran" });
    });

    it("returns null when not logged in", () => {
      const user = getCurrentUser();
      expect(user).toBeNull();
    });

    it("returns null after logout", async () => {
      await loginUser("admin@test.com", "admin123");
      logoutUser();
      expect(getCurrentUser()).toBeNull();
    });
  });
});
