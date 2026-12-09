const jwt = require('jsonwebtoken');
const propertyModel = require('../model/property.model');
const likeModel=require('../model/like.model')

const userModel=require('./../model/user.model')


const fetchPost = async (req, res) => {
  try {
    let token = null;

    // ============================
    // 1. Token from Cookie
    // ============================
    if (req.cookies?.token) {
      token = req.cookies.token;
    }

    // ============================
    // 2. Token from Authorization Header
    // ============================
    if (!token && req.headers.authorization) {
      const authHeader = req.headers.authorization;

      if (authHeader.startsWith("Bearer ")) {
        token = authHeader.split(" ")[1];
      }
    }

    // ============================
    // 3. Token Missing
    // ============================
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Token missing.",
      });
    }

    // ============================
    // 4. Verify JWT
    // ============================
    const decode = jwt.verify(token, process.env.JWT_SECRET_KEY);

    // ============================
    // 5. Role Check
    // ============================
    if (decode.role !== "user") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Only users can access this resource.",
      });
    }

    // ============================
    // 6. Fetch All Properties
    // ============================
    const allPost = await propertyModel.find().sort({createdAt:-1});

    // ============================
    // 7. No Data Found
    // ============================
    if (allPost.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No properties found.",
        total: 0,
        data: [],
      });
    }

    // ============================
    // 8. Success Response
    // ============================
    return res.status(200).json({
      success: true,
      message: "Properties fetched successfully.",
      total: allPost.length,
      data: allPost,
    });

  } catch (error) {
    console.error("Fetch Property Error:", error);

    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or Expired Token.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
      error: error.message,
    });
  }
};



const searchPost = async (req, res) => {
  try {
    let token = null;

    // ==========================================
    // 1. Get Token From Cookies (यदि उपलब्ध हो)
    // ==========================================
    if (req.cookies?.token) {
      token = req.cookies.token;
    }

    // ==========================================
    // 2. Get Token From Authorization Header (Vite / React App)
    // ==========================================
    if (!token && req.headers.authorization) {
      const authHeader = req.headers.authorization;
      if (authHeader.startsWith("Bearer ")) {
        token = authHeader.split(" ")[1];
      }
    }

    // ==========================================
    // 3. Token Missing Validation
    // ==========================================
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Token missing.",
      });
    }

    // ==========================================
    // 4. Verify & Decode JWT
    // ==========================================
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);

    // ==========================================
    // 5. Allow only Users (Strict Role Check)
    // ==========================================
    if (decoded.role !== "user") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Only users can search properties.",
      });
    }

    // ==========================================
    // 6. Get search query from frontend
    // ==========================================
    const search = req.query.search?.trim();

    // If search is empty, return empty list
    if (!search) {
      return res.status(200).json({
        success: true,
        results: 0,
        data: [],
      });
    }

    // ==========================================
    // 7. Search Properties with Case-Insensitive Regex
    // ==========================================
    const properties = await propertyModel.find({
      $or: [
        {
          title: {
            $regex: search,
            $options: "i",
          },
        },
        {
          location: {
            $regex: search,
            $options: "i",
          },
        },
        {
          description: {
            $regex: search,
            $options: "i",
          },
        },
      ],
    });

    return res.status(200).json({
      success: true,
      results: properties.length,
      data: properties,
    });

  } catch (error) {
    console.error("Search Error:", error);

    // JWT Specific Errors Handling
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or Expired Token.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
      error: error.message,
    });
  }
};


async function toggleLike(req, res) {
  try {
    let token = null;

    // ==========================================
    // 1. Get Token From Cookies (यदि उपलब्ध हो)
    // ==========================================
    if (req.cookies?.token) {
      token = req.cookies.token;
    }

    // ==========================================
    // 2. Get Token From Authorization Header (Vite / React React App)
    // ==========================================
    if (!token && req.headers.authorization) {
      const authHeader = req.headers.authorization;
      if (authHeader.startsWith("Bearer ")) {
        token = authHeader.split(" ")[1];
      }
    }

    // ==========================================
    // 3. Token Missing Validation
    // ==========================================
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Token missing.",
      });
    }

    // ==========================================
    // 4. Decode & Verify Token
    // ==========================================
    const decode = jwt.verify(token, process.env.JWT_SECRET_KEY);
    const userId = decode.id;
    const propertyId = req.params.id;

    if (!propertyId) {
      return res.status(400).json({
        success: false,
        message: "Property ID is required.",
      });
    }

    // ==========================================
    // 5. Strict Role Check
    // ==========================================
    if (decode?.role !== "user") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Only users can like properties.",
      });
    }

    // ==========================================
    // 6. Toggle Like (Like / Unlike Logic)
    // ==========================================
    const isAlreadyLike = await likeModel.findOne({
      user: userId,
      property: propertyId,
    });

    if (isAlreadyLike) {
      // पहले से liked है तो UNLIKE (Delete) करें
      await likeModel.findByIdAndDelete(isAlreadyLike._id);
      return res.status(200).json({
        success: true,
        message: "Property removed from favorites.",
        isLiked: false, // फ्रंटएंड स्टेट अपडेट करने के लिए मददगार
      });
    }

    // Liked नहीं है तो LIKE (Create) करें
    const likeProperty = await likeModel.create({
      user: userId,
      property: propertyId,
    });

    return res.status(200).json({
      success: true,
      message: "Property added to favorites ❤️",
      isLiked: true,
      data: likeProperty,
    });

  } catch (error) {
    console.error("toggleLike Error:", error);

    // JWT स्पेसिफिक एरर्स हैंडलिंग
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or Expired Token.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
      error: error.message,
    });
  }
}

async function fetchLike(req, res) {
  try {
    const authHeader = req.headers.authorization;

    // 1. Authorization Header check
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided in authorization header.'
      });
    }

    const token = authHeader.split(" ")[1];
    let decode;

    // 2. Token Verification check with custom error handling
    try {
      decode = jwt.verify(token, process.env.JWT_SECRET_KEY);
    } catch (jwtError) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token.',
        error: jwtError.message
      });
    }

    const userId = decode.id;

    // 3. Strict Role Check
    if (decode?.role !== 'user') {
      return res.status(403).json({ 
        success: false,
        message: "Access denied. Only users can view liked properties."
      });
    }

    // 4. Database query and Populate
    const likeProperty = await likeModel.find({ user: userId }).populate("property");

    // 5. Success response
    return res.status(200).json({ 
      success: true,
      message: "All liked properties fetched successfully.",
      total: likeProperty.length,
      data: likeProperty
    });

  } catch (error) {
    // Ab yahan sirf actual server ya database crash waale errors hi aayenge (500 OK standard)
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message 
    });
  }
}



const DetailInfo = async (req, res) => {
  try {
    let token = null;

    // ===============================
    // Get Token From Cookie
    // ===============================
    if (req.cookies?.token) {
      token = req.cookies.token;
    }

    // ===============================
    // Get Token From Authorization Header
    // ===============================
    if (!token && req.headers.authorization) {
      const authHeader = req.headers.authorization;

      if (authHeader.startsWith("Bearer ")) {
        token = authHeader.split(" ")[1];
      }
    }

    // ===============================
    // Token Missing
    // ===============================
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Token missing.",
      });
    }

    // ===============================
    // Verify Token
    // ===============================
    const decode = jwt.verify(token, process.env.JWT_SECRET_KEY);

    // ===============================
    // Role Check
    // ===============================
    

    // ===============================
    // Property ID Validation
    // ===============================
    const propertyId = req.params.id;
    if (!propertyId) {
      return res.status(400).json({
        success: false,
        message: "Property ID is required.",
      });
    }

    // ===============================
    // Find Property
    // ===============================
    const property = await propertyModel
      .findById(propertyId)
      .populate("owner", "username email"); // केवल आवश्यक फील्ड्स ही पॉप्युलेट करें (सिक्योरिटी के लिए)

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found.",
      });
    }

    // ===============================
    // Success Response
    // ===============================
    return res.status(200).json({
      success: true,
      message: "Property fetched successfully.",
      data: property,
    });

  } catch (error) {
    console.error("DetailInfo Error:", error);

    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or Expired Token.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
      error: error.message,
    });
  }
};



async function getData(req, res) {
  try {
    const id = req.params.id;

    // 1. Headers se Authorization nikalna ("Bearer <token>")
    const authHeader = req.headers.authorization;

    // Check karna ki header aaya hai aur woh 'Bearer ' se start ho raha hai ya nahi
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided in authorization header.'
      });
    }

    // 2. "Bearer " string ko hata kar sirf actual token string alag karna
    const token = authHeader.split(" ")[1];

    // 3. Token ko verify karna (Agar token fail hua toh automatic catch block mein jayega)
    const decode = jwt.verify(token, process.env.JWT_SECRET_KEY);

    // 4. Role checking logic
    

    // 5. Database se ID match karke user fetch karna
    const data = await userModel.findById(id);

    if (!data) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // 6. Success Response
    return res.status(200).json({
      success: true,
      data: data
    });

  } catch (error) {
    // Agar token expired, altered ya invalid hoga toh jwt.verify yahan error bhejega
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token.',
      error: error.message
    });
  }
}



module.exports = {
  fetchPost,searchPost,toggleLike,fetchLike,DetailInfo,getData
};