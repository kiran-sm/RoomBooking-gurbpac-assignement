import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Alert from "../components/ui/Alert";

const LoginPage = () => {
  const { login, loading, error } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
  const [validation, setValidation] = useState({});

  const validate = () => {
    const errors = {};
    if (!form.email) errors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) errors.email = "Invalid email";
    if (!form.password) errors.password = "Password is required";
    else if (form.password.length < 6) errors.password = "Minimum 6 characters";
    return errors;
  };

  const handleSubmit = async () => {
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setValidation(errors);
      return;
    }
    const success = await login(form.email, form.password);
    if (success) navigate("/dashboard");
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-blue-600">RoomBook</h1>
          <p className="text-gray-500 mt-1 text-sm">Sign in to your account</p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-4">
            <Alert message={error} type="error" />
          </div>
        )}

        {/* Form */}
        <div className="flex flex-col gap-4">
          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="admin@test.com"
            error={validation.email}
            required
          />
          <Input
            label="Password"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="admin123"
            error={validation.password}
            required
          />
          <Button onClick={handleSubmit} loading={loading} fullWidth>
            Sign In
          </Button>
        </div>

        {/* Hint */}
        <div className="mt-6 p-3 bg-blue-50 rounded-lg text-center text-xs text-blue-600">
          <p>Demo credentials:</p>
          <p className="font-semibold">admin@test.com / admin123</p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
