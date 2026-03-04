import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useBooking } from "../context/BookingContext";
import { getRoomById } from "../services/roomService";
import { calculatePrice } from "../services/bookingService";
import Spinner from "../components/ui/Spinner";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Input from "../components/ui/Input";

const RoomDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { book, loading, error, clearError } = useBooking();
  const navigate = useNavigate();

  const [room, setRoom] = useState(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [pageError, setPageError] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [validation, setValidation] = useState({});

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await getRoomById(id);
        setRoom(data);
      } catch (err) {
        setPageError("Room not found.");
      } finally {
        setPageLoading(false);
      }
    };
    fetch();
  }, [id]);

  const totalPrice =
    startDate && endDate ? calculatePrice(room?.price, startDate, endDate) : 0;

  const validate = () => {
    const errors = {};
    if (!startDate) errors.startDate = "Start date is required";
    if (!endDate) errors.endDate = "End date is required";
    if (startDate && endDate && endDate <= startDate)
      errors.endDate = "End date must be after start date";
    return errors;
  };

  const handleBook = async () => {
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setValidation(errors);
      return;
    }
    const booking = await book(room, startDate, endDate, user);
    if (booking) navigate("/confirmation", { state: { booking, room } });
  };

  if (pageLoading)
    return (
      <div className="py-20">
        <Spinner size="lg" />
      </div>
    );
  if (pageError)
    return (
      <div className="p-8">
        <Alert message={pageError} type="error" />
        <Button onClick={() => navigate("/dashboard")} className="mt-4">
          Back
        </Button>
      </div>
    );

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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Room Info */}
          <Card>
            <img
              src={room.image}
              alt={room.name}
              className="w-full h-48 object-cover rounded-lg mb-4"
            />
            <div className="flex justify-between items-center mb-2">
              <h2 className="text-xl font-bold text-gray-800">{room.name}</h2>
              <Badge label={room.type} variant="info" />
            </div>
            <p className="text-gray-500 text-sm mb-4">{room.description}</p>
            <div className="flex flex-wrap gap-2 mb-4">
              {room.amenities.map((a) => (
                <Badge key={a} label={a} variant="default" />
              ))}
            </div>
            <div className="flex justify-between text-sm text-gray-600">
              <span>
                Capacity: <strong>{room.capacity} people</strong>
              </span>
              <span className="text-blue-600 font-bold text-base">
                ₹{room.price}/day
              </span>
            </div>
          </Card>

          {/* Booking Form */}
          <Card>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Book This Room
            </h3>

            {error && (
              <div className="mb-4">
                <Alert message={error} type="error" onClose={clearError} />
              </div>
            )}

            <div className="flex flex-col gap-4">
              <Input
                label="Start Date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                error={validation.startDate}
                required
              />
              <Input
                label="End Date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                error={validation.endDate}
                required
              />

              {/* Price Preview */}
              {totalPrice > 0 && (
                <div className="bg-blue-50 rounded-lg p-3 text-sm text-blue-700">
                  <div className="flex justify-between">
                    <span>Total Price:</span>
                    <strong>₹{totalPrice}</strong>
                  </div>
                </div>
              )}

              <Button onClick={handleBook} loading={loading} fullWidth>
                Confirm Booking
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default RoomDetailPage;
