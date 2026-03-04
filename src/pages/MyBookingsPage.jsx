import { useNavigate } from "react-router-dom";
import { useBooking } from "../context/BookingContext";
import { useAuth } from "../context/AuthContext";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";

const MyBookingsPage = () => {
  const { bookings } = useBooking();
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navbar */}
      <nav className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-blue-600">RoomBook</h1>
        <Button variant="outline" onClick={() => navigate("/dashboard")}>
          ← Back to Rooms
        </Button>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800">My Bookings</h2>
          <p className="text-gray-500 text-sm mt-1">
            {user?.name}'s booking history
          </p>
        </div>

        {/* Empty State */}
        {bookings.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <p className="text-5xl mb-4">📭</p>
            <p className="text-xl font-medium">No bookings yet</p>
            <p className="text-sm mt-1 mb-6">Book a room to see it here</p>
            <Button onClick={() => navigate("/dashboard")}>Browse Rooms</Button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {bookings.map((booking) => (
              <Card key={booking.id}>
                <div className="flex justify-between items-start flex-wrap gap-3">
                  <div>
                    <h3 className="font-semibold text-gray-800 text-lg">
                      {booking.roomName}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">
                      Booking ID: {booking.id}
                    </p>
                  </div>
                  <Badge label={booking.status} variant="success" />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 text-sm">
                  <div>
                    <p className="text-gray-400">Type</p>
                    <p className="font-medium">{booking.roomType}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Check In</p>
                    <p className="font-medium">{booking.startDate}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Check Out</p>
                    <p className="font-medium">{booking.endDate}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Total</p>
                    <p className="font-bold text-blue-600">
                      ₹{booking.totalPrice}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookingsPage;
