import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { BookingProvider, useBooking } from "../context/BookingContext";

// Mock services
vi.mock("../services/bookingService", () => ({
  createBooking: vi.fn(),
  calculatePrice: vi.fn(),
}));

vi.mock("../services/roomService", () => ({
  checkAvailability: vi.fn(),
}));

import { createBooking, calculatePrice } from "../services/bookingService";
import { checkAvailability } from "../services/roomService";

const mockRoom = {
  id: 1,
  name: "Conference Room A",
  type: "Conference",
  price: 500,
};

const mockUser = {
  name: "John Doe",
  email: "admin@test.com",
};

// Test component
const TestComponent = () => {
  const { bookings, book, loading, error, clearError } = useBooking();
  return (
    <div>
      <p data-testid="count">{bookings.length}</p>
      <p data-testid="loading">{loading ? "loading" : "idle"}</p>
      <p data-testid="error">{error || "no error"}</p>
      <button
        onClick={() => book(mockRoom, "2026-04-01", "2026-04-03", mockUser)}
      >
        Book
      </button>
      <button onClick={clearError}>Clear Error</button>
    </div>
  );
};

const renderWithBooking = () =>
  render(
    <BookingProvider>
      <TestComponent />
    </BookingProvider>,
  );

describe("BookingContext", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // Initial State
  describe("Initial State", () => {
    it("starts with empty bookings", () => {
      renderWithBooking();
      expect(screen.getByTestId("count")).toHaveTextContent("0");
    });

    it("starts with idle loading state", () => {
      renderWithBooking();
      expect(screen.getByTestId("loading")).toHaveTextContent("idle");
    });

    it("starts with no error", () => {
      renderWithBooking();
      expect(screen.getByTestId("error")).toHaveTextContent("no error");
    });
  });

  // Booking
  describe("book", () => {
    it("adds booking on success", async () => {
      checkAvailability.mockResolvedValue(true);
      calculatePrice.mockReturnValue(1000);
      createBooking.mockResolvedValue({
        id: 1,
        roomId: 1,
        roomName: "Conference Room A",
        status: "confirmed",
        totalPrice: 1000,
      });
      renderWithBooking();
      fireEvent.click(screen.getByText("Book"));
      await waitFor(() => {
        expect(screen.getByTestId("count")).toHaveTextContent("1");
      });
    });

    it("sets error when room is not available", async () => {
      checkAvailability.mockResolvedValue(false);
      renderWithBooking();
      fireEvent.click(screen.getByText("Book"));
      await waitFor(() => {
        expect(screen.getByTestId("error")).toHaveTextContent(
          "Room is not available for selected dates",
        );
      });
    });

    it("returns null when booking fails", async () => {
      checkAvailability.mockResolvedValue(false);
      let result;
      const TestBook = () => {
        const { book } = useBooking();
        return (
          <button
            onClick={async () => {
              result = await book(
                mockRoom,
                "2026-04-01",
                "2026-04-03",
                mockUser,
              );
            }}
          >
            Book
          </button>
        );
      };
      render(
        <BookingProvider>
          <TestBook />
        </BookingProvider>,
      );
      fireEvent.click(screen.getByText("Book"));
      await waitFor(() => expect(result).toBeNull());
    });

    it("returns booking object on success", async () => {
      checkAvailability.mockResolvedValue(true);
      calculatePrice.mockReturnValue(1000);
      const mockBooking = { id: 1, status: "confirmed", totalPrice: 1000 };
      createBooking.mockResolvedValue(mockBooking);
      let result;
      const TestBook = () => {
        const { book } = useBooking();
        return (
          <button
            onClick={async () => {
              result = await book(
                mockRoom,
                "2026-04-01",
                "2026-04-03",
                mockUser,
              );
            }}
          >
            Book
          </button>
        );
      };
      render(
        <BookingProvider>
          <TestBook />
        </BookingProvider>,
      );
      fireEvent.click(screen.getByText("Book"));
      await waitFor(() => expect(result).toEqual(mockBooking));
    });

    it("does not add booking when unavailable", async () => {
      checkAvailability.mockResolvedValue(false);
      renderWithBooking();
      fireEvent.click(screen.getByText("Book"));
      await waitFor(() => {
        expect(screen.getByTestId("count")).toHaveTextContent("0");
      });
    });
  });

  // clearError
  describe("clearError", () => {
    it("clears error when clearError is called", async () => {
      checkAvailability.mockResolvedValue(false);
      renderWithBooking();
      fireEvent.click(screen.getByText("Book"));
      await waitFor(() => {
        expect(screen.getByTestId("error")).not.toHaveTextContent("no error");
      });
      fireEvent.click(screen.getByText("Clear Error"));
      expect(screen.getByTestId("error")).toHaveTextContent("no error");
    });
  });

  // Hook outside provider
  describe("useBooking hook", () => {
    it("throws error when used outside BookingProvider", () => {
      const consoleError = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});
      expect(() => render(<TestComponent />)).toThrow(
        "useBooking must be used within BookingProvider",
      );
      consoleError.mockRestore();
    });
  });
});
