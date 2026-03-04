import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { AuthProvider, useAuth } from "../context/AuthContext";

// Mock authService
vi.mock("../services/authService", () => ({
  loginUser: vi.fn(),
  logoutUser: vi.fn(),
  getCurrentUser: vi.fn(() => null),
}));

import { loginUser, logoutUser, getCurrentUser } from "../services/authService";

// Test component to access context
const TestComponent = () => {
  const { user, login, logout, loading, error } = useAuth();
  return (
    <div>
      <p data-testid="user">{user ? user.name : "no user"}</p>
      <p data-testid="loading">{loading ? "loading" : "idle"}</p>
      <p data-testid="error">{error || "no error"}</p>
      <button onClick={() => login("admin@test.com", "admin123")}>Login</button>
      <button onClick={logout}>Logout</button>
    </div>
  );
};

const renderWithAuth = () =>
  render(
    <AuthProvider>
      <TestComponent />
    </AuthProvider>,
  );

describe("AuthContext", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getCurrentUser.mockReturnValue(null);
  });

  // Initial State
  describe("Initial State", () => {
    it("renders with no user initially", () => {
      renderWithAuth();
      expect(screen.getByTestId("user")).toHaveTextContent("no user");
    });

    it("renders with idle loading state initially", () => {
      renderWithAuth();
      expect(screen.getByTestId("loading")).toHaveTextContent("idle");
    });

    it("renders with no error initially", () => {
      renderWithAuth();
      expect(screen.getByTestId("error")).toHaveTextContent("no error");
    });

    it("loads user from localStorage if already logged in", () => {
      getCurrentUser.mockReturnValue({
        name: "John Doe",
        email: "admin@test.com",
      });
      renderWithAuth();
      expect(screen.getByTestId("user")).toHaveTextContent("John Doe");
    });
  });

  // Login
  describe("login", () => {
    it("sets user on successful login", async () => {
      loginUser.mockResolvedValue({
        name: "John Doe",
        email: "admin@test.com",
      });
      renderWithAuth();
      fireEvent.click(screen.getByText("Login"));
      await waitFor(() => {
        expect(screen.getByTestId("user")).toHaveTextContent("John Doe");
      });
    });

    it("sets error on failed login", async () => {
      loginUser.mockRejectedValue(new Error("Invalid email or password"));
      renderWithAuth();
      fireEvent.click(screen.getByText("Login"));
      await waitFor(() => {
        expect(screen.getByTestId("error")).toHaveTextContent(
          "Invalid email or password",
        );
      });
    });

    it("returns true on successful login", async () => {
      loginUser.mockResolvedValue({
        name: "John Doe",
        email: "admin@test.com",
      });
      let result;
      const TestLogin = () => {
        const { login } = useAuth();
        return (
          <button
            onClick={async () => {
              result = await login("admin@test.com", "admin123");
            }}
          >
            Login
          </button>
        );
      };
      render(
        <AuthProvider>
          <TestLogin />
        </AuthProvider>,
      );
      fireEvent.click(screen.getByText("Login"));
      await waitFor(() => expect(result).toBe(true));
    });

    it("returns false on failed login", async () => {
      loginUser.mockRejectedValue(new Error("Invalid email or password"));
      let result;
      const TestLogin = () => {
        const { login } = useAuth();
        return (
          <button
            onClick={async () => {
              result = await login("wrong@test.com", "wrong");
            }}
          >
            Login
          </button>
        );
      };
      render(
        <AuthProvider>
          <TestLogin />
        </AuthProvider>,
      );
      fireEvent.click(screen.getByText("Login"));
      await waitFor(() => expect(result).toBe(false));
    });

    it("clears error before new login attempt", async () => {
      loginUser
        .mockRejectedValueOnce(new Error("Invalid email or password"))
        .mockResolvedValueOnce({ name: "John Doe", email: "admin@test.com" });
      renderWithAuth();
      fireEvent.click(screen.getByText("Login"));
      await waitFor(() => {
        expect(screen.getByTestId("error")).toHaveTextContent(
          "Invalid email or password",
        );
      });
      fireEvent.click(screen.getByText("Login"));
      await waitFor(() => {
        expect(screen.getByTestId("error")).toHaveTextContent("no error");
      });
    });
  });

  // Logout
  describe("logout", () => {
    it("clears user on logout", async () => {
      loginUser.mockResolvedValue({
        name: "John Doe",
        email: "admin@test.com",
      });
      renderWithAuth();
      fireEvent.click(screen.getByText("Login"));
      await waitFor(() => {
        expect(screen.getByTestId("user")).toHaveTextContent("John Doe");
      });
      fireEvent.click(screen.getByText("Logout"));
      expect(screen.getByTestId("user")).toHaveTextContent("no user");
    });

    it("calls logoutUser service on logout", async () => {
      loginUser.mockResolvedValue({
        name: "John Doe",
        email: "admin@test.com",
      });
      renderWithAuth();
      fireEvent.click(screen.getByText("Login"));
      await waitFor(
        () => screen.getByTestId("user").textContent === "John Doe",
      );
      fireEvent.click(screen.getByText("Logout"));
      expect(logoutUser).toHaveBeenCalledTimes(1);
    });
  });

  // Hook outside provider
  describe("useAuth hook", () => {
    it("throws error when used outside AuthProvider", () => {
      const consoleError = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});
      expect(() => render(<TestComponent />)).toThrow(
        "useAuth must be used within AuthProvider",
      );
      consoleError.mockRestore();
    });
  });
});
