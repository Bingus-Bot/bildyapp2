import { z } from "zod";

const trimmedString = (min = 1) =>
  z.string().trim().min(min);

const addressSchema = z.object({
  street: trimmedString(2),
  number: trimmedString(1),
  postal: trimmedString(3),
  city: trimmedString(2),
  province: trimmedString(2),
});

export const registerSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().trim().min(8),
});

export const validationSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Code must contain exactly 6 digits"),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().trim().min(8),
});

export const completeRegisterSchema = z.object({
  name: trimmedString(2),
  lastName: trimmedString(2),
  phone: trimmedString(6),
  nif: z.string().trim().toUpperCase().min(5),
  birthDate: z.string().trim(),
  address: addressSchema,
});

export const assignCompanySchema = z
  .object({
    cif: z.string().trim().toUpperCase().min(3),
    name: trimmedString(2),
    address: addressSchema,
    isFreelance: z.boolean().default(false),
  })
  .transform((data) => ({
    ...data,
    cif: data.cif.toUpperCase(),
  }));

export const refreshTokenSchema = z.object({
  refreshToken: z.string().trim().min(1),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().trim().min(8),
    newPassword: z.string().trim().min(8),
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must be different from current password",
    path: ["newPassword"],
  });

export const inviteUserSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
});

export const logoutSchema = z.object({}).optional();