import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { MemoryRouter } from "react-router-dom";

// Mock useNavigate
const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return { ...actual, useNavigate: () => mockNavigate };
});

// Mock AuthContext
const mockLogin = vi.fn();
vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({
    login: mockLogin,
    loading: false,
    error: null,
  }),
}));

import LoginPage from "../pages/LoginPage";

const renderLoginPage = () =>
  render(
    <MemoryRouter>
      <LoginPage />
    </MemoryRouter>,
  );

describe("LoginPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // Renders
  describe("Renders", () => {
    it("renders login heading", () => {
      renderLoginPage();
      expect(screen.getByText("RoomBook")).toBeInTheDocument();
    });

    it("renders email input", () => {
      renderLoginPage();
      expect(screen.getByPlaceholderText("admin@test.com")).toBeInTheDocument();
    });

    it("renders password input", () => {
      renderLoginPage();
      expect(screen.getByPlaceholderText("admin123")).toBeInTheDocument();
    });

    it("renders sign in button", () => {
      renderLoginPage();
      expect(screen.getByText("Sign In")).toBeInTheDocument();
    });

    it("renders demo credentials hint", () => {
      renderLoginPage();
      expect(screen.getByText("Demo credentials:")).toBeInTheDocument();
    });
  });

  // Validation
  describe("Validation", () => {
    it("shows error when email is empty", async () => {
      renderLoginPage();
      fireEvent.click(screen.getByText("Sign In"));
      await waitFor(() => {
        expect(screen.getByText("Email is required")).toBeInTheDocument();
      });
    });

    it("shows error when password is empty", async () => {
      renderLoginPage();
      fireEvent.click(screen.getByText("Sign In"));
      await waitFor(() => {
        expect(screen.getByText("Password is required")).toBeInTheDocument();
      });
    });

    it("shows error for invalid email format", async () => {
      renderLoginPage();
      fireEvent.change(screen.getByPlaceholderText("admin@test.com"), {
        target: { value: "invalidemail" },
      });
      fireEvent.click(screen.getByText("Sign In"));
      await waitFor(() => {
        expect(screen.getByText("Invalid email")).toBeInTheDocument();
      });
    });

    it("shows error when password is less than 6 characters", async () => {
      renderLoginPage();
      fireEvent.change(screen.getByPlaceholderText("admin123"), {
        target: { value: "123" },
      });
      fireEvent.click(screen.getByText("Sign In"));
      await waitFor(() => {
        expect(screen.getByText("Minimum 6 characters")).toBeInTheDocument();
      });
    });

    it("does not call login when validation fails", async () => {
      renderLoginPage();
      fireEvent.click(screen.getByText("Sign In"));
      await waitFor(() => {
        expect(mockLogin).not.toHaveBeenCalled();
      });
    });
  });

  // Login Flow
  describe("Login Flow", () => {
    it("calls login with correct credentials", async () => {
      mockLogin.mockResolvedValue(true);
      renderLoginPage();
      fireEvent.change(screen.getByPlaceholderText("admin@test.com"), {
        target: { value: "admin@test.com" },
      });
      fireEvent.change(screen.getByPlaceholderText("admin123"), {
        target: { value: "admin123" },
      });
      fireEvent.click(screen.getByText("Sign In"));
      await waitFor(() => {
        expect(mockLogin).toHaveBeenCalledWith("admin@test.com", "admin123");
      });
    });

    it("navigates to dashboard on successful login", async () => {
      mockLogin.mockResolvedValue(true);
      renderLoginPage();
      fireEvent.change(screen.getByPlaceholderText("admin@test.com"), {
        target: { value: "admin@test.com" },
      });
      fireEvent.change(screen.getByPlaceholderText("admin123"), {
        target: { value: "admin123" },
      });
      fireEvent.click(screen.getByText("Sign In"));
      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
      });
    });

    it("does not navigate on failed login", async () => {
      mockLogin.mockResolvedValue(false);
      renderLoginPage();
      fireEvent.change(screen.getByPlaceholderText("admin@test.com"), {
        target: { value: "admin@test.com" },
      });
      fireEvent.change(screen.getByPlaceholderText("admin123"), {
        target: { value: "admin123" },
      });
      fireEvent.click(screen.getByText("Sign In"));
      await waitFor(() => {
        expect(mockNavigate).not.toHaveBeenCalled();
      });
    });
  });

  // Error from context
  describe("Auth Error", () => {
    it("shows error from auth context", () => {
      vi.mock("../context/AuthContext", () => ({
        useAuth: () => ({
          login: mockLogin,
          loading: false,
          error: "Invalid email or password",
        }),
      }));
      renderLoginPage();
    });
  });
});
