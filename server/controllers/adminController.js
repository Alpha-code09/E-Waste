import bcrypt from "bcryptjs";
import Franchise from "../models/Franchise.js";
import Item from "../models/Item.js";
import User from "../models/User.js";
import { buildItemMetrics } from "../utils/itemMetrics.js";

const slugifyCode = (value) =>
  value
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 20);

export const getSummary = async (req, res) => {
  try {
    const [items, franchises, users] = await Promise.all([
      Item.find().populate("franchiseId", "name code location"),
      Franchise.find().sort({ createdAt: -1 }),
      User.find().populate("franchiseId", "name code location").select("-password"),
    ]);

    const metrics = buildItemMetrics(items);
    const franchiseSummaries = franchises.map((franchise) => {
      const franchiseItems = items.filter((item) => String(item.franchiseId?._id || item.franchiseId) === String(franchise._id));
      return {
        _id: franchise._id,
        name: franchise.name,
        code: franchise.code,
        location: franchise.location,
        contactName: franchise.contactName,
        contactPhone: franchise.contactPhone,
        metrics: buildItemMetrics(franchiseItems),
      };
    });

    const recentSales = items
      .filter((item) => item.sale?.isSold)
      .sort((a, b) => new Date(b.sale.soldAt) - new Date(a.sale.soldAt))
      .slice(0, 6);

    res.json({
      metrics,
      franchises: franchiseSummaries,
      users,
      recentSales,
      totalFranchises: franchises.length,
      totalUsers: users.length,
    });
  } catch (error) {
    res.status(500).json({ message: "Unable to fetch admin summary" });
  }
};

export const getFranchises = async (req, res) => {
  try {
    const franchises = await Franchise.find().sort({ createdAt: -1 });
    res.json(franchises);
  } catch (error) {
    res.status(500).json({ message: "Unable to fetch franchises" });
  }
};

export const createFranchise = async (req, res) => {
  try {
    const {
      name,
      location,
      contactName,
      contactPhone,
      managerName,
      managerEmail,
      managerPassword,
      code,
    } = req.body;

    if (!name || !location || !contactName || !contactPhone || !managerName || !managerEmail || !managerPassword) {
      return res.status(400).json({ message: "Franchise and manager details are required" });
    }

    const managerExists = await User.findOne({ email: managerEmail.toLowerCase() });
    if (managerExists) {
      return res.status(400).json({ message: "Manager email is already in use" });
    }

    const franchiseCodeBase = code ? slugifyCode(code) : slugifyCode(name);
    let franchiseCode = franchiseCodeBase || `FR-${Date.now()}`;
    let suffix = 1;

    while (await Franchise.findOne({ code: franchiseCode })) {
      franchiseCode = `${franchiseCodeBase}-${suffix}`;
      suffix += 1;
    }

    const franchise = await Franchise.create({
      name,
      code: franchiseCode,
      location,
      contactName,
      contactPhone,
    });

    const hashedPassword = await bcrypt.hash(managerPassword, 10);
    await User.create({
      name: managerName,
      email: managerEmail.toLowerCase(),
      password: hashedPassword,
      role: "franchise_manager",
      franchiseId: franchise._id,
    });

    res.status(201).json(franchise);
  } catch (error) {
    res.status(500).json({ message: "Unable to create franchise" });
  }
};

export const getUsers = async (req, res) => {
  try {
    const users = await User.find().populate("franchiseId", "name code location").select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Unable to fetch users" });
  }
};
