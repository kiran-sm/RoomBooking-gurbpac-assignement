import { describe, it, expect } from "vitest";
import {
  getRooms,
  getRoomById,
  checkAvailability,
} from "../services/roomService";

describe("roomService", () => {
  // getRooms
  describe("getRooms", () => {
    it("returns array of rooms", async () => {
      const rooms = await getRooms();
      expect(Array.isArray(rooms)).toBe(true);
    });

    it("returns correct number of rooms", async () => {
      const rooms = await getRooms();
      expect(rooms.length).toBe(6);
    });

    it("each room has required fields", async () => {
      const rooms = await getRooms();
      rooms.forEach((room) => {
        expect(room).toHaveProperty("id");
        expect(room).toHaveProperty("name");
        expect(room).toHaveProperty("type");
        expect(room).toHaveProperty("capacity");
        expect(room).toHaveProperty("price");
        expect(room).toHaveProperty("available");
        expect(room).toHaveProperty("amenities");
      });
    });

    it("returns rooms with valid price (greater than 0)", async () => {
      const rooms = await getRooms();
      rooms.forEach((room) => {
        expect(room.price).toBeGreaterThan(0);
      });
    });

    it("returns rooms with valid capacity (greater than 0)", async () => {
      const rooms = await getRooms();
      rooms.forEach((room) => {
        expect(room.capacity).toBeGreaterThan(0);
      });
    });
  });

  // getRoomById
  describe("getRoomById", () => {
    it("returns correct room by id", async () => {
      const room = await getRoomById(1);
      expect(room.id).toBe(1);
      expect(room.name).toBe("Conference Room A");
    });

    it("returns room with all required fields", async () => {
      const room = await getRoomById(2);
      expect(room).toHaveProperty("id");
      expect(room).toHaveProperty("name");
      expect(room).toHaveProperty("price");
      expect(room).toHaveProperty("amenities");
    });

    it("throws error for non-existent room id", async () => {
      await expect(getRoomById(999)).rejects.toThrow("Room not found");
    });

    it("throws error for invalid id", async () => {
      await expect(getRoomById(0)).rejects.toThrow("Room not found");
    });
  });

  // checkAvailability
  describe("checkAvailability", () => {
    it("returns true when no bookings exist", async () => {
      const result = await checkAvailability(1, "2026-04-01", "2026-04-03", []);
      expect(result).toBe(true);
    });

    it("returns true when booking is for different room", async () => {
      const bookings = [
        {
          roomId: 2,
          startDate: "2026-04-01",
          endDate: "2026-04-03",
          status: "confirmed",
        },
      ];
      const result = await checkAvailability(
        1,
        "2026-04-01",
        "2026-04-03",
        bookings,
      );
      expect(result).toBe(true);
    });

    it("returns false when dates conflict", async () => {
      const bookings = [
        {
          roomId: 1,
          startDate: "2026-04-01",
          endDate: "2026-04-05",
          status: "confirmed",
        },
      ];
      const result = await checkAvailability(
        1,
        "2026-04-02",
        "2026-04-04",
        bookings,
      );
      expect(result).toBe(false);
    });

    it("returns true when new booking starts after existing ends", async () => {
      const bookings = [
        {
          roomId: 1,
          startDate: "2026-04-01",
          endDate: "2026-04-03",
          status: "confirmed",
        },
      ];
      const result = await checkAvailability(
        1,
        "2026-04-03",
        "2026-04-05",
        bookings,
      );
      expect(result).toBe(true);
    });

    it("returns true when new booking ends before existing starts", async () => {
      const bookings = [
        {
          roomId: 1,
          startDate: "2026-04-05",
          endDate: "2026-04-07",
          status: "confirmed",
        },
      ];
      const result = await checkAvailability(
        1,
        "2026-04-01",
        "2026-04-05",
        bookings,
      );
      expect(result).toBe(true);
    });
  });
});
