const mongoose = require("mongoose");

const chatSchema = new mongoose.Schema(
  {
    Participant: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property", // 👈 Property model ka ref
      required: true,
    },
  },
  { timestamps: true } // 💡 Automatic createdAt & updatedAt fields
);

// ✅ Corrected syntax
const Chat = mongoose.model("Chat", chatSchema);

module.exports = Chat;