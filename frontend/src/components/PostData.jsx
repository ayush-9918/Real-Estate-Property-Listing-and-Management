import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

function PostData() {
  const { id } = useParams(); // Property ID
  const navigate = useNavigate();

  const [likeCount, setLikeCount] = useState(0);
  const [viewCount, setViewCount] = useState(0);
  const [viewers, setViewers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const rawToken = localStorage.getItem("token");
    if (!rawToken || !id) {
      setLoading(false);
      return;
    }

    const token = rawToken.startsWith("Bearer ") ? rawToken : `Bearer ${rawToken}`;

    const cacheBypassHeaders = {
      Authorization: token,
      "Cache-Control": "no-cache, no-store, must-revalidate",
      Pragma: "no-cache",
      Expires: "0",
    };

    // 1. Get Likes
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

    // 2. Get Views Data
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
      } finally {
        setLoading(false);
      }
    };

    getLike();
    getViewData();
  }, [id]);

  // 💬 Message / Chat Handler (FIXED)
  const handleSendMessage = (user) => {
    // MongoDB user ObjectId safe fallback
    const recipientUserId = user._id || user.id;
    
    if (!recipientUserId) {
      console.error("Invalid User ID:", user);
      return;
    }

    const userName = user.username || user.email || "Viewer";

    // 🟢 Clean and Correct Navigation Syntax
    navigate(`/chat/${recipientUserId}`, {
      state: {
        recipientName: userName,
        recipientAvatar: user.avatar,
        propertyId: id, // Property ID bi state me pass kar di
      },
    });
  };

  if (loading) {
    return (
      <div className="p-6 border border-gray-100 rounded-2xl bg-white/60 backdrop-blur-md shadow-sm max-w-lg mx-auto my-6 animate-pulse">
        <div className="h-5 bg-gray-200 rounded-md w-1/3 mb-4"></div>
        <div className="flex gap-4">
          <div className="h-10 bg-gray-200 rounded-xl w-1/2"></div>
          <div className="h-10 bg-gray-200 rounded-xl w-1/2"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 border border-slate-100 rounded-2xl bg-gradient-to-br from-white via-slate-50/50 to-indigo-50/30 shadow-xl shadow-slate-100 max-w-lg mx-auto my-6">
      {/* HEADER */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
        <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
          <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-sm">📊</span> 
          Engagement Analytics
        </h3>
        <span className="text-xs font-semibold px-2.5 py-1 bg-emerald-50 text-emerald-600 rounded-full border border-emerald-100">
          Live Updates
        </span>
      </div>

      {/* STATS CARDS */}
      <div className="grid grid-cols-2 gap-3">
        {/* Likes Card */}
        <div className="flex items-center gap-3 p-3.5 bg-white border border-rose-100/80 rounded-xl shadow-sm hover:shadow-md transition-all">
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center text-xl shrink-0">
            ❤️
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Likes</p>
            <p className="text-xl font-black text-slate-800 mt-0.5">{likeCount}</p>
          </div>
        </div>

        {/* Views Card */}
        <div className="flex items-center gap-3 p-3.5 bg-white border border-blue-100/80 rounded-xl shadow-sm hover:shadow-md transition-all">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center text-xl shrink-0">
            👁️
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Views</p>
            <p className="text-xl font-black text-slate-800 mt-0.5">{viewCount}</p>
          </div>
        </div>
      </div>

      {/* EXTRACTED USERS LIST WITH MESSAGE BUTTON */}
      {viewers.length > 0 ? (
        <div className="mt-5 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">
              Recently Viewed By ({viewers.length})
            </h4>
          </div>

          <div className="flex flex-col gap-2 max-h-56 overflow-y-auto pr-1">
            {viewers.map((user) => {
              const userName = user.username || user.email?.split("@")[0] || "User";
              const userAvatar =
                user.avatar ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=random&bold=true`;

              return (
                <div
                  key={user._id || Math.random()}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-100 transition-all shadow-xs group"
                >
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <img
                      src={userAvatar}
                      alt={userName}
                      className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
                    />
                    <div className="truncate">
                      <p className="text-xs font-bold text-slate-700 truncate group-hover:text-indigo-600 transition-colors">
                        {userName}
                      </p>
                      {user.email && (
                        <p className="text-[10px] text-slate-400 truncate font-medium">
                          {user.email}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* 💬 Message Button */}
                  <button
                    onClick={() => handleSendMessage(user)}
                    className="flex items-center gap-1 text-[11px] font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-600 hover:text-white px-3 py-1.5 rounded-lg border border-indigo-100 transition-all active:scale-95 shrink-0"
                  >
                    💬 Message
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="mt-4 pt-3 border-t border-slate-100 text-center">
          <p className="text-xs font-medium text-slate-400">
            No viewers recorded yet.
          </p>
        </div>
      )}
    </div>
  );
}

export default PostData;