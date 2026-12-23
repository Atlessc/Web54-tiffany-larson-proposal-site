import { z } from "zod";
const line = z
  .string()
  .trim()
  .min(1, "Please fill this in.")
  .max(120)
  .regex(/^[^\r\n]+$/, "Use a single line.");
export const schema = z.object({
  first: line,
  last: line,
  email: z.email("Enter a valid email address.").max(254),
  subject: line,
  message: z.string().trim().min(1, "Write a message.").max(5000),
  website: z.literal(""),
});
export type Message = z.infer<typeof schema>;
