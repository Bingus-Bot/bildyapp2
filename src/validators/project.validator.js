import { z } from "zod";

const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid id");

const trimmedString = (min = 1) => z.string().trim().min(min);

const addressSchema = z.object({
  street: trimmedString(2),
  number: trimmedString(1),
  postal: trimmedString(3),
  city: trimmedString(2),
  province: trimmedString(2),
});

const projectBodySchema = z.object({
  client: objectIdSchema,
  name: trimmedString(2),
  projectCode: z.string().trim().toUpperCase().min(2),
  address: addressSchema,
  email: z.string().trim().toLowerCase().email(),
  notes: z.string().trim().optional(),
  active: z.boolean().optional(),
});

export const createProjectSchema = projectBodySchema;

export const updateProjectSchema = projectBodySchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "At least one field is required",
  }
);
