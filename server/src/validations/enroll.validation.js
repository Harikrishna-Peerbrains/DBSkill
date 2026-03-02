import { z } from "zod";

export const enrollSchema = z.object({
  firstName: z.string().min(2).max(50),
  lastName: z.string().min(1).max(50),
  dateOfBirth: z
    .string()
    .refine((date) => !isNaN(Date.parse(date)), "Invalid date format"),
  gender: z.enum(["male", "female", "other"]),
  mobile: z.string().regex(/^[0-9]{10}$/, "Mobile must be 10 digits"),
  house: z.string().min(1),
  street: z.string().min(1),
  city: z.string().min(1),
  state: z.string().min(1),
  pincode: z.string().regex(/^[0-9]{6}$/, "Pincode must be 6 digits"),
});
