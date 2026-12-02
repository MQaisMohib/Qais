import { z } from "zod";

export function sanitizeText(input: string): string {
  return input
    .replace(/<[^>]*>/g, "")
    .replace(/\0/g, "")
    .trim();
}

export const poemInputSchema = z.object({
  title: z.string().min(2).max(160),
  categoryId: z.string().uuid(),
  body: z.string().min(10).max(12000),
  tags: z.array(z.string().min(1).max(32)).max(8).default([]),
  status: z.enum(["draft", "submitted"]),
});

export const newsletterSchema = z.object({
  email: z.string().email().max(254),
});

export const orderInputSchema = z.object({
  buyerName: z.string().min(2).max(120),
  buyerEmail: z.string().email().max(254),
  buyerPhone: z.string().min(7).max(20),
  shippingAddress: z.string().min(5).max(300),
  city: z.string().min(2).max(80),
  postalCode: z.string().min(3).max(20),
  paymentMethod: z.enum(["cod", "jazzcash", "easypaisa", "bank_transfer"]),
  transactionId: z.string().max(120).optional(),
  proofPath: z.string().max(300).optional(),
  items: z
    .array(
      z.object({
        bookId: z.string().uuid(),
        quantity: z.number().int().min(1).max(20),
      })
    )
    .min(1)
    .max(20),
});
