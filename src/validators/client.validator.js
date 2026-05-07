import { z } from "zod";

const trimmedString = (min = 1) => z.string().trim().min(min);

const addressSchema = z.object({
  street: trimmedString(2),
  number: trimmedString(1),
  postal: trimmedString(3),
  city: trimmedString(2),
  province: trimmedString(2),
});

const clientBodySchema = z.object({
  name: trimmedString(2),
  cif: z.string().trim().toUpperCase().min(3),
  email: z.string().trim().toLowerCase().email(),
  phone: z.string().trim().min(6).optional(),
  address: addressSchema,
});

export const createClientSchema = clientBodySchema;

export const updateClientSchema = clientBodySchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "At least one field is required",
  }
);
