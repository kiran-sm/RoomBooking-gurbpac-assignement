const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Create a booking
export const createBooking = async (bookingData) => {
  await delay(800);

  const booking = {
    id: Date.now(),
    ...bookingData,
    status: "confirmed",
    createdAt: new Date().toISOString(),
  };

  return booking;
};

// Calculate total price
export const calculatePrice = (pricePerDay, startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  return days * pricePerDay;
};
