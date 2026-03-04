import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";

const mockUseAuth = vi.fn();

vi.mock("../context/AuthContext", () => ({
  AuthProvider: ({ children }) => <div>{children}</div>,
  useAuth: () => mockUseAuth(),
}));

vi.mock("../context/BookingContext", () => ({
  BookingProvider: ({ children }) => <div>{children}</div>,
}));

vi.mock("../pages/LoginPage", () => ({ default: () => <div>Login Page</div> }));
vi.mock("../pages/DashboardPage", () => ({
  default: () => <div>Dashboard Page</div>,
}));
vi.mock("../pages/RoomDetailPage", () => ({
  default: () => <div>Room Detail Page</div>,
}));
vi.mock("../pages/ConfirmationPage", () => ({
  default: () => <div>Confirmation Page</div>,
}));
vi.mock("../pages/MyBookingsPage", () => ({
  default: () => <div>My Bookings Page</div>,
}));

// ProtectedRoute mock that checks user from mockUseAuth
vi.mock("../components/ProtectedRoute", () => ({
  default: ({ children }) => {
    const auth = mockUseAuth();
    if (!auth.user) return <div>Redirected to Login</div>;
    return <div>{children}</div>;
  },
}));

import App from "../App";

describe("App Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // Unauthenticated
  describe("Unauthenticated user (user = null)", () => {
    beforeEach(() => {
      mockUseAuth.mockReturnValue({ user: null });
    });

    it("renders without crashing", () => {
      render(<App />);
      expect(document.body).toBeTruthy();
    });

    it("shows login page on /login route", () => {
      window.history.pushState({}, "", "/login");
      render(<App />);
      expect(screen.getByText("Login Page")).toBeInTheDocument();
    });

    it("redirects /dashboard to login when not authenticated", () => {
      window.history.pushState({}, "", "/dashboard");
      render(<App />);
      expect(screen.getByText("Redirected to Login")).toBeInTheDocument();
      expect(screen.queryByText("Dashboard Page")).not.toBeInTheDocument();
    });

    it("redirects /my-bookings to login when not authenticated", () => {
      window.history.pushState({}, "", "/my-bookings");
      render(<App />);
      expect(screen.getByText("Redirected to Login")).toBeInTheDocument();
      expect(screen.queryByText("My Bookings Page")).not.toBeInTheDocument();
    });

    it("redirects /confirmation to login when not authenticated", () => {
      window.history.pushState({}, "", "/confirmation");
      render(<App />);
      expect(screen.getByText("Redirected to Login")).toBeInTheDocument();
      expect(screen.queryByText("Confirmation Page")).not.toBeInTheDocument();
    });

    it("redirects unknown routes to login when not authenticated", () => {
      window.history.pushState({}, "", "/unknown-route");
      render(<App />);
      expect(screen.getByText("Login Page")).toBeInTheDocument();
    });
  });

  // Authenticated
  describe("Authenticated user (user exists)", () => {
    beforeEach(() => {
      mockUseAuth.mockReturnValue({
        user: { name: "John Doe", email: "admin@test.com" },
      });
    });

    it("redirects /login to dashboard when authenticated", () => {
      window.history.pushState({}, "", "/login");
      render(<App />);
      expect(screen.queryByText("Login Page")).not.toBeInTheDocument();
      expect(screen.getByText("Dashboard Page")).toBeInTheDocument();
    });

    it("renders dashboard page when authenticated", () => {
      window.history.pushState({}, "", "/dashboard");
      render(<App />);
      expect(screen.getByText("Dashboard Page")).toBeInTheDocument();
    });

    it("renders my bookings page when authenticated", () => {
      window.history.pushState({}, "", "/my-bookings");
      render(<App />);
      expect(screen.getByText("My Bookings Page")).toBeInTheDocument();
    });

    it("renders confirmation page when authenticated", () => {
      window.history.pushState({}, "", "/confirmation");
      render(<App />);
      expect(screen.getByText("Confirmation Page")).toBeInTheDocument();
    });

    it("renders room detail page when authenticated", () => {
      window.history.pushState({}, "", "/room/1");
      render(<App />);
      expect(screen.getByText("Room Detail Page")).toBeInTheDocument();
    });

    it("redirects unknown routes to dashboard when authenticated", () => {
      window.history.pushState({}, "", "/unknown-route");
      render(<App />);
      expect(screen.getByText("Dashboard Page")).toBeInTheDocument();
    });
  });
});
