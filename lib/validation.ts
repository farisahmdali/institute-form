import { z } from "zod";

const phoneSchema = z
  .string()
  .trim()
  .regex(/^\d{10}$/, "Phone number must be exactly 10 digits");

export const registrationSchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required").max(100),
  email: z.string().trim().email("Enter a valid email address").max(150),
  phone: phoneSchema,
  altPhone: phoneSchema,
  qualification: z
    .string()
    .trim()
    .min(1, "Education qualification is required")
    .max(120),
  termsAccepted: z.literal(true, {
    errorMap: () => ({ message: "Terms and conditions must be accepted" }),
  }),
});

export const initiatePaymentSchema = z.object({
  registrationId: z.string().min(1, "Registration ID is required"),
});

export type RegistrationInput = z.infer<typeof registrationSchema>;

export function formatZodErrors(error: z.ZodError) {
  return error.issues.reduce<Record<string, string>>((acc, issue) => {
    const key = issue.path.join(".") || "form";
    acc[key] = issue.message;
    return acc;
  }, {});
}
