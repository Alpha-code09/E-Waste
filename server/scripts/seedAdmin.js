import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import connectDB from "../config/db.js";
import User from "../models/User.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, "..", ".env") });

const parseArgs = () => {
  const args = process.argv.slice(2);
  const values = {};

  for (let index = 0; index < args.length; index += 1) {
    const part = args[index];
    if (part.startsWith("--")) {
      const key = part.slice(2);
      values[key] = args[index + 1];
      index += 1;
    }
  }

  return values;
};

const seedAdmin = async () => {
  const args = parseArgs();
  const name = args.name || process.env.ADMIN_NAME;
  const email = args.email || process.env.ADMIN_EMAIL;
  const password = args.password || process.env.ADMIN_PASSWORD;

  if (!name || !email || !password) {
    console.error("Usage: npm run seed:admin -- --name \"Lohum Admin\" --email admin@lohum.com --password yourpassword");
    process.exit(1);
  }

  await connectDB();

  const existingAdmin = await User.findOne({ email: email.toLowerCase() });
  if (existingAdmin) {
    console.log("Admin already exists for this email.");
    process.exit(0);
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  await User.create({
    name,
    email: email.toLowerCase(),
    password: hashedPassword,
    role: "admin",
  });

  console.log(`Admin created for ${email.toLowerCase()}`);
  process.exit(0);
};

seedAdmin().catch((error) => {
  console.error("Failed to seed admin:", error.message);
  process.exit(1);
});
