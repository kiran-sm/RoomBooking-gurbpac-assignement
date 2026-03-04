import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { MemoryRouter } from "react-router-dom";

const mockNavigate = vi.fn();
const mockUseLocation = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useLocation: () => mockUseLocation(),
  };
});

import ConfirmationPage from "../pages/ConfirmationPage";

const mockState = {
  booking: {
    id: 123456,
    roomName: "Conference Room A",
    roomType: "Conference",
    startDate: "2026-04-01",
    endDate: "2026-04-03",
    totalPrice: 1000,
  },
  room: { id: 1, name: "Conference Room A" },
};

const renderConfirmation = () =>
  render(
    <MemoryRouter>
      <ConfirmationPage />
    </MemoryRouter>,
  );

describe("ConfirmationPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseLocation.mockReturnValue({ state: mockState });
  });

  // Renders
  describe("Renders", () => {
    it("renders confirmation heading", () => {
      renderConfirmation();
      expect(screen.getByText("Booking Confirmed!")).toBeInTheDocument();
    });

    it("renders success icon", () => {
      renderConfirmation();
      expect(screen.getByText("✅")).toBeInTheDocument();
    });

    it("renders room name", () => {
      renderConfirmation();
      expect(screen.getByText("Conference Room A")).toBeInTheDocument();
    });

    it("renders check in date", () => {
      renderConfirmation();
      expect(screen.getByText("2026-04-01")).toBeInTheDocument();
    });

    it("renders check out date", () => {
      renderConfirmation();
      expect(screen.getByText("2026-04-03")).toBeInTheDocument();
    });

    it("renders total price", () => {
      renderConfirmation();
      expect(
        screen.getByText((content) => content.includes("1000")),
      ).toBeInTheDocument();
    });

    it("renders booking id", () => {
      renderConfirmation();
      expect(
        screen.getByText((content) => content.includes("123456")),
      ).toBeInTheDocument();
    });

    it("renders back to rooms button", () => {
      renderConfirmation();
      expect(screen.getByText("Back to Rooms")).toBeInTheDocument();
    });

    it("renders my bookings button", () => {
      renderConfirmation();
      expect(screen.getByText("My Bookings")).toBeInTheDocument();
    });
  });

  // Navigation
  describe("Navigation", () => {
    it("navigates to dashboard on back button click", () => {
      renderConfirmation();
      fireEvent.click(screen.getByText("Back to Rooms"));
      expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
    });

    it("navigates to my bookings on button click", () => {
      renderConfirmation();
      fireEvent.click(screen.getByText("My Bookings"));
      expect(mockNavigate).toHaveBeenCalledWith("/my-bookings");
    });
  });

  // No State
  describe("No State", () => {
    it("redirects to dashboard when state is null", () => {
      mockUseLocation.mockReturnValue({ state: null });
      renderConfirmation();
      expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
    });

    it("does not render content when state is null", () => {
      mockUseLocation.mockReturnValue({ state: null });
      renderConfirmation();
      expect(screen.queryByText("Booking Confirmed!")).not.toBeInTheDocument();
    });
  });
});
