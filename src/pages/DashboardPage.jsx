import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getRooms } from "../services/roomService";
import Button from "../components/ui/Button";
import Spinner from "../components/ui/Spinner";
import Alert from "../components/ui/Alert";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";

const DashboardPage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("All");

  const types = [
    "All",
    "Conference",
    "Meeting",
    "Board",
    "Training",
    "Huddle",
    "Executive",
  ];

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        setLoading(true);
        const data = await getRooms();
        setRooms(data);
      } catch (err) {
        setError("Failed to load rooms. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchRooms();
  }, []);

  const filtered =
    filter === "All" ? rooms : rooms.filter((r) => r.type === filter);

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navbar */}
      <nav className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-blue-600">RoomBook</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">Hi, {user?.name}</span>
          <Button variant="outline" onClick={() => navigate("/my-bookings")}>
            My Bookings
          </Button>
          <Button variant="danger" onClick={logout}>
            Logout
          </Button>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Page Title */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Available Rooms</h2>
          <p className="text-gray-500 text-sm mt-1">Select a room to book</p>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 flex-wrap mb-6">
          {types.map((type) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all cursor-pointer
                ${
                  filter === type
                    ? "bg-blue-600 text-white"
                    : "bg-white text-gray-600 hover:bg-blue-50 border border-gray-200"
                }`}
            >
              {type}
            </button>
          ))}
        </div>

        {/* Loading */}
        {loading && (
          <div className="py-20">
            <Spinner size="lg" />
          </div>
        )}

        {/* Error */}
        {error && <Alert message={error} type="error" />}

        {/* Empty State */}
        {!loading && !error && filtered.length === 0 && (
          <div className="text-center py-20 text-gray-400">
            <p className="text-xl">No rooms found</p>
            <p className="text-sm mt-1">Try a different filter</p>
          </div>
        )}

        {/* Room Grid */}
        {!loading && !error && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((room) => (
              <Card
                key={room.id}
                onClick={() => room.available && navigate(`/room/${room.id}`)}
                className={
                  !room.available ? "opacity-50 cursor-not-allowed" : ""
                }
              >
                <img
                  src={room.image}
                  alt={room.name}
                  className="w-full h-40 object-cover rounded-lg mb-3"
                />
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-gray-800">{room.name}</h3>
                  <Badge
                    label={room.available ? "Available" : "Booked"}
                    variant={room.available ? "success" : "danger"}
                  />
                </div>
                <p className="text-sm text-gray-500 mb-3">{room.description}</p>
                <div className="flex flex-wrap gap-1 mb-3">
                  {room.amenities.map((a) => (
                    <Badge key={a} label={a} variant="info" />
                  ))}
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-blue-600 font-bold">
                    ₹{room.price}/day
                  </span>
                  <span className="text-xs text-gray-400">
                    Capacity: {room.capacity}
                  </span>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
