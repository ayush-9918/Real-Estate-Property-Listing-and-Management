
import axios from "axios";
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_BASE_URL = import.meta.env.VITE_API_URL;

function Login() {
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // Auto redirect if already logged in
  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (token && role) {
      if (role === "user") {
        navigate("/property", { replace: true });
      } else if (role === "owner") {
        navigate("/post", { replace: true });
      } else {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
      }
    }
  }, [navigate]);

  // Login Function
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);

    try {
      if (!API_BASE_URL) {
        throw new Error("API URL is missing. Check your .env file.");
      }

      console.log("Submitting login data:", { login });

      const response = await axios.post(
        `${API_BASE_URL}/api/auth/login`,
        {
          login,
          password
        }
      );

      console.log("Success Response:", response.data);

      const { token, user } = response.data;

      if (!token || !user || !user.role) {
        throw new Error("Invalid response from server.");
      }

      // Store token and role
      localStorage.setItem("token", token);
      localStorage.setItem("role", user.role);

      alert("🎉 Login Successful!");

      // Role based navigation
      if (user.role === "user") {
        navigate("/property", { replace: true });
      } else if (user.role === "owner") {
        navigate("/post", { replace: true });
      } else {
        localStorage.removeItem("token");
        localStorage.removeItem("role");

        alert("Invalid user role.");
      }

    } catch (error) {
      console.error("Login Error Details:", error);

      if (error.response) {
        alert(
          error.response.data?.message ||
          "Login failed. Please check your credentials."
        );
      } else if (error.request) {
        alert(
          "Network Error: Backend server is not responding. Check your server and CORS settings."
        );
      } else {
        alert(error.message || "Something went wrong.");
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4 py-12 sm:px-6 lg:px-8">

      <div className="w-full max-w-md space-y-6 rounded-2xl border border-gray-100 bg-white p-8 shadow-xl">

        {/* Heading */}
        <div>
          <h2 className="mt-2 text-center text-3xl font-extrabold tracking-tight text-gray-900">
            User Login
          </h2>

          <p className="mt-2 text-center text-sm text-gray-600">
            Welcome back! Please login to your account.
          </p>
        </div>

        {/* Login Form */}
        <form
          className="mt-6 space-y-4"
          onSubmit={handleSubmit}
          autoComplete="off"
        >

          {/* Username or Email */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Username or Email
            </label>

            <input
              type="text"
              name="login_username"
              autoComplete="off"
              required
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              placeholder="Enter your username or email"
              className="relative block w-full appearance-none rounded-lg border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:text-sm"
            />
          </div>

          {/* Password */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Password
            </label>

            <input
              type="password"
              name="login_password"
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="relative block w-full appearance-none rounded-lg border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:text-sm"
            />
          </div>

          {/* Login Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="group relative flex w-full justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-indigo-400"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </div>

        </form>

        {/* Register Link */}
        <p className="mt-4 text-center text-sm text-gray-600">
          Don't have an account?{" "}

          <Link
            to="/signup"
            className="font-medium text-indigo-600 transition-colors hover:text-indigo-500"
          >
            Register here
          </Link>
        </p>

      </div>
    </div>
  );
}

export default Login;
