import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import jspdf from "jspdf";
import autoTable from "jspdf-autotable";
import { jwtDecode } from "jwt-decode";

// --- Leaflet Imports ---
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

// 📊 Separate Stats Component for Likes & Views
function PropertyStats({ id, refreshKey }) {
  const [likeCount, setLikeCount] = useState(0);
  const [viewCount, setViewCount] = useState(0);
  const [viewers, setViewers] = useState([]);

  useEffect(() => {
    const rawToken = localStorage.getItem("token");
    if (!rawToken || !id) return;

    const token = rawToken.startsWith("Bearer ") ? rawToken : `Bearer ${rawToken}`;

    const cacheBypassHeaders = {
      Authorization: token,
      "Cache-Control": "no-cache, no-store, must-revalidate",
      Pragma: "no-cache",
      Expires: "0",
    };

    // Fetch Pure Likes
    const getLike = async () => {
      try {
        const response = await axios.get(
          `${API_BASE_URL}/api/property/like/${id}?t=${Date.now()}_${Math.random()}`,
          { headers: cacheBypassHeaders, withCredentials: true }
        );

        if (response.data && typeof response.data.count === "number") {
          setLikeCount(response.data.count);
        } else {
          setLikeCount(0);
        }
      } catch (error) {
        console.error("Get Like Error:", error.response?.data || error.message);
        setLikeCount(0);
      }
    };

    // Fetch Pure Views Data
    const getViewData = async () => {
      try {
        const response = await axios.get(
          `${API_BASE_URL}/api/property/view-data/${id}?t=${Date.now()}_${Math.random()}`,
          { headers: cacheBypassHeaders, withCredentials: true }
        );

        if (response.data?.success) {
          setViewCount(response.data.count || 0);
          setViewers(response.data.usersWhoViewed || []);
        } else {
          setViewCount(0);
          setViewers([]);
        }
      } catch (error) {
        console.error("Get View Data Error:", error.response?.data || error.message);
        setViewCount(0);
        setViewers([]);
      }
    };

    getLike();
    getViewData();
  }, [id, refreshKey]);

  return (
    <div className="mt-8 p-5 bg-gradient-to-r from-blue-50 to-indigo-50 border border-indigo-100 rounded-2xl">
      <h3 className="text-base font-bold text-gray-800 flex items-center gap-2">
        📊 Property Engagement & Views
      </h3>

      <div className="mt-3 flex gap-6 text-sm font-bold">
        <span className="bg-white px-3 py-1.5 rounded-lg border text-red-500 shadow-xs">
          ❤️ {likeCount} Likes
        </span>
        <span className="bg-white px-3 py-1.5 rounded-lg border text-blue-600 shadow-xs">
          👁️ {viewCount} Total Views
        </span>
      </div>

      {viewers.length > 0 && (
        <div className="mt-4">
          <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
            Recently Viewed By
          </h4>
          <div className="flex flex-wrap gap-2">
            {viewers.map((user) => (
              <span
                key={user._id || Math.random()}
                className="text-xs bg-white border px-3 py-1 rounded-full text-gray-700 shadow-2xs font-medium"
              >
                👤 {user.username || user.email || "Anonymous"}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function PropertyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [likedMessage, setLikedMessage] = useState("");
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [refreshStatsKey, setRefreshStatsKey] = useState(0);

  const getAuthInfo = () => {
    const token = localStorage.getItem("token");
    if (!token) return { token: null, formattedToken: null, userId: null };

    try {
      const formattedToken = token.startsWith("Bearer ") ? token : `Bearer ${token}`;
      const decodedPayload = jwtDecode(token);
      const userId = decodedPayload?.id || decodedPayload?._id;
      return { token, formattedToken, userId };
    } catch (err) {
      console.error("Invalid token format:", err);
      return { token: null, formattedToken: null, userId: null };
    }
  };

  // 1. Fetch Details
  const fetchPropertyDetail = useCallback(async () => {
    const { token, formattedToken } = getAuthInfo();

    if (!token) {
      setError("Please login first to view details.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API_BASE_URL}/api/user/detailProperty/${id}?t=${Date.now()}`,
        { headers: { Authorization: formattedToken } }
      );

      if (response.data.success) {
        setData(response.data.data);
      } else {
        setError(response.data.message || "Property not found.");
      }
    } catch (err) {
      console.error("Fetch Detail Error:", err);
      if (err.response?.status === 401 || err.response?.status === 403) {
        localStorage.removeItem("token");
        setError("Session expired. Please login again.");
      } else {
        setError(err.response?.data?.message || "Unable to fetch property details.");
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  // 2. View Counter
  const addView = useCallback(async () => {
    const { token, formattedToken, userId } = getAuthInfo();
    if (!token || !userId) return;

    try {
      await axios.post(
        `${API_BASE_URL}/api/property/view/${id}`,
        { user: userId, property: id },
        { headers: { Authorization: formattedToken } }
      );
    } catch (error) {
      console.error("Add View Error:", error?.response?.data || error.message);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      fetchPropertyDetail();
      addView();
    }
  }, [id, fetchPropertyDetail, addView]);

  // 3. Like Toggle
  const likeProperty = async () => {
    const { token, formattedToken } = getAuthInfo();

    if (!token) {
      setLikedMessage("Please login first.");
      setTimeout(() => navigate("/login"), 1500);
      return;
    }

    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/user/likePost/${id}`,
        {},
        { headers: { Authorization: formattedToken } }
      );

      setLikedMessage(response.data.message || "Updated favorites ❤️");
      setRefreshStatsKey((prev) => prev + 1);
      setTimeout(() => setLikedMessage(""), 3000);
    } catch (err) {
      console.error("Like Error:", err);
      setLikedMessage(err.response?.data?.message || "Unable to like property.");
      setTimeout(() => setLikedMessage(""), 3000);
    }
  };

  // 💬 4. Start Chat Handler
  const handleStartChat = () => {
    const { token, userId } = getAuthInfo();

    if (!token) {
      alert("Please login first to send a message.");
      navigate("/login");
      return;
    }

    // Owner ID Extract
    const ownerId = data?.owner?._id || data?.owner?.id || data?.owner;

    if (!ownerId) {
      alert("Owner details are not available for this property.");
      return;
    }

    if (userId === ownerId) {
      alert("This is your own property post!");
      return;
    }

    // Redirect to Chat Screen
    navigate(`/chat/${ownerId}`, {
      state: {
        recipientName: data.owner?.username || data.owner?.name || "Property Owner",
        recipientAvatar: data.owner?.avatar,
        propertyId: data._id,
      },
    });
  };

  const nextImage = (imagesArray) => {
    setCurrentImageIndex((prev) => (prev === imagesArray.length - 1 ? 0 : prev + 1));
  };

  const prevImage = (imagesArray) => {
    setCurrentImageIndex((prev) => (prev === 0 ? imagesArray.length - 1 : prev - 1));
  };

  // PDF Download
  const pdfDownload = () => {
    if (!data) return;

    const doc = new jspdf();
    doc.setFontSize(20);
    doc.setTextColor(30, 41, 59);
    doc.text("Property Summary Sheet", 14, 20);

    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 26);

    autoTable(doc, {
      startY: 32,
      theme: "striped",
      headStyles: { fillColor: [79, 70, 229] },
      head: [["Property Feature", "Details / Description"]],
      body: [
        ["Title", data.title || "N/A"],
        ["Location", data.location || "N/A"],
        ["Price", data.price ? `INR ${Number(data.price).toLocaleString("en-IN")}` : "N/A"],
        ["Area Size", data.area || "N/A"],
        ["Listed By Owner", data.owner?.username || "N/A"],
        ["Contact Details", data.contact || "N/A"],
        ["Overview Description", data.description || "No description provided."],
      ],
      styles: { cellPadding: 5, fontSize: 11 },
    });

    doc.save(`${data.title?.toLowerCase().replace(/\s+/g, "-")}-details.pdf`);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-500 font-medium">Loading Property...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen px-4 bg-gray-50/50">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-900">Access Error</h2>
          <p className="mt-2 text-sm text-gray-500">{error}</p>
          <button
            onClick={() => navigate("/login")}
            className="mt-6 w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition-all"
          >
            Login
          </button>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const images = Array.isArray(data.image)
    ? data.image.filter(Boolean)
    : data.image
    ? [data.image]
    : [];

  const lat = data.latitude ? parseFloat(data.latitude) : null;
  const lng = data.longitude ? parseFloat(data.longitude) : null;
  const hasCoordinates = !isNaN(lat) && !isNaN(lng) && lat !== null && lng !== null;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {likedMessage && (
        <div className="fixed top-5 right-5 z-50 bg-gray-900 text-white px-6 py-3.5 rounded-xl shadow-2xl animate-bounce font-medium text-sm">
          {likedMessage}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        {/* CAROUSEL */}
        <div className="w-full h-[450px] bg-gray-950 relative group overflow-hidden">
          {images.length > 0 ? (
            <>
              <img
                src={images[currentImageIndex]}
                alt={`${data.title} - ${currentImageIndex + 1}`}
                className="w-full h-full object-contain sm:object-cover transition-all duration-500 ease-in-out select-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />

              {images.length > 1 && (
                <>
                  <button
                    onClick={() => prevImage(images)}
                    className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 p-2.5 rounded-full shadow-lg transition-all opacity-0 group-hover:opacity-100 backdrop-blur-sm active:scale-90"
                  >
                    ❮
                  </button>

                  <button
                    onClick={() => nextImage(images)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 p-2.5 rounded-full shadow-lg transition-all opacity-0 group-hover:opacity-100 backdrop-blur-sm active:scale-90"
                  >
                    ❯
                  </button>

                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-full backdrop-blur-sm">
                    {images.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentImageIndex(index)}
                        className={`h-2.5 rounded-full transition-all duration-300 ${
                          index === currentImageIndex ? "w-6 bg-blue-500" : "w-2.5 bg-white/60 hover:bg-white"
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400 font-medium bg-gray-50">
              No Image Available
            </div>
          )}
        </div>

        {/* DETAILS SECTION */}
        <div className="p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-5 pb-6 border-b border-gray-100">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-950">{data.title}</h1>
              <p className="text-gray-500 mt-2 flex items-center gap-1.5 text-sm font-medium">
                📍 {data.location || "Location not available"}
              </p>
            </div>

            <div className="flex items-center gap-3 self-start w-full sm:w-auto flex-wrap">
              <button
                onClick={pdfDownload}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl font-bold transition-all active:scale-95 shadow-sm flex-1 sm:flex-none"
              >
                📥 Download PDF
              </button>

              <button
                onClick={likeProperty}
                className="bg-red-500 hover:bg-red-600 text-white px-5 py-3 rounded-xl font-bold transition-all active:scale-95 shadow-sm flex-1 sm:flex-none"
              >
                ❤️ Toggle Like
              </button>
            </div>
          </div>

          <div className="mt-6">
            <span className="text-xs uppercase tracking-wider text-gray-400 font-bold">Asking Price</span>
            <h2 className="text-4xl font-extrabold text-blue-600 mt-1">
              ₹ {data.price ? Number(data.price).toLocaleString("en-IN") : "N/A"}
            </h2>
          </div>

          {/* 💬 CHAT & OWNER CONTACT BOX */}
          <div className="mt-8 p-5 bg-indigo-50/70 border border-indigo-100 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-indigo-600 text-white font-bold text-lg rounded-full flex items-center justify-center shadow-md">
                {data.owner?.username?.charAt(0)?.toUpperCase() || "O"}
              </div>
              <div>
                <h4 className="font-bold text-gray-900 text-base">
                  {data.owner?.username || data.owner?.name || "Property Owner"}
                </h4>
                <p className="text-xs text-gray-500">
                  📞 {data.contact || data.owner?.email || "Contact details provided on chat"}
                </p>
              </div>
            </div>

            <button
              onClick={handleStartChat}
              className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold px-6 py-3 rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
            >
              💬 Chat with Owner
            </button>
          </div>

          {/* 📊 ENGAGEMENT & VIEWS STATS */}
          <PropertyStats id={id} refreshKey={refreshStatsKey} />

          <div className="mt-8">
            <h3 className="text-lg font-bold text-gray-900 mb-3">Description</h3>
            <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
              {data.description || "No Description Available"}
            </p>
          </div>

          {/* MAP */}
          <div className="mt-10">
            <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
              🗺️ Property Location Map
            </h3>

            {hasCoordinates ? (
              <div className="h-80 w-full rounded-2xl overflow-hidden border border-gray-200 shadow-sm relative z-0">
                <MapContainer center={[lat, lng]} zoom={15} scrollWheelZoom={false} style={{ height: "100%", width: "100%" }}>
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <Marker position={[lat, lng]}>
                    <Popup>
                      <strong className="block text-sm font-bold">{data.title}</strong>
                      <span className="text-xs text-gray-600">{data.location}</span>
                    </Popup>
                  </Marker>
                </MapContainer>
              </div>
            ) : (
              <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 text-center text-gray-500 font-medium text-sm">
                📍 Location map coordinates are not available for this property.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default PropertyDetail;