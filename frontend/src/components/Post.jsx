import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { Drawer, Box, List, ListItem, ListItemButton, ListItemIcon, ListItemText, IconButton } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import ListAltIcon from '@mui/icons-material/ListAlt';
import PersonIcon from '@mui/icons-material/Person';
import { jwtDecode } from 'jwt-decode';
import { Link } from 'react-router-dom';

// Leaflet Imports
import { MapContainer, TileLayer, Marker, useMap, useMapEvents, Rectangle } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix standard marker icon issue in Webpack/Vite
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

// Dynamic Re-center Map Component using flyTo for smoother transition
function RecenterMap({ position }) {
  const map = useMap();
  
  useEffect(() => {
    if (position && position[0] && position[1]) {
      map.flyTo(position, 15, { duration: 1.2 });
    }
  }, [position, map]);

  return null;
}

// --- MiniMap Sub-Components ---
function MiniMapBounds({ parentMap, zoomLevel }) {
  const miniMap = useMap();
  const [bounds, setBounds] = useState(() => parentMap.getBounds());

  useEffect(() => {
    if (!parentMap || !miniMap) return;

    const onChange = () => {
      setBounds(parentMap.getBounds());
      miniMap.setView(parentMap.getCenter(), Math.max(0, parentMap.getZoom() - zoomLevel));
    };

    parentMap.on("move", onChange);
    parentMap.on("zoom", onChange);

    return () => {
      parentMap.off("move", onChange);
      parentMap.off("zoom", onChange);
    };
  }, [parentMap, miniMap, zoomLevel]);

  return bounds ? <Rectangle bounds={bounds} pathOptions={{ color: "#4f46e5", weight: 2 }} /> : null;
}

function MiniMap({ position = "bottomright", zoomLevel = 4 }) {
  const parentMap = useMap();

  const miniMapContainer = useMemo(
    () => (
      <div className="border-2 border-white rounded-lg overflow-hidden shadow-lg" style={{ width: 100, height: 100 }}>
        <MapContainer
          center={parentMap.getCenter()}
          zoom={Math.max(0, parentMap.getZoom() - zoomLevel)}
          dragging={false}
          doubleClickZoom={false}
          scrollWheelZoom={false}
          attributionControl={false}
          zoomControl={false}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <MiniMapBounds parentMap={parentMap} zoomLevel={zoomLevel} />
        </MapContainer>
      </div>
    ),
    [parentMap, zoomLevel]
  );

  return (
    <div className={`leaflet-${position} leaflet-control`} style={{ zIndex: 400, margin: 10 }}>
      {miniMapContainer}
    </div>
  );
}

// Marker component that listens to clicks on map
function LocationMarker({ position, onMapClick }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });

  return position ? <Marker position={position} /> : null;
}

// --- Main Post Component ---
function Post() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [location, setLocation] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [contact, setContact] = useState("");
  const [width, setWidth] = useState("");
  const [length, setLength] = useState("");
  const [images, setImages] = useState([]);
  const [open, setOpen] = useState(false);
  const [userId, setUserId] = useState("");

  // Location status tracking ('idle' | 'loading' | 'success' | 'error')
  const [geoStatus, setGeoStatus] = useState("idle");

  // Fallback map position (Delhi/Default)
  const [mapPosition, setMapPosition] = useState([28.6139, 77.2090]);

  // Request user location from browser
  const fetchCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus("error");
      return;
    }

    setGeoStatus("loading");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        const formattedLat = lat.toFixed(6);
        const formattedLng = lng.toFixed(6);

        // Update with explicit new array references
        setMapPosition([lat, lng]);
        setLatitude(formattedLat);
        setLongitude(formattedLng);
        setGeoStatus("success");
      },
      (error) => {
        console.warn("Geolocation permission denied or error:", error.message);
        setGeoStatus("error");
      },
      { 
        enableHighAccuracy: true, 
        timeout: 10000, 
        maximumAge: 0 // Forces browser to pull immediate position instead of cache
      }
    );
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const decode = jwtDecode(token);
        if (decode && decode.id) {
          setUserId(decode.id);
        }
      } catch (error) {
        console.error("Invalid token format:", error);
      }
    }

    // Auto get location on load
    fetchCurrentLocation();
  }, []);

  const handleFileChange = (e) => {
    setImages(e.target.files);
  };

  // Map click handler
  const handleMapClick = (lat, lng) => {
    const formattedLat = lat.toFixed(6);
    const formattedLng = lng.toFixed(6);

    setLatitude(formattedLat);
    setLongitude(formattedLng);
    setMapPosition([lat, lng]);
  };

  const handleLatChange = (e) => {
    const val = e.target.value;
    setLatitude(val);
    const numericLat = parseFloat(val);
    const numericLng = parseFloat(longitude);
    if (!isNaN(numericLat) && !isNaN(numericLng)) {
      setMapPosition([numericLat, numericLng]);
    }
  };

  const handleLngChange = (e) => {
    const val = e.target.value;
    setLongitude(val);
    const numericLat = parseFloat(latitude);
    const numericLng = parseFloat(val);
    if (!isNaN(numericLat) && !isNaN(numericLng)) {
      setMapPosition([numericLat, numericLng]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");

      const formData = new FormData();
      formData.append("title", title);
      formData.append("description", description);
      formData.append("price", price);
      formData.append("location", location);
      formData.append("latitude", latitude);
      formData.append("longitude", longitude);
      formData.append("contact", contact);
      formData.append("width", width);
      formData.append("length", length);

      for (let i = 0; i < images.length; i++) {
        formData.append("image", images[i]);
      }

      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}api/property/property`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        }
      );

      console.log("Success:", response.data);
      alert("Property saved successfully!");

      setTitle("");
      setDescription("");
      setPrice("");
      setLocation("");
      setLatitude("");
      setLongitude("");
      setContact("");
      setWidth("");
      setLength("");
      setImages([]);
    } catch (error) {
      console.error("Error creating property:", error.response?.data || error.message);
      alert(error.response?.data?.message || "Something went wrong.");
    }
  };

  return (
    <>
      <div className="fixed top-4 left-4 z-50">
        <IconButton
          onClick={() => setOpen(true)}
          aria-label="menu"
          sx={{
            border: "1px solid rgb(229, 231, 235)",
            borderRadius: "0.75rem",
            padding: "0.75rem",
            backgroundColor: "rgb(255, 255, 255)",
            boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
            transition: "all 0.2s",
            "&:hover": {
              backgroundColor: "rgb(243, 244, 246)",
              transform: "scale(1.05)",
            },
          }}
        >
          <MenuIcon className="text-gray-700" />
        </IconButton>
      </div>

      <Drawer
        anchor="left"
        open={open}
        onClose={() => setOpen(false)}
        slotProps={{
          paper: {
            sx: { borderRadius: "0 1rem 1rem 0", width: 280 },
          },
        }}
      >
        <Box role="presentation" onClick={() => setOpen(false)}>
          <div className="p-6 font-bold text-xl text-gray-900 border-b border-gray-100 bg-gray-50/50">
            Navigation Menu
          </div>

          <List className="p-2 space-y-1">
            <ListItem disablePadding>
              <ListItemButton
                component={Link}
                to={userId ? `/about/${userId}` : "#"}
                className="rounded-xl hover:bg-indigo-50/50 transition-colors"
              >
                <ListItemIcon className="text-indigo-600">
                  <PersonIcon />
                </ListItemIcon>
                <ListItemText
                  primary="Profile"
                  slotProps={{ primary: { className: "font-medium text-gray-700" } }}
                />
              </ListItemButton>
            </ListItem>

            <ListItem disablePadding>
              <ListItemButton
                component={Link}
                to={userId ? `/yourPost/${userId}` : "#"}
                className="rounded-xl hover:bg-indigo-50/50 transition-colors"
              >
                <ListItemIcon className="text-indigo-600">
                  <ListAltIcon />
                </ListItemIcon>
                <ListItemText
                  primary="Your Post"
                  slotProps={{ primary: { className: "font-medium text-gray-700" } }}
                />
              </ListItemButton>
            </ListItem>
          </List>
        </Box>
      </Drawer>

      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50/30 flex items-center justify-center p-6 sm:p-12 pt-24">
        <div className="w-full max-w-2xl bg-white rounded-3xl shadow-xl shadow-indigo-100/40 border border-gray-100 p-8 sm:p-10">
          <div className="mb-8 border-b border-gray-100 pb-5">
            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">List a New Property</h2>
            <p className="text-sm text-gray-500 mt-1.5">Fill out the details below to publish your property listing.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="title" className="block text-sm font-semibold text-gray-700 mb-2">
                Property Title
              </label>
              <input
                type="text"
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Modern 2-Bedroom Apartment"
                className="w-full px-4 py-3 rounded-xl border border-gray-300 shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-gray-50/30 focus:bg-white transition-all"
                required
              />
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-2">
                Description
              </label>
              <textarea
                id="description"
                rows="4"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Provide a detailed description of the property features..."
                className="w-full px-4 py-3 rounded-xl border border-gray-300 shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-gray-50/30 focus:bg-white transition-all resize-none"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label htmlFor="price" className="block text-sm font-semibold text-gray-700 mb-2">
                  Price ($)
                </label>
                <input
                  type="number"
                  id="price"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0.00"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-gray-50/30 focus:bg-white transition-all"
                  required
                />
              </div>

              <div>
                <label htmlFor="location" className="block text-sm font-semibold text-gray-700 mb-2">
                  Location (Address / City)
                </label>
                <input
                  type="text"
                  id="location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. 123 Main St, New York"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-gray-50/30 focus:bg-white transition-all"
                  required
                />
              </div>
            </div>

            {/* Map Picker with Geolocation Controls */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Pin Location on Map
                </label>
                <button
                  type="button"
                  onClick={fetchCurrentLocation}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-3 py-1 rounded-lg border border-indigo-100 transition-all cursor-pointer"
                >
                  {geoStatus === "loading" ? "Locating..." : "📍 Use My Current Location"}
                </button>
              </div>

              <div className="h-64 w-full rounded-2xl overflow-hidden border border-gray-300 shadow-sm">
                <MapContainer center={mapPosition} zoom={13} style={{ height: "100%", width: "100%" }}>
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  />
                  <RecenterMap position={mapPosition} />
                  <LocationMarker position={mapPosition} onMapClick={handleMapClick} />
                  <MiniMap position="bottomright" zoomLevel={4} />
                </MapContainer>
              </div>

              {geoStatus === "error" ? (
                <p className="text-xs text-amber-600 mt-1 font-medium">
                  ⚠️ Location access standardly disabled. Please allow location access in your browser or click on the map manually.
                </p>
              ) : (
                <p className="text-xs text-gray-400 mt-1">
                  Click anywhere on the map to set or adjust location coordinates.
                </p>
              )}
            </div>

            {/* Latitude and Longitude */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label htmlFor="latitude" className="block text-sm font-semibold text-gray-700 mb-2">
                  Latitude
                </label>
                <input
                  type="number"
                  step="any"
                  id="latitude"
                  value={latitude}
                  onChange={handleLatChange}
                  placeholder="Latitude"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-gray-50/30 focus:bg-white transition-all"
                  required
                />
              </div>

              <div>
                <label htmlFor="longitude" className="block text-sm font-semibold text-gray-700 mb-2">
                  Longitude
                </label>
                <input
                  type="number"
                  step="any"
                  id="longitude"
                  value={longitude}
                  onChange={handleLngChange}
                  placeholder="Longitude"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-gray-50/30 focus:bg-white transition-all"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label htmlFor="width" className="block text-sm font-semibold text-gray-700 mb-2">
                  Width (ft)
                </label>
                <input
                  type="number"
                  id="width"
                  value={width}
                  onChange={(e) => setWidth(e.target.value)}
                  placeholder="e.g. 30"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-gray-50/30 focus:bg-white transition-all"
                  required
                />
              </div>

              <div>
                <label htmlFor="length" className="block text-sm font-semibold text-gray-700 mb-2">
                  Length (ft)
                </label>
                <input
                  type="number"
                  id="length"
                  value={length}
                  onChange={(e) => setLength(e.target.value)}
                  placeholder="e.g. 40"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-gray-50/30 focus:bg-white transition-all"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact" className="block text-sm font-semibold text-gray-700 mb-2">
                Contact Number
              </label>
              <input
                type="number"
                id="contact"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Phone number for inquiries"
                className="w-full px-4 py-3 rounded-xl border border-gray-300 shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-gray-50/30 focus:bg-white transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Property Images
              </label>
              <div className="mt-1 flex justify-center px-6 pt-6 pb-6 border-2 border-gray-300 border-dashed rounded-2xl hover:border-indigo-500 transition-colors bg-gray-50/50 hover:bg-indigo-50/10 cursor-pointer relative">
                <div className="space-y-2 text-center">
                  <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                    <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <div className="flex text-sm text-gray-600 justify-center">
                    <label htmlFor="image" className="relative cursor-pointer bg-transparent rounded-md font-semibold text-indigo-600 hover:text-indigo-700 focus-within:outline-none">
                      <span>Upload multiple files</span>
                      <input
                        type="file"
                        id="image"
                        name="image"
                        accept="image/*"
                        multiple
                        onChange={handleFileChange}
                        className="sr-only"
                        required
                      />
                    </label>
                  </div>
                  <p className="text-xs text-gray-400">PNG, JPG, GIF up to 10MB</p>

                  {images.length > 0 && (
                    <div className="inline-flex items-center bg-indigo-50 text-indigo-700 text-xs font-bold px-3 py-1 rounded-full mt-2">
                      {images.length} file{images.length > 1 ? "s" : ""} selected
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-4">
              <button
                type="submit"
                className="w-full flex justify-center py-4 px-4 border border-transparent rounded-xl shadow-lg shadow-indigo-600/10 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all transform active:scale-[0.99]"
              >
                Save Property
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

export default Post;