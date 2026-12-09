import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios"; 

function LikedProperty() {
  const [data, setData] = useState([]); 
  const [loading, setLoading] = useState(true);
  const { id } = useParams(); // URL params se User ID milegi

  const fetchLiked = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/user/fetchLike/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      // 👉 FIXED: Aapke backend response ({ success: true, data: [...] }) ke hisab se mapping
      if (response.data && response.data.success) {
        setData(response.data.data || []); 
      } else {
        setData([]);
      }
    } catch (error) {
      console.error("Error fetching liked properties:", error);
      setData([]);
    } finally {
      setLoading(false); 
    }
  };

  useEffect(() => {
    if (id) {
      fetchLiked();
    }
  }, [id]);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">❤️ Your Favorite Properties</h1>
        
        {/* Loading Spinner */}
        {loading && (
          <div className="flex justify-center py-10">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}

        {/* Empty State */}
        {!loading && data.length === 0 && (
          <div className="text-center py-10 bg-white rounded-xl border border-gray-200 shadow-sm">
            <p className="text-gray-500 font-medium">No favorite properties added yet.</p>
          </div>
        )}

        {/* Properties Cards Grid */}
        {!loading && data.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {data.map((item) => {
              // 👉 IMPORTANT: Backend .populate("property") kar raha hai, 
              // isliye exact object 'item.property' se niklega.
              const property = item.property;
              
              // Safe check agar kisi wajah se database mein reference property na mile
              if (!property) return null;

              return (
                <div 
                  // 👉 Unique Key: Pure Like Document ki ID use kar rahe hain, duplicate error kabhi nahi aayega!
                  key={item._id} 
                  className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-full hover:shadow-md transition-all duration-300"
                >
                  {/* Property Image */}
                  <div className="h-48 bg-gray-100 relative">
                    {property.image ? (
                      <img
                        src={Array.isArray(property.image) ? property.image[0] : property.image}
                        alt={property.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="h-full flex justify-center items-center text-gray-400 text-sm">
                        No Image Available
                      </div>
                    )}
                  </div>

                  {/* Property Details */}
                  <div className="p-4 flex flex-col flex-1">
                    <h2 className="font-bold text-gray-800 text-base line-clamp-1">
                      {property.title || "Untitled Property"}
                    </h2>
                    <p className="text-gray-500 text-xs mt-1 line-clamp-2 flex-1">
                      {property.description || "No description available."}
                    </p>
                    <p className="text-blue-600 font-extrabold text-lg mt-3">
                      ₹{property.price ? Number(property.price).toLocaleString("en-IN") : "N/A"}
                    </p>
                    <div className="mt-2 pt-2 border-t border-gray-50 text-xs text-gray-500 flex items-center gap-1">
                      <span>📍</span> {property.location || "No Location"}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default LikedProperty;