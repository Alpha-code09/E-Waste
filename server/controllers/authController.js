import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import Franchise from "../models/Franchise.js";
import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  employeeId: user.employeeId || "",
  franchiseId: user.franchiseId?._id || user.franchiseId || null,
  franchise: user.franchiseId
    ? {
        _id: user.franchiseId._id || user.franchiseId,
        name: user.franchiseId.name,
        code: user.franchiseId.code,
        location: user.franchiseId.location,
        contactName: user.franchiseId.contactName,
        contactPhone: user.franchiseId.contactPhone,
      }
    : null,
});

export const getSetupStatus = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        hasAdmin: false,
        dbConnected: false,
        message: "Database is not connected",
      });
    }

    const adminCount = await User.countDocuments({ role: "admin" });
    res.json({ hasAdmin: adminCount > 0, dbConnected: true });
  } catch (error) {
    res.status(500).json({ message: "Unable to check setup status" });
  }
};

export const register = async (req, res) => {
  try {
    const { name, email, password, role = "franchise_staff", franchiseId, franchiseCode, employeeId } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email and password are required" });
    }

    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
      return res.status(400).json({ message: "User already exists" });
    }

    let assignedFranchiseId = null;
    let normalizedRole = role;

    if (role === "admin") {
      const adminCount = await User.countDocuments({ role: "admin" });
      if (adminCount > 0) {
        return res.status(403).json({ message: "Admin sign-up is disabled. Please use admin sign-in." });
      }
    }

    if (role === "franchise_manager" || role === "franchise_staff") {
      if (!franchiseId && !franchiseCode) {
        return res.status(400).json({ message: "Franchise ID or franchise code is required" });
      }

      const franchise = franchiseId
        ? await Franchise.findById(franchiseId)
        : await Franchise.findOne({ code: String(franchiseCode).toUpperCase().trim() });

      if (!franchise) {
        return res.status(404).json({ message: "Franchise not found" });
      }

      assignedFranchiseId = franchise._id;
      normalizedRole = role === "franchise_manager" ? "franchise_manager" : "franchise_staff";
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: normalizedRole,
      franchiseId: assignedFranchiseId,
      employeeId: employeeId || "",
    });

    const populatedUser = await User.findById(user._id).populate("franchiseId");

    res.status(201).json({
      user: sanitizeUser(populatedUser),
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: "Unable to register user" });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password, portal } = req.body;
    const user = await User.findOne({ email: email?.toLowerCase() }).populate("franchiseId");

    if (!user || !(await bcrypt.compare(password || "", user.password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    if (portal === "admin" && user.role !== "admin") {
      return res.status(403).json({ message: "This account does not belong to the admin portal" });
    }

    if (portal === "franchise" && user.role === "admin") {
      return res.status(403).json({ message: "Please use the admin portal for this account" });
    }

    res.json({
      user: sanitizeUser(user),
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: "Unable to login" });
  }
};

export const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate("franchiseId");
    res.json({ user: sanitizeUser(user) });
  } catch (error) {
    res.status(500).json({ message: "Unable to fetch current user" });
  }
};
