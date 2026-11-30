import React, { useEffect, useState, useRef } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { jwtDecode } from "jwt-decode";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

function Chat() {
  const params = useParams();
  const userId = params.userId || params.id; // Target user (recipient)

  const location = useLocation();
  const navigate = useNavigate();

  const viewerName = location.state?.recipientName || "Property Owner";
  const propertyId = location.state?.propertyId;

  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null);

  const messagesEndRef = useRef(null);

  // 💡 Quick Basic Questions (Click to Send)
  const quickQuestions = [
    "Is this property still available?",
    "What is the final negotiable price?",
    "Can I schedule a visit this weekend?",
    "Are all original documents available?",
  ];

  // 📩 Default Initial Inquiry Message
  const defaultViewerMessages = [
    {
      _id: "default_viewer_msg_1",
      senderId: userId,
      message: `Hello! I am interested in your property post.`,
      createdAt: new Date(Date.now() - 60000 * 5).toISOString(),
    },
  ];

  // 📜 Auto Scroll Function
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const getAuthToken = () => {
    const rawToken = localStorage.getItem("token");
    if (!rawToken) return null;
    return rawToken.startsWith("Bearer ") ? rawToken : `Bearer ${rawToken}`;
  };

  // Extract Logged-in User ID from localStorage or JWT Token
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const decoded = jwtDecode(token);
        const myId = decoded?.id || decoded?._id;
        if (myId) setCurrentUserId(String(myId));
      } catch (err) {
        console.error("Token decode error:", err);
      }
    }

    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        const myId = parsed._id || parsed.id;
        if (myId) setCurrentUserId(String(myId));
      } catch (err) {
        console.error("User fetch error:", err);
      }
    }
  }, []);

  // 📜 Auto-scroll whenever messages list updates
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Fetch Messages & Polling
  useEffect(() => {
    let isMounted = true;

    if (!userId || userId === "undefined") {
      setLoading(false);
      return;
    }

    const fetchMessages = async () => {
      const token = getAuthToken();
      if (!token) {
        if (isMounted) setLoading(false);
        return;
      }

      try {
        const response = await axios.get(
          `${API_BASE_URL}/api/message/${userId}?t=${Date.now()}`,
          {
            headers: { Authorization: token },
            withCredentials: true,
          }
        );

        let fetchedMsgs = [];
        if (response.data?.success && Array.isArray(response.data.messages)) {
          fetchedMsgs = response.data.messages;
        } else if (Array.isArray(response.data)) {
          fetchedMsgs = response.data;
        }

        if (isMounted) {
          if (fetchedMsgs.length > 0) {
            setMessages(fetchedMsgs);
          } else {
            setMessages((prev) => (prev.length === 0 ? defaultViewerMessages : prev));
          }
        }
      } catch (error) {
        console.error("Fetch Messages Error:", error.response?.data || error.message);
        if (isMounted) {
          setMessages((prev) => (prev.length === 0 ? defaultViewerMessages : prev));
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchMessages();
    const interval = setInterval(fetchMessages, 4000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [userId]);

  // Send Message Logic
  const handleSendMessageText = async (textToSend) => {
    if (!userId || userId === "undefined") {
      alert("Cannot send message: Receiver User ID is missing or invalid.");
      return;
    }

    if (!textToSend.trim() || sending) return;

    const token = getAuthToken();
    const messageText = textToSend.trim();
    setSending(true);

    const temporarySentMsg = {
      _id: `temp_${Date.now()}`,
      senderId: currentUserId || "me",
      receiverId: userId,
      message: messageText,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, temporarySentMsg]);
    setNewMessage("");

    try {
      if (token) {
        await axios.post(
          `${API_BASE_URL}/api/message/send/${userId}`,
          {
            message: messageText,
            messageText: messageText,
            content: messageText,
            receiverId: userId,
            propertyId: propertyId || undefined,
          },
          {
            headers: {
              Authorization: token,
              "Content-Type": "application/json",
            },
            withCredentials: true,
          }
        );
      }
    } catch (error) {
      console.error("Send Error:", error.response?.data || error.message);
    } finally {
      setSending(false);
    }
  };

  const handleOwnerSendMessage = (e) => {
    e.preventDefault();
    handleSendMessageText(newMessage);
  };

  if (!userId || userId === "undefined") {
    return (
      <div className="p-8 text-center max-w-lg mx-auto my-6 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700">
        <p className="font-bold">⚠️ Invalid Chat URL</p>
        <p className="text-xs mt-1">Recipient ID is missing in the route parameters.</p>
        <button
          onClick={() => navigate(-1)}
          className="mt-4 px-4 py-2 bg-rose-600 text-white rounded-xl text-xs font-bold"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto my-6 border border-slate-100 rounded-2xl bg-slate-50 shadow-2xl flex flex-col h-[640px] overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-white border-b border-slate-100 shadow-xs z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-all"
          >
            ⬅️
          </button>
          <div>
            <h3 className="text-sm font-bold text-slate-800 leading-tight">{viewerName}</h3>
            <span className="text-[10px] font-semibold text-emerald-500">Active Now</span>
          </div>
        </div>
      </div>

      {/* Messages List Area */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
        {messages.map((msg, index) => {
          const rawSender = msg.senderId || msg.sender;
          const senderIdStr = typeof rawSender === "object" ? rawSender?._id || rawSender?.id : rawSender;

          // Check if current user sent this message
          const isMyMessage =
            String(senderIdStr) === String(currentUserId) ||
            senderIdStr === "me" ||
            senderIdStr === "owner_me";

          return (
            <div
              key={msg._id || `msg_${index}`}
              className={`flex flex-col max-w-[78%] ${
                isMyMessage ? "self-end items-end" : "self-start items-start"
              }`}
            >
              <div
                className={`px-4 py-2.5 rounded-2xl text-xs font-medium shadow-xs ${
                  isMyMessage
                    ? "bg-indigo-600 text-white rounded-br-none" // Right Side (Sent)
                    : "bg-white text-slate-800 border border-slate-200 rounded-bl-none" // Left Side (Received)
                }`}
              >
                {msg.message || msg.content}
              </div>
            </div>
          );
        })}
        {/* Anchor element for smooth auto-scrolling */}
        <div ref={messagesEndRef} />
      </div>

      {/* 💡 Basic Quick Starter Questions */}
      <div className="px-3 py-2 bg-slate-100 border-t border-slate-200 flex gap-1.5 overflow-x-auto no-scrollbar">
        {quickQuestions.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessageText(q)}
            className="whitespace-nowrap text-[11px] bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-slate-600 hover:text-indigo-600 px-3 py-1 rounded-full transition-all flex-none"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input Message Form */}
      <form onSubmit={handleOwnerSendMessage} className="p-3 bg-white border-t border-slate-100 flex gap-2">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder={`Write message to ${viewerName}...`}
          className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          disabled={!newMessage.trim() || sending}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all"
        >
          {sending ? "Sending..." : "Send 🚀"}
        </button>
      </form>
    </div>
  );
}

export default Chat;