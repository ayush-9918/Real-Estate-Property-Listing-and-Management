const jwt = require("jsonwebtoken");
const propertyModel = require("../model/property.model");
const uploadImage = require("../services/services.storage");
const Like = require("../model/like.model");
const View =require("../model/views.model")
// Import your propertyModel and uploadImage helper as per your original file architecture

async function createProperty(req, res) {
  try {
    // 1. Get token flexibly from cookies OR Authorization Headers
    const token = req.cookies?.token || req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized! Token not found.",
      });
    }

    // 2. Verify JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);

    // 3. Check owner role
    if (decoded.role !== "owner") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Only owners can create properties.",
      });
    }

    // 4. Get data from request body
    const { title, description, price, location, contact,width,length ,latitude,longitude} = req.body;

    // 5. Safe Number Parsing (prevents the 'NaN' validation crash)
    const parsedPrice = price ? Number(price) : NaN;
    const parsedContact = contact ? Number(contact) : NaN;

    if (isNaN(parsedPrice) || isNaN(parsedContact)) {
      return res.status(400).json({
        success: false,
        message: "Price and Contact must be valid numeric values.",
      });
    }

    // 6. Check images array populated by your multer middleware
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please upload at least one image.",
      });
    }

    // 7. Upload images to ImageKit concurrently
    const uploadPromises = req.files.map((file) => uploadImage(file));
    const uploadResults = await Promise.all(uploadPromises);

    // Map outcomes cleanly whether they return a string URL directly or an object containing a .url properties
    const imageUrls = uploadResults.map((result) => result.url || result);

    // 8. Save property to database
    const property = await propertyModel.create({
      title,
      description,
      price: parsedPrice,
      location,
      contact: parsedContact,
      image: imageUrls, 
      width,
      length,
      latitude,
      longitude,
      owner: decoded.id,
    });

    return res.status(201).json({
      success: true,
      message: "Property created successfully.",
      property,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}


async function deleteProperty(req, res) {
  try {
    // 1. Extract Token
    const token = req.cookies?.token || req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({
        message: "Unauthorized. Missing access token.",
      });
    }

    // 2. Decode Token
    const decode = jwt.verify(token, process.env.JWT_SECRET_KEY);

    // 3. Find and Delete in ONE atomic operation to secure data and save database trips
    // This looks for a property that matches the requested ID AND has the matching owner ID.
    const property = await propertyModel.findOneAndDelete({
      _id: req.params.id,
      owner: decode.id
    });

    // 4. If nothing was found/deleted, it either doesn't exist or belongs to someone else
    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found or you are not authorized to delete it.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Property deleted successfully",
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}






async function updateProperty(req, res) {
  try {
    // 1. Extract Token
    const token = req.cookies?.token || req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token not found. Please login first.'
      });
    }

    // 2. Verify Token
    const decode = jwt.verify(token, process.env.JWT_SECRET_KEY);

    // 3. Role Check
    if (decode.role !== "owner") {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Only owners can edit properties.'
      });
    }

    const updateId = req.params.id; 

    // 4. Update in DB with Ownership Verification in single query
    const updatedProperty = await propertyModel.findOneAndUpdate(
      { _id: updateId, owner: decode.id },
      { $set: req.body }, 
      { new: true, runValidators: true }
    );

    if (!updatedProperty) {
      return res.status(404).json({
        success: false,
        message: 'Property not found or you are not authorized to edit it.'
      });
    }

    // 5. Response
    return res.status(200).json({
      success: true,
      message: "Property updated successfully",
      data: updatedProperty
    });

  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token.'
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
}
async function posts(req, res) {
  try {
     const token = req.cookies?.token || req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({
        message: 'Invalid access. Token missing.'
      });
    }

    // 2. Token ko verify karke login user (owner) ki ID nikalna
    const decode = jwt.verify(token, process.env.JWT_SECRET_KEY);

    // 3. Database se SIRF US OWNER ki properties fetch karein jo login hai
    // Humne find() ke andar filter laga diya hai: { owner: decode.id }
    const property = await propertyModel.find({ owner: decode.id });

    // 4. Check karein ki kya is owner ne koi property post ki hai ya nahi
    if (property.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'Aapne abhi tak koi property add nahi ki hai.',
        data: []
      });
    }

    // 5. Saara data response me bhej dein
    return res.status(200).json({
      success: true,
      total: property.length,
      data: property // Isme sirf isi owner ka data hoga
    });

  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
}


async function countLike(req, res) {
  try {
    const token = req.cookies?.token || req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token not found. Please login first.'
      });
    }

    // Verify Token
    jwt.verify(token, process.env.JWT_SECRET_KEY);

    const updateId = req.params.id;

    if (!updateId || !mongoose.Types.ObjectId.isValid(updateId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid property ID.'
      });
    }

    // 1. Fixed countDocuments spelling (was countDocument)
    // 2. Pass property field object instead of raw ID
    const count = await likeModel.countDocuments({ property: updateId });

    return res.status(200).json({
      success: true,
      count
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
}
      
     



// 1. Fixed getLikeCount (Ab ye 'Like' model use karega, 'View' nahi)
const getLikeCount = async (req, res) => {
  try {
    const { id } = req.params;

    // ✅ FIX: 'View' model ki jagah 'Like' model query karein
    const count = await Like.countDocuments({
      property: id,
    });

    // Cache-Bypass Headers
    res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");

    return res.status(200).json({
      success: true,
      count: count || 0, // Strict fallback to 0
    });
  } catch (error) {
    console.error("Get Like Count Error:", error);

    return res.status(500).json({
      success: false,
      count: 0,
      message: error.message,
    });
  }
};

// 2. getViewCount
const getViewCount = async (req, res) => {
  try {
    const { id: propertyId } = req.params;

    const token = req.cookies?.token || req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token not found. Please login first.'
      });
    }

    const decode = jwt.verify(token, process.env.JWT_SECRET_KEY);
    const userId = decode.id || decode._id;

    // View entry in View collection
    await View.updateOne(
      { property: propertyId, user: userId },
      { property: propertyId, user: userId },
      { upsert: true }
    );

    const count = await View.countDocuments({ property: propertyId });

    res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");

    return res.status(200).json({
      success: true,
      count: count || 0,
    });

  } catch (error) {
    console.error("Get View Count Error:", error);

    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token.",
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 3. getPropertyViewsWithUsers
const getPropertyViewsWithUsers = async (req, res) => {
  try {
    const { id: propertyId } = req.params;

    const views = await View.find({ property: propertyId })
      .populate("user", "username email avatar")
      .sort({ createdAt: -1 });

    const count = views.length;

    const usersWhoViewed = views
      .map((v) => v.user)
      .filter((u) => u !== null && u !== undefined);

    res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");

    return res.status(200).json({
      success: true,
      count: count || 0,
      views,
      usersWhoViewed,
    });

  } catch (error) {
    console.error("Fetch Views Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getLikeCount,
  getViewCount,
  getPropertyViewsWithUsers
};


 





module.exports = {
  createProperty,deleteProperty,updateProperty,posts, getLikeCount,getViewCount, getPropertyViewsWithUsers 
};