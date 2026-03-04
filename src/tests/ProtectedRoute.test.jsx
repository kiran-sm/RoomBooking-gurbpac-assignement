import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";

// Mock Navigate
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    Navigate: ({ to }) => <div>Redirected to {to}</div>,
  };
});

vi.mock("../context/AuthContext", () => ({
  useAuth: vi.fn(),
}));

import { useAuth } from "../context/AuthContext";
import ProtectedRoute from "../components/ProtectedRoute";

describe("ProtectedRoute", () => {
  it("renders children when user is logged in", () => {
    useAuth.mockReturnValue({ user: { name: "John Doe" } });
    render(
      <MemoryRouter>
        <ProtectedRoute>
          <div>Protected Content</div>
        </ProtectedRoute>
      </MemoryRouter>,
    );
    expect(screen.getByText("Protected Content")).toBeInTheDocument();
  });

  it("redirects to login when user is not logged in", () => {
    useAuth.mockReturnValue({ user: null });
    render(
      <MemoryRouter>
        <ProtectedRoute>
          <div>Protected Content</div>
        </ProtectedRoute>
      </MemoryRouter>,
    );
    expect(screen.queryByText("Protected Content")).not.toBeInTheDocument();
    expect(screen.getByText("Redirected to /login")).toBeInTheDocument();
  });

  it("does not render children when user is null", () => {
    useAuth.mockReturnValue({ user: null });
    render(
      <MemoryRouter>
        <ProtectedRoute>
          <div>Secret Page</div>
        </ProtectedRoute>
      </MemoryRouter>,
    );
    expect(screen.queryByText("Secret Page")).not.toBeInTheDocument();
  });

  it("renders children when user has email and name", () => {
    useAuth.mockReturnValue({ user: { name: "John", email: "john@test.com" } });
    render(
      <MemoryRouter>
        <ProtectedRoute>
          <div>Dashboard</div>
        </ProtectedRoute>
      </MemoryRouter>,
    );
    expect(screen.getByText("Dashboard")).toBeInTheDocument();
  });
});
