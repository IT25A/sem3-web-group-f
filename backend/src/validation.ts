import { z } from "zod";

export const icaoNameSchema = z.string().trim().min(1).max(10);
export const registrationSchema = z.string().trim().min(1).max(6);

export const planeTypeSchema = z
  .object({
    icaoName: icaoNameSchema,
    manufacturer: z.string().trim().min(1).max(42),
  })
  .strict();

export const updatePlaneTypeSchema = z
  .object({
    manufacturer: z.string().trim().min(1).max(42),
  })
  .strict();

export const createPlaneSchema = z
  .object({
    registration: registrationSchema,
    typeIcaoName: icaoNameSchema,
  })
  .strict();

export const updatePlaneSchema = z
  .object({
    typeIcaoName: icaoNameSchema,
  })
  .strict();
