import dotenv from "dotenv";

dotenv.config();

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is missing");
if (!process.env.JWT_ACCESS_SECRET)
  throw new Error("JWT_ACCESS_SECRET is missing");
if (!process.env.JWT_REFRESH_SECRET)
  throw new Error("JWT_REFRESH_SECRET is missing");

export const config = {
  DATABASE_URL: process.env.DATABASE_URL,
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET,
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
};
