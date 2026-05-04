import Item from "../models/Item.js";
import { buildItemMetrics } from "../utils/itemMetrics.js";

const buildScope = (user) => {
  if (user.role === "admin") {
    return {};
  }

  return { franchiseId: user.franchiseId };
};

const buildItemQuery = (req) => {
  const query = buildScope(req.user);

  if (req.query.testStatus) {
    query.testStatus = req.query.testStatus;
  }

  if (req.query.sold === "true") {
    query["sale.isSold"] = true;
  }

  if (req.query.sold === "false") {
    query["sale.isSold"] = false;
  }

  return query;
};

const canAccessItem = (item, user) => {
  if (user.role === "admin") {
    return true;
  }

  return String(item.franchiseId) === String(user.franchiseId);
};

export const addItem = async (req, res) => {
  try {
    if (!req.user.franchiseId) {
      return res.status(400).json({ message: "Franchise user is not linked to any franchise" });
    }

    const { itemName, category, sourceType, sourceName, quantity, weightKg, purchasePrice, notes, collectedAt } =
      req.body;

    if (!itemName || !category || !sourceType || !sourceName) {
      return res.status(400).json({ message: "Item name, category, source type and source name are required" });
    }

    const item = await Item.create({
      itemName,
      category,
      sourceType,
      sourceName,
      quantity: Number(quantity),
      weightKg: Number(weightKg),
      purchasePrice: Number(purchasePrice),
      notes: notes || "",
      collectedAt: collectedAt || new Date(),
      franchiseId: req.user.franchiseId,
      collectedBy: req.user._id,
      test: {
        remarks: "",
      },
      sale: {
        isSold: false,
      },
    });

    const populatedItem = await Item.findById(item._id)
      .populate("franchiseId", "name code location")
      .populate("collectedBy", "name email")
      .populate("test.testedBy", "name email")
      .populate("sale.soldBy", "name email");

    res.status(201).json(populatedItem);
  } catch (error) {
    res.status(500).json({ message: "Unable to add item" });
  }
};

export const getItems = async (req, res) => {
  try {
    const items = await Item.find(buildItemQuery(req))
      .sort({ createdAt: -1 })
      .populate("franchiseId", "name code location")
      .populate("collectedBy", "name email")
      .populate("test.testedBy", "name email")
      .populate("sale.soldBy", "name email");

    res.json(items);
  } catch (error) {
    res.status(500).json({ message: "Unable to fetch items" });
  }
};

export const getDashboard = async (req, res) => {
  try {
    const items = await Item.find(buildScope(req.user)).populate("franchiseId", "name code location");
    res.json({
      metrics: buildItemMetrics(items),
      recentItems: items
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5),
    });
  } catch (error) {
    res.status(500).json({ message: "Unable to load dashboard" });
  }
};

export const testItem = async (req, res) => {
  try {
    const { testStatus, remarks } = req.body;

    if (!["working", "non-working"].includes(testStatus)) {
      return res.status(400).json({ message: "Test status must be working or non-working" });
    }

    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    if (!canAccessItem(item, req.user)) {
      return res.status(403).json({ message: "You cannot update this item" });
    }

    if (item.sale?.isSold) {
      return res.status(400).json({ message: "Sold items cannot be retested" });
    }

    item.testStatus = testStatus;
    item.test = {
      remarks: remarks || "",
      testedAt: new Date(),
      testedBy: req.user._id,
    };

    await item.save();

    const populatedItem = await Item.findById(item._id)
      .populate("franchiseId", "name code location")
      .populate("collectedBy", "name email")
      .populate("test.testedBy", "name email")
      .populate("sale.soldBy", "name email");

    res.json(populatedItem);
  } catch (error) {
    res.status(500).json({ message: "Unable to test item" });
  }
};

export const sellItem = async (req, res) => {
  try {
    const { buyerName, buyerType, sellingPrice } = req.body;

    if (!buyerName || !buyerType || sellingPrice === undefined) {
      return res.status(400).json({ message: "Buyer name, buyer type and selling price are required" });
    }

    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    if (!canAccessItem(item, req.user)) {
      return res.status(403).json({ message: "You cannot sell this item" });
    }

    if (item.sale?.isSold) {
      return res.status(400).json({ message: "Item has already been sold" });
    }

    if (item.testStatus !== "working") {
      return res.status(400).json({ message: "Only working items can be sold" });
    }

    item.sale = {
      isSold: true,
      buyerName,
      buyerType,
      sellingPrice: Number(sellingPrice),
      soldAt: new Date(),
      soldBy: req.user._id,
    };

    await item.save();

    const populatedItem = await Item.findById(item._id)
      .populate("franchiseId", "name code location")
      .populate("collectedBy", "name email")
      .populate("test.testedBy", "name email")
      .populate("sale.soldBy", "name email");

    res.json(populatedItem);
  } catch (error) {
    res.status(500).json({ message: "Unable to sell item" });
  }
};
