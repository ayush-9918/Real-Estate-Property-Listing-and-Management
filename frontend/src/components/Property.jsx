import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import Person2Icon from '@mui/icons-material/Person2';
import FavoriteIcon from '@mui/icons-material/Favorite';
import LogoutIcon from '@mui/icons-material/Logout';
import { Drawer, IconButton } from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import { jwtDecode } from 'jwt-decode';

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000";

export default function Property() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeQuery, setActiveQuery] = useState("");
  const [authError, setAuthError] = useState(false);
  const [userId, setUserId] = useState(""); // User ID को स्टोर करने के लिए स्टेट

  // Drawer Open/Close State
  const [drawerOpen, setDrawerOpen] = useState(false);

  // ==========================
  // Logout Function (लॉग आउट)
  // ==========================
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login", { replace: true });
  };

  // ==========================
  // Fetch Properties
  // ==========================
  const loadProperties = useCallback(async (query = "") => {
    const token = localStorage.getItem("token");

    if (!token) {
      setAuthError(true);
      setData([]);
      return;
    }

    try {
      // Secure token decoding inside try-catch block
      const decode = jwtDecode(token);
      if (decode && decode.id) {
        setUserId(decode.id); // State में User ID सेट करें ताकि Drawer में इस्तेमाल हो सके
      }

      setLoading(true);
      setAuthError(false);

      const cleanQuery = query.trim();

      const url =
        cleanQuery === ""
          ? `${API_BASE_URL}/api/user/fetchPost`
          : `${API_BASE_URL}/api/user/searchPost?search=${encodeURIComponent(
              cleanQuery
            )}`;

      const response = await axios.get(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        withCredentials: true,
      });

      if (response.data.success) {
        setData(response.data.data || []);
      } else {
        setData([]);
      }
    } catch (err) {
      console.error(err);

      if (err.response?.status === 401 || err.response?.status === 403) {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        setAuthError(true);
      }

      setData([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProperties();
  }, [loadProperties]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const query = search.trim();
      setActiveQuery(query);
      loadProperties(query);
    }, 500);

    return () => clearTimeout(timer);
  }, [search, loadProperties]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const query = search.trim();
    setActiveQuery(query);
    loadProperties(query);
  };

  const handleClear = () => {
    setSearch("");
    setActiveQuery("");
    loadProperties("");
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-5">
      <div className="max-w-7xl mx-auto">
        
        {/* Top bar with Menu Button Only */}
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={() => setDrawerOpen(true)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-gray-700 bg-white border border-gray-200 hover:bg-gray-100 rounded-xl shadow-sm hover:shadow transition-all duration-200"
          >
            <MenuIcon fontSize="small" className="text-gray-600" /> Menu
          </button>
          <div />
        </div>

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
            Find Your <span className="text-blue-600 drop-shadow-sm">Dream Home</span>
          </h1>
          <p className="text-gray-500 mt-2 text-base">
            Search premium properties by title or location.
          </p>
        </div>

        {/* Search Input Box */}
        <form
          onSubmit={handleSubmit}
          className="flex gap-3 mb-10 max-w-3xl mx-auto"
        >
          <input
            type="text"
            placeholder="Search by title, location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm transition"
          />
          <button
            type="submit"
            className="bg-blue-600 text-white px-6 font-medium rounded-xl hover:bg-blue-700 active:scale-95 shadow-md shadow-blue-100 transition-all duration-200"
          >
            Search
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="border border-gray-300 bg-white text-gray-700 px-6 font-medium rounded-xl hover:bg-gray-50 active:scale-95 transition-all duration-200"
          >
            Clear
          </button>
        </form>

        {/* Beautified Material UI Left Drawer */}
        <Drawer
          anchor="left"
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          disableRestoreFocus // aria-hidden और फोकस वाले एरर को ठीक करने के लिए
          slotProps={{
            paper: {
              className: "w-80 bg-white shadow-2xl flex flex-col h-full"
            }
          }}
        >
          {/* Drawer Header */}
          <div className="flex justify-between items-center px-6 py-5 border-b border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 tracking-wide">Navigation</h2>
            <IconButton 
              onClick={() => setDrawerOpen(false)}
              className="hover:bg-gray-100 text-gray-500"
            >
              <CloseIcon />
            </IconButton>
          </div>

          {/* Main Navigation Links */}
          <div className="flex-1 px-4 py-6 space-y-2">
            {/* 👉 FIXED: Removed key={userId} because it's a static route, not a loop */}
            <Link
              to={`/about/${userId}`}
              onClick={() => setDrawerOpen(false)}
              className="flex items-center gap-3.5 px-4 py-3 text-gray-700 font-semibold rounded-xl hover:bg-blue-50 hover:text-blue-600 transition-all duration-200 group"
            >
              <Person2Icon className="text-gray-400 group-hover:text-blue-500 transition-colors" />
              <span>My Profile</span>
            </Link>

            {/* 👉 FIXED: Removed key={userId} here as well */}
            <Link
              to={`/favourite/${userId}`}
              onClick={() => setDrawerOpen(false)}
              className="flex items-center gap-3.5 px-4 py-3 text-gray-700 font-semibold rounded-xl hover:bg-red-50 hover:text-red-600 transition-all duration-200 group"
            >
              <FavoriteIcon className="text-gray-400 group-hover:text-red-500 transition-colors" />
              <span>Favorites</span>
            </Link>
          </div>

          {/* Drawer Bottom - Integrated Logout Button */}
          <div className="p-4 border-t border-gray-100 bg-gray-50/70">
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl shadow-sm transition-all duration-200"
            >
              <LogoutIcon fontSize="small" />
              <span>Logout</span>
            </button>
            <p className="text-[10px] text-center text-gray-400 mt-4">© 2026 Property Portal</p>
          </div>
        </Drawer>

        {/* Unauthorized Block */}
        {authError && (
          <div className="text-center bg-white rounded-2xl shadow-sm border border-gray-100 p-10 max-w-md mx-auto">
            <h2 className="text-xl font-bold text-red-500">Session Expired</h2>
            <p className="mt-2 text-gray-500">Please login again to continue.</p>
            <button
              onClick={() => navigate("/login")}
              className="mt-5 bg-blue-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-blue-700 shadow-md transition"
            >
              Login
            </button>
          </div>
        )}

        {/* Loading Spinner */}
        {!authError && loading && (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}

        {/* Empty Search Fallback */}
        {!authError && !loading && data.length === 0 && (
          <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200 p-10 max-w-xl mx-auto">
            <h2 className="font-bold text-xl text-gray-800">No Properties Found</h2>
            <p className="text-gray-500 mt-2">
              {activeQuery
                ? `We couldn't find anything for "${activeQuery}"`
                : "No properties listed at the moment."}
            </p>
          </div>
        )}

        {/* Properties Cards Grid */}
        {!authError && !loading && data.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {data.map((item) => (
              <Link
                key={item._id}
                to={`/property/${item._id}`}
                className="group bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 overflow-hidden flex flex-col h-full"
              >
                <div className="h-52 bg-gray-100 relative overflow-hidden">
                  {item.image ? (
                    <img
                      src={Array.isArray(item.image) ? item.image[0] : item.image}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="h-full flex justify-center items-center text-gray-400 text-sm font-medium bg-gray-100">
                      No Image Available
                    </div>
                  )}
                </div>

                <div className="p-4 flex flex-col flex-1">
                  <h2 className="font-bold text-gray-800 text-base line-clamp-1 group-hover:text-blue-600 transition-colors">
                    {item.title}
                  </h2>
                  <p className="text-gray-500 text-xs mt-1.5 line-clamp-2 flex-1">
                    {item.description}
                  </p>
                  <p className="text-blue-600 font-extrabold text-lg mt-4">
                    ₹{item.price ? Number(item.price).toLocaleString("en-IN") : "N/A"}
                  </p>
                  
                  <div className="mt-3 pt-3 border-t border-gray-50 space-y-1 text-xs text-gray-500">
                    <p className="flex items-center gap-1 line-clamp-1">
                      <span>📍</span> {item.location || "Not Available"}
                    </p>
                    <p className="flex items-center gap-1">
                      <span>📞</span> {item.contact || "No Contact"}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}