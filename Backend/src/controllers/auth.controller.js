require("dotenv").config();

const userModel = require("../model/user.model");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

// Register User
async function registerUser(req, res) {
  try {
    const { username, email, password, role = "user" } = req.body;

    // Basic Validation
    if (!username || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Check if user already exists
    const isUserAlreadyRegister = await userModel.findOne({
      $or: [{ username }, { email }],
    });

    if (isUserAlreadyRegister) {
      return res.status(409).json({
        message: "User already exists",
      });
    }

    // Hash Password
    const hash = await bcrypt.hash(password, 10);

    // Create User
    const user = await userModel.create({
      username,
      email,
      password: hash,
      role,
    });

    const secretKey = process.env.JWT_SECRET_KEY || "default_fallback_secret_key";

    // Generate Token
    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      secretKey,
      {
        expiresIn: "1d",
      }
    );

    // Set Cookie
    res.cookie("token", token, {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000,
    });

    // Remove Password
    const userResponse = user.toObject();
    delete userResponse.password;

    return res.status(201).json({
      message: "User registered successfully",
      user: userResponse,
      token,
    });
  } catch (error) {
    console.error("Register Error:", error);
    return res.status(500).json({
      message: error.message,
    });
  }
}

// Login User
async function login(req, res) {
  try {
    // FIX 1: Support both 'login' AND 'email'/'username' from frontend body
    const loginInput = req.body.login || req.body.email || req.body.username;
    const password = req.body.password;

    // Validation
    if (!loginInput || !password) {
      return res.status(400).json({
        message: "Username/Email and Password are required",
      });
    }

    // FIX 2: Dynamic search based on loginInput
    const user = await userModel.findOne({
      $or: [
        { username: loginInput }, 
        { email: loginInput }
      ],
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid username/email or password",
      });
    }

    // Check Password
    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid username/email or password",
      });
    }

    // FIX 3: Safety check for JWT secret key
    const secretKey = process.env.JWT_SECRET_KEY || "default_fallback_secret_key";

    // Generate Token
    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      secretKey,
      {
        expiresIn: "1d",
      }
    );

    // Set Cookie
    res.cookie("token", token, {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000,
    });

    // Remove Password
    const userResponse = user.toObject();
    delete userResponse.password;

    return res.status(200).json({
      message: "Login successful",
      user: userResponse,
      token,
    });
  } catch (error) {
    console.error("Login Error Details:", error); // Terminal par complete error print hoga
    return res.status(500).json({
      message: error.message,
    });
  }
}

module.exports = {
  registerUser,
  login,
};