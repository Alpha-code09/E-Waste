import mongoose from "mongoose";

const itemSchema = new mongoose.Schema(
  {
    franchiseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Franchise",
      required: true,
    },
    collectedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    itemName: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    sourceType: {
      type: String,
      enum: ["household", "shop", "factory", "kabadiwala"],
      required: true,
    },
    sourceName: {
      type: String,
      required: true,
      trim: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    weightKg: {
      type: Number,
      required: true,
      min: 0,
    },
    purchasePrice: {
      type: Number,
      required: true,
      min: 0,
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
    collectedAt: {
      type: Date,
      default: Date.now,
    },
    testStatus: {
      type: String,
      enum: ["pending", "working", "non-working"],
      default: "pending",
    },
    test: {
      remarks: {
        type: String,
        trim: true,
        default: "",
      },
      testedAt: Date,
      testedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    },
    sale: {
      isSold: {
        type: Boolean,
        default: false,
      },
      buyerName: {
        type: String,
        trim: true,
        default: "",
      },
      buyerType: {
        type: String,
        trim: true,
        default: "",
      },
      sellingPrice: {
        type: Number,
        default: 0,
        min: 0,
      },
      soldAt: Date,
      soldBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.model("Item", itemSchema);
