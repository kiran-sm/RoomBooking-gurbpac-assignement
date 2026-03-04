import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { MemoryRouter } from "react-router-dom";

const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return { ...actual, useNavigate: () => mockNavigate };
});

vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({ user: { name: "John Doe" } }),
}));

const mockBookings = [
  {
    id: 1,
    roomName: "Conference Room A",
    roomType: "Conference",
    startDate: "2026-04-01",
    endDate: "2026-04-03",
    totalPrice: 1000,
    status: "confirmed",
  },
  {
    id: 2,
    roomName: "Meeting Room B",
    roomType: "Meeting",
    startDate: "2026-04-05",
    endDate: "2026-04-07",
    totalPrice: 600,
    status: "confirmed",
  },
];

const mockUseBooking = vi.fn();
vi.mock("../context/BookingContext", () => ({
  useBooking: () => mockUseBooking(),
}));

import MyBookingsPage from "../pages/MyBookingsPage";

const renderMyBookings = () =>
  render(
    <MemoryRouter>
      <MyBookingsPage />
    </MemoryRouter>,
  );

describe("MyBookingsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseBooking.mockReturnValue({ bookings: mockBookings });
  });

  // Renders
  describe("Renders", () => {
    it("renders page heading", () => {
      renderMyBookings();
      expect(screen.getByText("My Bookings")).toBeInTheDocument();
    });

    it("renders user name in subtitle", () => {
      renderMyBookings();
      expect(
        screen.getByText("John Doe's booking history"),
      ).toBeInTheDocument();
    });

    it("renders all bookings", () => {
      renderMyBookings();
      expect(screen.getByText("Conference Room A")).toBeInTheDocument();
      expect(screen.getByText("Meeting Room B")).toBeInTheDocument();
    });

    it("renders booking dates", () => {
      renderMyBookings();
      expect(screen.getByText("2026-04-01")).toBeInTheDocument();
      expect(screen.getByText("2026-04-03")).toBeInTheDocument();
    });

    it("renders booking prices", () => {
      renderMyBookings();
      expect(
        screen.getByText((content) => content.includes("1000")),
      ).toBeInTheDocument();
      expect(
        screen.getByText((content) => content.includes("600")),
      ).toBeInTheDocument();
    });

    it("renders confirmed status badges", () => {
      renderMyBookings();
      const badges = screen.getAllByText((content) =>
        content.includes("confirmed"),
      );
      expect(badges.length).toBeGreaterThanOrEqual(2);
    });

    it("renders back to rooms button", () => {
      renderMyBookings();
      expect(screen.getByText("← Back to Rooms")).toBeInTheDocument();
    });
  });

  // Empty State
  describe("Empty State", () => {
    beforeEach(() => {
      mockUseBooking.mockReturnValue({ bookings: [] });
    });

    it("shows empty state message when no bookings", () => {
      renderMyBookings();
      expect(screen.getByText("No bookings yet")).toBeInTheDocument();
    });

    it("shows empty state icon", () => {
      renderMyBookings();
      expect(screen.getByText("📭")).toBeInTheDocument();
    });

    it("shows browse rooms button when no bookings", () => {
      renderMyBookings();
      expect(screen.getByText("Browse Rooms")).toBeInTheDocument();
    });

    it("navigates to dashboard on browse rooms click", () => {
      renderMyBookings();
      fireEvent.click(screen.getByText("Browse Rooms"));
      expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
    });
  });

  // Navigation
  describe("Navigation", () => {
    it("navigates back to dashboard", () => {
      renderMyBookings();
      fireEvent.click(screen.getByText("← Back to Rooms"));
      expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
    });
  });
});
