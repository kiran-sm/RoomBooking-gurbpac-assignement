import { createContext, useContext, useState } from "react";
import { createBooking, calculatePrice } from "../services/bookingService";
import { checkAvailability } from "../services/roomService";

const BookingContext = createContext(null);

export const BookingProvider = ({ children }) => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const book = async (room, startDate, endDate, user) => {
    try {
      setLoading(true);
      setError(null);

      // Check availability first
      const isAvailable = await checkAvailability(
        room.id,
        startDate,
        endDate,
        bookings,
      );

      if (!isAvailable) {
        throw new Error("Room is not available for selected dates");
      }

      const totalPrice = calculatePrice(room.price, startDate, endDate);

      const booking = await createBooking({
        roomId: room.id,
        roomName: room.name,
        roomType: room.type,
        startDate,
        endDate,
        totalPrice,
        userName: user.name,
        userEmail: user.email,
      });

      setBookings((prev) => [...prev, booking]);
      return booking;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const clearError = () => setError(null);

  return (
    <BookingContext.Provider
      value={{ bookings, book, loading, error, clearError }}
    >
      {children}
    </BookingContext.Provider>
  );
};

export const useBooking = () => {
  const context = useContext(BookingContext);
  if (!context)
    throw new Error("useBooking must be used within BookingProvider");
  return context;
};
