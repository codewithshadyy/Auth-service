


import { z } from "zod";

export const registerUserSchema = z.object({
  body: z.object({
    email: z
      .string()
      .trim()
      .email("A valid email address is required.")
      .max(254),

    password: z
      .string()
      .min(12, "Password must contain at least 12 characters.")
      .refine(
        password => Buffer.byteLength(password, "utf8") <= 128,
        "Password must not exceed 128 bytes."
      ),

    displayName: z
      .string()
      .trim()
      .min(2)
      .max(80)
      .optional()
  }).strict()
}); 