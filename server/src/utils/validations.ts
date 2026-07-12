import { z } from "zod";

export const signUpSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  family: z.string().min(2, "Family name must be at least 2 characters"),
});

export const signInSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(1, "Password is required"),
});

export const tokenSchema = z.object({
  refreshToken: z.string().min(1, "Refresh token is required"),
});
