import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { MemoryRouter } from "react-router-dom";

const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return { ...actual, useNavigate: () => mockNavigate };
});

vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({
    user: { name: "John Doe", email: "admin@test.com" },
    logout: vi.fn(),
  }),
}));

vi.mock("../services/roomService", () => ({
  getRooms: vi.fn(),
}));

import { getRooms } from "../services/roomService";
import DashboardPage from "../pages/DashboardPage";

const mockRooms = [
  {
    id: 1,
    name: "Conference Room A",
    type: "Conference",
    price: 500,
    capacity: 10,
    description: "Large conference room",
    amenities: ["WiFi", "AC"],
    image: "https://placehold.co/400x250",
    available: true,
  },
  {
    id: 2,
    name: "Meeting Room B",
    type: "Meeting",
    price: 300,
    capacity: 6,
    description: "Mid-size meeting room",
    amenities: ["WiFi"],
    image: "https://placehold.co/400x250",
    available: false,
  },
];

const renderDashboard = () =>
  render(
    <MemoryRouter>
      <DashboardPage />
    </MemoryRouter>,
  );

describe("DashboardPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // Renders
  describe("Renders", () => {
    it("shows loading spinner initially", () => {
      getRooms.mockImplementation(() => new Promise(() => {}));
      renderDashboard();
      expect(document.querySelector(".animate-spin")).toBeInTheDocument();
    });

    it("renders navbar with brand name", async () => {
      getRooms.mockResolvedValue(mockRooms);
      renderDashboard();
      await waitFor(() => {
        expect(screen.getAllByText("RoomBook")[0]).toBeInTheDocument();
      });
    });

    it("renders user greeting", async () => {
      getRooms.mockResolvedValue(mockRooms);
      renderDashboard();
      await waitFor(() => {
        expect(screen.getByText("Hi, John Doe")).toBeInTheDocument();
      });
    });

    it("renders room list after loading", async () => {
      getRooms.mockResolvedValue(mockRooms);
      renderDashboard();
      await waitFor(() => {
        expect(screen.getByText("Conference Room A")).toBeInTheDocument();
        expect(screen.getByText("Meeting Room B")).toBeInTheDocument();
      });
    });

    it("renders room prices", async () => {
      getRooms.mockResolvedValue(mockRooms);
      renderDashboard();
      await waitFor(() => {
        expect(screen.getByText("₹500/day")).toBeInTheDocument();
        expect(screen.getByText("₹300/day")).toBeInTheDocument();
      });
    });
  });

  // Error State
  describe("Error State", () => {
    it("shows error message when API fails", async () => {
      getRooms.mockRejectedValue(new Error("API Error"));
      renderDashboard();
      await waitFor(() => {
        expect(
          screen.getByText("Failed to load rooms. Please try again."),
        ).toBeInTheDocument();
      });
    });
  });

  // Empty State
  describe("Empty State", () => {
    it("shows empty state when no rooms match filter", async () => {
      getRooms.mockResolvedValue(mockRooms);
      renderDashboard();
      await waitFor(() => screen.getByText("Conference Room A"));
      fireEvent.click(screen.getByText("Huddle"));
      expect(screen.getByText("No rooms found")).toBeInTheDocument();
    });
  });

  // Filter
  describe("Filter", () => {
    it("filters rooms by type", async () => {
      getRooms.mockResolvedValue(mockRooms);
      renderDashboard();
      await waitFor(() => screen.getByText("Conference Room A"));
      fireEvent.click(screen.getByText("Conference"));
      expect(screen.getByText("Conference Room A")).toBeInTheDocument();
      expect(screen.queryByText("Meeting Room B")).not.toBeInTheDocument();
    });

    it("shows all rooms when All filter is selected", async () => {
      getRooms.mockResolvedValue(mockRooms);
      renderDashboard();
      await waitFor(() => screen.getByText("Conference Room A"));
      fireEvent.click(screen.getByText("Conference"));
      fireEvent.click(screen.getByText("All"));
      expect(screen.getByText("Conference Room A")).toBeInTheDocument();
      expect(screen.getByText("Meeting Room B")).toBeInTheDocument();
    });
  });

  // Navigation
  describe("Navigation", () => {
    it("navigates to room detail on available room click", async () => {
      getRooms.mockResolvedValue(mockRooms);
      renderDashboard();
      await waitFor(() => screen.getByText("Conference Room A"));
      fireEvent.click(
        screen.getByText("Conference Room A").closest("div.bg-white"),
      );
      expect(mockNavigate).toHaveBeenCalledWith("/room/1");
    });

    it("navigates to my bookings on button click", async () => {
      getRooms.mockResolvedValue(mockRooms);
      renderDashboard();
      await waitFor(() => screen.getByText("My Bookings"));
      fireEvent.click(screen.getByText("My Bookings"));
      expect(mockNavigate).toHaveBeenCalledWith("/my-bookings");
    });
  });
});
