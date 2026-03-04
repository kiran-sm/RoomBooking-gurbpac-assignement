import { rooms } from "./mockData";

// Simulate API delay
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Get all rooms
export const getRooms = async () => {
  await delay(800);
  return rooms;
};

// Get single room by ID
export const getRoomById = async (id) => {
  await delay(500);
  const room = rooms.find((r) => r.id === parseInt(id));
  if (!room) throw new Error("Room not found");
  return room;
};

// Check availability
export const checkAvailability = async (
  roomId,
  startDate,
  endDate,
  bookings,
) => {
  await delay(600);

  const conflict = bookings.find(
    (b) =>
      b.roomId === roomId &&
      b.status === "confirmed" &&
      !(
        new Date(endDate) <= new Date(b.startDate) ||
        new Date(startDate) >= new Date(b.endDate)
      ),
  );

  return !conflict;
};
