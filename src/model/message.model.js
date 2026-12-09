const mongoose = require("mongoose");

const MessageSchema = new mongoose.Schema(
  {
    chat: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Chat",
      required: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // 👈 User who sent the message
      required: true,
    },
    message: {
      type: String,
      required: true, // 👈 Actual text message
      trim: true,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// ✅ Fixed model name and schema reference
const Message = mongoose.model("Message", MessageSchema);

module.exports = Message;