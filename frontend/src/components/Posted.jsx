import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom'; // Fixed: Added Link import

function Posted() {
  const [userProperties, setUserProperties] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchOwnerPosts();
  }, []);

  const fetchOwnerPosts = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(`http://localhost:3000/api/property/fetch`, {
        headers: {
          "Authorization": `Bearer ${token}` 
        },
        withCredentials: true 
      });

      console.log("Your Properties:", response.data);
      
      if (response.data.success) {
        setUserProperties(response.data.data);
        if(response.data.data.length === 0) {
          setMessage(response.data.message || "You haven't added any properties yet.");
        }
      }
    } catch (error) {
      console.error("Error fetching user posts:", error);
      setMessage(error.response?.data?.message || "Failed to load properties.");
    } finally {
      setLoading(false);
    }
  };

  const deletePost = async (e, id) => {
    // Prevent Link redirection when clicking delete button
    e.preventDefault();
    e.stopPropagation();

    if (!window.confirm("Are you sure you want to delete this listing?")) return;

    try {
      const token = localStorage.getItem("token");

      const response = await axios.delete(`http://localhost:3000/api/property/delete/${id}`, {
        headers: {
          "Authorization": `Bearer ${token}` 
        },
        withCredentials: true 
      });

      console.log("Delete status:", response.data);
      alert("Property deleted successfully!");
      
      const filteredProperties = userProperties.filter(property => property._id !== id);
      setUserProperties(filteredProperties);

      if (filteredProperties.length === 0) {
        setMessage("You haven't added any properties yet.");
      }
          
    } catch (error) {
      console.error("Failed to delete item:", error);
      alert(error.response?.data?.message || "Error running delete action.");
    }
  };

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      localStorage.removeItem("token");
      navigate("/login");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50/50 p-6 sm:p-12">
        <div className="max-w-6xl mx-auto space-y-8 animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white rounded-3xl h-96 border border-gray-100"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50/20 p-6 sm:p-12">
      <div className="max-w-6xl mx-auto">
        
        {/* Header Row */}
        <div className="mb-10 border-b border-gray-100 pb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-3xl font-extrabold text-gray-950 tracking-tight">Your Dashboard</h2>
            <p className="text-sm text-gray-500 mt-1.5">Manage and review all your active property listings.</p>
          </div>
          
          <button
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-red-600 hover:bg-red-700 shadow-lg shadow-red-600/10 active:scale-[0.98] transition-all duration-150 self-start sm:self-center"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </button>
        </div>
        
        {/* Empty State */}
        {message && (
          <div className="bg-white border border-dashed border-gray-200 text-center p-12 rounded-3xl shadow-sm max-w-lg mx-auto mt-12">
            <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            <p className="text-gray-600 font-medium">{message}</p>
          </div>
        )}
        
        {/* Main Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {userProperties.map((property) => {
            const propertyImages = property.images || property.image;
            const hasImages = propertyImages && propertyImages.length > 0;
            
            let imageUrl = hasImages ? propertyImages[0] : null;
            if (imageUrl && !imageUrl.startsWith('http')) {
              imageUrl = `http://localhost:3000/${imageUrl}`;
            }

            return (
              /* Fixed: Corrected Link syntax and dynamic ID insertion */
              <Link
                key={property._id} 
                to={`/detailedPost/${property._id}`}
                className="group bg-white rounded-3xl shadow-xl shadow-slate-100/60 border border-gray-100 overflow-hidden flex flex-col transition-all duration-300 transform hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-indigo-100/40"
              >
                {/* Image Wrap Box */}
                <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                  {imageUrl ? (
                    <img 
                      src={imageUrl} 
                      alt={property.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        e.target.onerror = null; 
                        e.target.src = "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80";
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 p-4">
                      <svg className="h-10 w-10 mb-2 stroke-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span className="text-xs font-medium">No Images Provided</span>
                    </div>
                  )}

                  {/* Price Tag badge */}
                  <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm px-3.5 py-1.5 rounded-xl font-bold text-indigo-600 text-sm shadow-sm">
                    ${Number(property.price).toLocaleString()}
                  </div>
                </div>
                  
                {/* Info Box */}
                <div className="p-6 flex flex-col flex-grow">
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <h3 className="font-bold text-gray-950 text-xl tracking-tight line-clamp-1 group-hover:text-indigo-600 transition-colors">
                      {property.title}
                    </h3>
                    
                    <button  
                      onClick={(e) => deletePost(e, property._id)} 
                      className="text-red-500 hover:text-red-700 text-sm font-semibold transition-colors pt-1 shrink-0 z-10"
                    >
                      Delete
                    </button>
                  </div>
                  
                  <p className="text-gray-500 text-sm line-clamp-2 mb-4 flex-grow">
                    {property.description}
                  </p>

                  <div className="pt-4 border-t border-gray-50 flex items-center justify-between text-xs text-gray-400 font-medium">
                    <div className="flex items-center gap-1.5">
                      <svg className="h-4 w-4 text-gray-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span className="truncate max-w-[140px]">{property.location || "N/A"}</span>
                    </div>

                    {property.contact && (
                      <span className="bg-slate-50 text-slate-600 px-2.5 py-1 rounded-md shrink-0">
                        📞 {property.contact}
                      </span>
                    )}
                  </div>
                </div>

              </Link> /* Fixed: Correctly closed Link tag inside iteration */
            );
          })}
        </div>

      </div>
    </div>
  );
}

export default Posted;