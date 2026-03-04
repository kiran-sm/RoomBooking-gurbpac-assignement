import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { MemoryRouter } from "react-router-dom";

const mockNavigate = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => ({ id: "1" }),
  };
});

vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({
    user: { name: "John Doe", email: "admin@test.com" },
  }),
}));

const mockBook = vi.fn();
const mockClearError = vi.fn();
const mockUseBooking = vi.fn();

vi.mock("../context/BookingContext", () => ({
  useBooking: () => mockUseBooking(),
}));

vi.mock("../services/roomService", () => ({
  getRoomById: vi.fn(),
}));

vi.mock("../services/bookingService", () => ({
  calculatePrice: vi.fn(),
}));

import { getRoomById } from "../services/roomService";
import { calculatePrice } from "../services/bookingService";
import RoomDetailPage from "../pages/RoomDetailPage";

const mockRoom = {
  id: 1,
  name: "Conference Room A",
  type: "Conference",
  price: 500,
  capacity: 10,
  description: "Large conference room",
  amenities: ["WiFi", "AC"],
  image: "https://placehold.co/400x250",
  available: true,
};

const renderRoomDetail = () =>
  render(
    <MemoryRouter>
      <RoomDetailPage />
    </MemoryRouter>,
  );

describe("RoomDetailPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getRoomById.mockResolvedValue(mockRoom);
    calculatePrice.mockReturnValue(1000);
    mockUseBooking.mockReturnValue({
      book: mockBook,
      loading: false,
      error: null,
      clearError: mockClearError,
    });
  });

  // Renders
  describe("Renders", () => {
    it("shows loading spinner initially", () => {
      getRoomById.mockImplementation(() => new Promise(() => {}));
      renderRoomDetail();
      expect(document.querySelector(".animate-spin")).toBeInTheDocument();
    });

    it("renders room name after loading", async () => {
      renderRoomDetail();
      await waitFor(() => {
        expect(screen.getByText("Conference Room A")).toBeInTheDocument();
      });
    });

    it("renders room description", async () => {
      renderRoomDetail();
      await waitFor(() => {
        expect(screen.getByText("Large conference room")).toBeInTheDocument();
      });
    });

    it("renders room amenities", async () => {
      renderRoomDetail();
      await waitFor(() => {
        expect(screen.getByText("WiFi")).toBeInTheDocument();
        expect(screen.getByText("AC")).toBeInTheDocument();
      });
    });

    it("renders room capacity", async () => {
      renderRoomDetail();
      await waitFor(() => {
        expect(screen.getByText("10 people")).toBeInTheDocument();
      });
    });

    it("renders room price", async () => {
      renderRoomDetail();
      await waitFor(() => {
        expect(screen.getByText("₹500/day")).toBeInTheDocument();
      });
    });

    it("renders booking form", async () => {
      renderRoomDetail();
      await waitFor(() => {
        expect(screen.getByText("Book This Room")).toBeInTheDocument();
      });
    });

    it("renders confirm booking button", async () => {
      renderRoomDetail();
      await waitFor(() => {
        expect(screen.getByText("Confirm Booking")).toBeInTheDocument();
      });
    });
  });

  // Error State
  describe("Error State", () => {
    it("shows error when room not found", async () => {
      getRoomById.mockRejectedValue(new Error("Room not found"));
      renderRoomDetail();
      await waitFor(() => {
        expect(screen.getByText("Room not found.")).toBeInTheDocument();
      });
    });

    it("shows back button on error state", async () => {
      getRoomById.mockRejectedValue(new Error("Room not found"));
      renderRoomDetail();
      await waitFor(() => {
        expect(screen.getByText("Room not found.")).toBeInTheDocument();
        expect(screen.getByText("Back")).toBeInTheDocument();
      });
    });

    it("navigates to dashboard on back button in error state", async () => {
      getRoomById.mockRejectedValue(new Error("Room not found"));
      renderRoomDetail();
      await waitFor(() => screen.getByText("Back"));
      fireEvent.click(screen.getByText("Back"));
      expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
    });
  });

  // Validation
  describe("Validation", () => {
    it("shows error when start date is empty", async () => {
      renderRoomDetail();
      await waitFor(() => screen.getByText("Confirm Booking"));
      fireEvent.click(screen.getByText("Confirm Booking"));
      await waitFor(() => {
        expect(screen.getByText("Start date is required")).toBeInTheDocument();
      });
    });

    it("shows error when end date is empty", async () => {
      renderRoomDetail();
      await waitFor(() => screen.getByText("Confirm Booking"));
      fireEvent.click(screen.getByText("Confirm Booking"));
      await waitFor(() => {
        expect(screen.getByText("End date is required")).toBeInTheDocument();
      });
    });

    it("shows error when end date is before start date", async () => {
      renderRoomDetail();
      await waitFor(() => screen.getByText("Confirm Booking"));
      const inputs = document.querySelectorAll('input[type="date"]');
      fireEvent.change(inputs[0], { target: { value: "2026-04-05" } });
      fireEvent.change(inputs[1], { target: { value: "2026-04-03" } });
      fireEvent.click(screen.getByText("Confirm Booking"));
      await waitFor(() => {
        expect(
          screen.getByText("End date must be after start date"),
        ).toBeInTheDocument();
      });
    });

    it("does not call book when validation fails", async () => {
      renderRoomDetail();
      await waitFor(() => screen.getByText("Confirm Booking"));
      fireEvent.click(screen.getByText("Confirm Booking"));
      await waitFor(() => {
        expect(mockBook).not.toHaveBeenCalled();
      });
    });
  });

  // Price Preview
  describe("Price Preview", () => {
    it("shows total price when valid dates selected", async () => {
      calculatePrice.mockReturnValue(1000);
      renderRoomDetail();
      await waitFor(() => screen.getByText("Confirm Booking"));
      const inputs = document.querySelectorAll('input[type="date"]');
      fireEvent.change(inputs[0], { target: { value: "2026-04-01" } });
      fireEvent.change(inputs[1], { target: { value: "2026-04-03" } });
      await waitFor(() => {
        expect(screen.getByText("Total Price:")).toBeInTheDocument();
      });
    });
  });

  // Booking flow
  describe("Booking Flow", () => {
    it("calls book with correct arguments", async () => {
      mockBook.mockResolvedValue({ id: 1, status: "confirmed" });
      renderRoomDetail();
      await waitFor(() => screen.getByText("Confirm Booking"));
      const inputs = document.querySelectorAll('input[type="date"]');
      fireEvent.change(inputs[0], { target: { value: "2026-04-01" } });
      fireEvent.change(inputs[1], { target: { value: "2026-04-03" } });
      fireEvent.click(screen.getByText("Confirm Booking"));
      await waitFor(() => {
        expect(mockBook).toHaveBeenCalledWith(
          mockRoom,
          "2026-04-01",
          "2026-04-03",
          { name: "John Doe", email: "admin@test.com" },
        );
      });
    });

    it("navigates to confirmation on successful booking", async () => {
      const mockBooking = { id: 1, status: "confirmed" };
      mockBook.mockResolvedValue(mockBooking);
      renderRoomDetail();
      await waitFor(() => screen.getByText("Confirm Booking"));
      const inputs = document.querySelectorAll('input[type="date"]');
      fireEvent.change(inputs[0], { target: { value: "2026-04-01" } });
      fireEvent.change(inputs[1], { target: { value: "2026-04-03" } });
      fireEvent.click(screen.getByText("Confirm Booking"));
      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith("/confirmation", {
          state: { booking: mockBooking, room: mockRoom },
        });
      });
    });

    it("does not navigate when booking fails", async () => {
      mockBook.mockResolvedValue(null);
      renderRoomDetail();
      await waitFor(() => screen.getByText("Confirm Booking"));
      const inputs = document.querySelectorAll('input[type="date"]');
      fireEvent.change(inputs[0], { target: { value: "2026-04-01" } });
      fireEvent.change(inputs[1], { target: { value: "2026-04-03" } });
      fireEvent.click(screen.getByText("Confirm Booking"));
      await waitFor(() => {
        expect(mockNavigate).not.toHaveBeenCalledWith(
          "/confirmation",
          expect.anything(),
        );
      });
    });

    it("shows booking error from context", async () => {
      mockUseBooking.mockReturnValue({
        book: mockBook,
        loading: false,
        error: "Room is not available for selected dates",
        clearError: mockClearError,
      });
      renderRoomDetail();
      await waitFor(() => {
        expect(
          screen.getByText("Room is not available for selected dates"),
        ).toBeInTheDocument();
      });
    });
  });

  // Navigation
  describe("Navigation", () => {
    it("navigates back to dashboard on back button click", async () => {
      renderRoomDetail();
      await waitFor(() => screen.getByText("← Back to Rooms"));
      fireEvent.click(screen.getByText("← Back to Rooms"));
      expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
    });
  });
});
