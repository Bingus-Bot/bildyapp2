import { z } from "zod";

const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid id");

const trimmedString = (min = 1) => z.string().trim().min(min);

const materialItemSchema = z.object({
  material: trimmedString(1),
  quantity: z.coerce.number().positive(),
  unit: trimmedString(1),
});

const workerSchema = z.object({
  name: trimmedString(2),
  hours: z.coerce.number().positive(),
});

export const createDeliveryNoteSchema = z
  .object({
    project: objectIdSchema,
    format: z.enum(["material", "hours"]),
    description: trimmedString(2),
    workDate: z.coerce.date(),
    material: z.string().trim().optional(),
    quantity: z.coerce.number().positive().optional(),
    unit: z.string().trim().optional(),
    materials: z.array(materialItemSchema).optional(),
    hours: z.coerce.number().positive().optional(),
    workers: z.array(workerSchema).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.format === "material") {
      const hasSingleMaterial = Boolean(data.material && data.quantity && data.unit);
      const hasMaterials = Boolean(data.materials?.length);

      if (!hasSingleMaterial && !hasMaterials) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Material notes require material, quantity, and unit, or a materials list",
          path: ["material"],
        });
      }
    }

    if (data.format === "hours") {
      const hasTotalHours = data.hours !== undefined;
      const hasWorkers = Boolean(data.workers?.length);

      if (!hasTotalHours && !hasWorkers) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Hours notes require hours or a workers list",
          path: ["hours"],
        });
      }
    }
  });

export const signDeliveryNoteSchema = z.object({
  signatureData: z.string().trim().min(20),
});
