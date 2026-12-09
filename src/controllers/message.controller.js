const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const Chat = require("../model/chat.model");
const Message = require("../model/message.model");

// 1. GET MESSAGES CONTROLLER
async function getMessages(req, res) {
  try {
    const receiverId = req.params.id;

    // Check valid Mongo ID
    if (!mongoose.Types.ObjectId.isValid(receiverId)) {
      return res.status(400).json({ success: false, message: "Invalid Receiver ID format" });
    }

    const token = req.cookies?.token || req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({ success: false, message: "Unauthorized! Token missing." });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    // Flexible sender ID extraction
    const senderId = decoded._id || decoded.id || decoded.userId;

    if (!mongoose.Types.ObjectId.isValid(senderId)) {
      return res.status(400).json({ success: false, message: "Invalid Sender ID from token" });
    }

    const chat = await Chat.findOne({
      Participant: { $all: [senderId, receiverId] },
    });

    if (!chat) {
      return res.status(200).json({ success: true, messages: [] });
    }

    const messages = await Message.find({ chat: chat._id }).sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      messages: messages,
    });
  } catch (error) {
    console.error("Get Messages Error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
}

// 2. SEND MESSAGE CONTROLLER
async function sendMessage(req, res) {
  try {
    const receiverId = req.params.id;
    const messageText = req.body.messageText || req.body.message || req.body.content;
    const propertyId = req.body.propertyId;

    if (!messageText) {
      return res.status(400).json({ success: false, message: "Message content is required." });
    }

    // Token Authorization
    const token = req.cookies?.token || req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({ success: false, message: "Unauthorized! Token not found." });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    // 🟢 Handle all common JWT ID keys (_id, id, userId)
    const senderId = decoded._id || decoded.id || decoded.userId;

    // Validate Both ObjectIDs Before MongoDB Operations
    if (!mongoose.Types.ObjectId.isValid(receiverId)) {
      return res.status(400).json({
        success: false,
        message: `Invalid Receiver ID: "${receiverId}" provided.`,
      });
    }

    if (!mongoose.Types.ObjectId.isValid(senderId)) {
      return res.status(400).json({
        success: false,
        message: `Invalid Sender ID: "${senderId}" extracted from token.`,
      });
    }

    if (senderId === receiverId) {
      return res.status(400).json({
        success: false,
        message: "You cannot send a message to yourself.",
      });
    }

    // Prepare Query
    const query = { Participant: { $all: [senderId, receiverId] } };
    
    // Only attach property filter if it's a valid ObjectId
    if (propertyId && mongoose.Types.ObjectId.isValid(propertyId)) {
      query.property = propertyId;
    }

    let chat = await Chat.findOne(query);

    if (!chat) {
      chat = await Chat.create({
        property: (propertyId && mongoose.Types.ObjectId.isValid(propertyId)) ? propertyId : null,
        Participant: [senderId, receiverId],
      });
    }

    // Create Message
    const newMessage = await Message.create({
      chat: chat._id,
      sender: senderId,
      message: messageText,
    });

    return res.status(201).json({
      success: true,
      message: "Message sent successfully!",
      newMessage: newMessage,
    });
  } catch (error) {
    console.error("Send Message Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Internal Server Error",
    });
  }
}

module.exports = { sendMessage, getMessages };