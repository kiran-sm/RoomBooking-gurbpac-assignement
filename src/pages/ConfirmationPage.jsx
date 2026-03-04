import { useLocation, useNavigate } from "react-router-dom";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";

const ConfirmationPage = () => {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state) {
    navigate("/dashboard");
    return null;
  }

  const { booking, room } = state;

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">
      <Card className="max-w-md w-full text-center">
        {/* Success Icon */}
        <div className="text-6xl mb-4">✅</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-1">
          Booking Confirmed!
        </h2>
        <p className="text-gray-500 text-sm mb-6">
          Your room has been successfully booked
        </p>

        {/* Booking Details */}
        <div className="bg-gray-50 rounded-lg p-4 text-left text-sm mb-6 space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-500">Room</span>
            <span className="font-medium">{booking.roomName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Type</span>
            <span className="font-medium">{booking.roomType}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Check In</span>
            <span className="font-medium">{booking.startDate}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Check Out</span>
            <span className="font-medium">{booking.endDate}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Total</span>
            <span className="font-bold text-blue-600">
              ₹{booking.totalPrice}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Booking ID</span>
            <span className="font-medium text-xs">{booking.id}</span>
          </div>
        </div>

        <div className="flex gap-3">
          <Button
            variant="outline"
            fullWidth
            onClick={() => navigate("/dashboard")}
          >
            Back to Rooms
          </Button>
          <Button fullWidth onClick={() => navigate("/my-bookings")}>
            My Bookings
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default ConfirmationPage;
