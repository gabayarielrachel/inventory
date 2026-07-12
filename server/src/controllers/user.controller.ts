import type { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import servicesUsers from "../services/user.service.js";
import { config } from "../config.js";
import { AppError, catchAsync } from "../utils/error.js";
import {
  signInSchema,
  signUpSchema,
  tokenSchema,
} from "../utils/validations.js";

const signUp = catchAsync(async (req: Request, res: Response) => {
  const { email, password, family } = signUpSchema.parse(req.body);

  const userExists = await servicesUsers.findUserByEmail(email);
  if (userExists) throw new AppError("Email is already registered", 409);

  const newUser = await servicesUsers.createUser(email, password, family);

  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: newUser,
  });
});

const signIn = catchAsync(async (req: Request, res: Response) => {
  const { email, password } = signInSchema.parse(req.body);

  const user = await servicesUsers.findUserByEmail(email);
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    throw new AppError("Invalid email or password", 401);
  }

  const { accessToken, refreshToken } = servicesUsers.generateTokens(
    user.id,
    user.email,
    user.family_name,
  );
  await servicesUsers.saveRefreshToken(user.id, refreshToken);

  res.status(200).json({
    success: true,
    data: { userId: user.id, accessToken, refreshToken },
  });
});

const refresh = catchAsync(async (req: Request, res: Response) => {
  const { refreshToken } = tokenSchema.parse(req.body);

  let decoded: { userId: number };
  try {
    decoded = jwt.verify(refreshToken, config.JWT_REFRESH_SECRET) as {
      userId: number;
    };
  } catch {
    throw new AppError("Invalid or expired refresh token", 403);
  }

  const isValid = await servicesUsers.verifyRefreshTokenInDb(
    decoded.userId,
    refreshToken,
  );
  if (!isValid) throw new AppError("Refresh token not found or expired", 403);

  const accessToken = jwt.sign(
    { userId: decoded.userId },
    config.JWT_ACCESS_SECRET,
    { expiresIn: "15m" },
  );
  res.status(200).json({ success: true, data: { accessToken } });
});

const signout = catchAsync(async (req: Request, res: Response) => {
  const { refreshToken } = req.body;
  if (refreshToken) {
    try {
      const decoded = jwt.verify(refreshToken, config.JWT_REFRESH_SECRET) as {
        userId: number;
      };
      await servicesUsers.deleteRefreshToken(decoded.userId, refreshToken);
    } catch {}
  }
  res.status(200).json({ success: true, message: "Logged out successfully" });
});

const getMe = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user?.userId;
  if (!userId) throw new AppError("Not authenticated", 401);

  const user = await servicesUsers.getUserById(userId);
  if (!user) throw new AppError("User not found", 404);

  res.status(200).json({ success: true, data: user });
});

const deleteMe = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user?.userId;
  if (!userId) throw new AppError("Not authenticated", 401);

  await servicesUsers.deleteUserById(userId);
  res.status(200).json({ success: true, message: "Account deleted" });
});

export default { signUp, signIn, refresh, signout, getMe, deleteMe };
