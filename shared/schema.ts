import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const leads = pgTable("leads", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fullName: text("full_name").notNull(),
  mobile: text("mobile").notNull(),
  otpVerified: boolean("otp_verified").notNull().default(false),
  salonName: text("salon_name").notNull(),
  googleMapsUrl: text("google_maps_url"),
  city: text("city").notNull(),
  pincode: text("pincode").notNull(),
  address: text("address"),
  menuCardUrl: text("menu_card_url").notNull(),
  galleryUrls: text("gallery_urls").array().notNull(),
  source: jsonb("source"),
  consent: boolean("consent").notNull().default(false),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertLeadSchema = createInsertSchema(leads).omit({
  id: true,
  createdAt: true,
});

export type InsertLead = z.infer<typeof insertLeadSchema>;
export type Lead = typeof leads.$inferSelect;

// OTP verification schema
export const otpVerificationSchema = z.object({
  mobile: z.string().regex(/^\d{10}$/, "Mobile must be 10 digits"),
  otp: z.string().regex(/^\d{6}$/, "OTP must be 6 digits"),
});

export type OTPVerification = z.infer<typeof otpVerificationSchema>;
