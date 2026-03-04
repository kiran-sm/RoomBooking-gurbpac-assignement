import { describe, it, expect } from "vitest";
import { createBooking, calculatePrice } from "../services/bookingService";

describe("bookingService", () => {
  // createBooking
  describe("createBooking", () => {
    it("returns booking object with correct data", async () => {
      const data = {
        roomId: 1,
        roomName: "Conference Room A",
        roomType: "Conference",
        startDate: "2026-04-01",
        endDate: "2026-04-03",
        totalPrice: 1000,
        userName: "Kiran",
        userEmail: "admin@test.com",
      };
      const booking = await createBooking(data);
      expect(booking.roomId).toBe(1);
      expect(booking.roomName).toBe("Conference Room A");
      expect(booking.totalPrice).toBe(1000);
    });

    it("returns booking with status confirmed", async () => {
      const booking = await createBooking({ roomId: 1, totalPrice: 500 });
      expect(booking.status).toBe("confirmed");
    });

    it("returns booking with unique id", async () => {
      const booking1 = await createBooking({ roomId: 1 });
      const booking2 = await createBooking({ roomId: 2 });
      expect(booking1.id).not.toBe(booking2.id);
    });

    it("returns booking with createdAt timestamp", async () => {
      const booking = await createBooking({ roomId: 1 });
      expect(booking.createdAt).toBeDefined();
      expect(new Date(booking.createdAt)).toBeInstanceOf(Date);
    });
  });

  // calculatePrice
  describe("calculatePrice", () => {
    it("calculates correct price for 1 day", () => {
      const price = calculatePrice(500, "2026-04-01", "2026-04-02");
      expect(price).toBe(500);
    });

    it("calculates correct price for multiple days", () => {
      const price = calculatePrice(500, "2026-04-01", "2026-04-04");
      expect(price).toBe(1500);
    });

    it("calculates correct price for 7 days", () => {
      const price = calculatePrice(300, "2026-04-01", "2026-04-08");
      expect(price).toBe(2100);
    });

    it("returns 0 for same start and end date", () => {
      const price = calculatePrice(500, "2026-04-01", "2026-04-01");
      expect(price).toBe(0);
    });

    it("works correctly with different room prices", () => {
      expect(calculatePrice(1000, "2026-04-01", "2026-04-03")).toBe(2000);
      expect(calculatePrice(150, "2026-04-01", "2026-04-03")).toBe(300);
      expect(calculatePrice(1200, "2026-04-01", "2026-04-03")).toBe(2400);
    });
  });
});
