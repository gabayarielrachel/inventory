import { sql } from "../db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { config } from "../config.js";
import { AppError } from "../utils/error.js"; // ייבוא מחלקת השגיאה

const findUserByEmail = async (email: string) => {
  const users = await sql`
    SELECT id, email, password_hash, family_name FROM users WHERE email = ${email};
  `;
  return users.length > 0 ? users[0] : null;
};

const createUser = async (
  email: string,
  passwordPlaintext: string,
  family: string,
) => {
  try {
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(passwordPlaintext, saltRounds);

    const [newUser] = await sql`
      INSERT INTO users (email, password_hash, family_name)
      VALUES (${email}, ${passwordHash}, ${family})
      RETURNING id, email, created_at, updated_at, family_name;
    `;
    return newUser;
  } catch (error: any) {
    // אם השגיאה היא שגיאת כפילות (למשל אימייל קיים), נזרוק AppError
    if (error.code === "23505") {
      throw new AppError("Email already exists", 409);
    }
    throw new AppError("Failed to create user", 500);
  }
};

const generateTokens = (userId: number, email: string, family: string) => {
  if (!config.JWT_ACCESS_SECRET || !config.JWT_REFRESH_SECRET) {
    throw new AppError("Server configuration error: missing JWT secrets", 500);
  }

  const accessToken = jwt.sign(
    { userId, email, family },
    config.JWT_ACCESS_SECRET,
    { expiresIn: "15m" },
  );

  const refreshToken = jwt.sign({ userId }, config.JWT_REFRESH_SECRET, {
    expiresIn: "7d",
  });

  return { accessToken, refreshToken };
};

const saveRefreshToken = async (userId: number, token: string) => {
  const hashedToken = await bcrypt.hash(token, 10);
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  await sql`
    INSERT INTO refresh_tokens (user_id, token, expires_at)
    VALUES (${userId}, ${hashedToken}, ${expiresAt});
  `;
};

const verifyRefreshTokenInDb = async (
  userId: number,
  plainToken: string,
): Promise<boolean> => {
  const tokens = await sql`
    SELECT token FROM refresh_tokens 
    WHERE user_id = ${userId} AND expires_at > NOW();
  `;

  for (const row of tokens) {
    const isMatch = await bcrypt.compare(plainToken, row.token);
    if (isMatch) return true;
  }

  throw new AppError("Invalid or expired refresh token", 401);
};

const deleteRefreshToken = async (userId: number, plainToken: string) => {
  const tokens = await sql`
    SELECT id, token FROM refresh_tokens 
    WHERE user_id = ${userId};
  `;

  for (const row of tokens) {
    const isMatch = await bcrypt.compare(plainToken, row.token);
    if (isMatch) {
      await sql`DELETE FROM refresh_tokens WHERE id = ${row.id};`;
      return;
    }
  }
  throw new AppError("Token not found", 404);
};

const getUserById = async (userId: number) => {
  const users = await sql`
    SELECT id, email, family_name, created_at 
    FROM users 
    WHERE id = ${userId};
  `;

  if (users.length === 0) {
    throw new AppError("User not found", 404);
  }

  return users[0];
};

const deleteUserById = async (userId: number): Promise<void> => {
  const result = await sql`DELETE FROM users WHERE id = ${userId};`;

  if (result.length === 0) {
    throw new AppError("User not found", 404);
  }
};

const servicesUsers = {
  findUserByEmail,
  createUser,
  saveRefreshToken,
  generateTokens,
  verifyRefreshTokenInDb,
  deleteRefreshToken,
  getUserById,
  deleteUserById,
};

export default servicesUsers;
