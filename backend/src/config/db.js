const mongoose = require("mongoose");
const path = require("path");
const fs = require("fs");

// If MONGO_URI is set (.env) it is used (local MongoDB or Atlas).
// If it is empty, an embedded MongoDB is started automatically and its data
// is saved in backend/.localdb, so nothing needs to be installed.
const startEmbedded = async () => {
  const { MongoMemoryServer } = require("mongodb-memory-server");
  const dbPath = path.join(__dirname, "../../.localdb");
  fs.mkdirSync(dbPath, { recursive: true });
  console.log("No MONGO_URI set -> starting embedded MongoDB (first run downloads it, please wait)...");
  const server = await MongoMemoryServer.create({
    instance: { dbPath, storageEngine: "wiredTiger" },
  });
  return server.getUri("mentorshub");
};

const seedAdmin = async () => {
  const Admin = require("../modules/admin/admin.model");
  const { hashPassword } = require("../utils/hashPassword");
  const email = "mentorsHub@gmail.com";
  if (await Admin.findOne({ email })) return;
  await Admin.create({ email, password: await hashPassword("test@123mh") });
  console.log("Default admin created ->", email, "/ test@123mh");
};

const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI || (await startEmbedded());
    await mongoose.connect(uri);
    console.log("MongoDB Connected");
    await seedAdmin();
  } catch (error) {
    console.error("DB Error:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
