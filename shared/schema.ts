import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, integer, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const managers = pgTable("managers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const employees = pgTable("employees", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  cpf: text("cpf").notNull().unique(),
  role: text("role").notNull(),
  email: text("email").notNull().unique(),
  isActive: boolean("is_active").default(true),
  photos: text("photos").array().default([]),
  createdAt: timestamp("created_at").defaultNow(),
});

export const timeRecords = pgTable("time_records", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  employeeId: varchar("employee_id").references(() => employees.id).notNull(),
  type: text("type").notNull(), // 'check-in' | 'check-out'
  timestamp: timestamp("timestamp").defaultNow(),
  confidence: decimal("confidence", { precision: 5, scale: 2 }),
  location: text("location"),
  device: text("device"),
  isManual: boolean("is_manual").default(false),
  justification: text("justification"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const settings = pgTable("settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  confidenceThreshold: integer("confidence_threshold").default(85),
  allowManualEntry: boolean("allow_manual_entry").default(true),
  workStartTime: text("work_start_time").default("08:00"),
  workEndTime: text("work_end_time").default("18:00"),
  requireLocation: boolean("require_location").default(true),
  companyName: text("company_name").default("Minha Empresa LTDA"),
  mainAddress: text("main_address"),
});

export const subscriptions = pgTable("subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  plan: text("plan").notNull(), // 'basic' | 'pro' | 'enterprise'
  status: text("status").notNull(), // 'active' | 'past_due' | 'canceled'
  maxEmployees: integer("max_employees").notNull(),
  maxRecognitions: integer("max_recognitions").notNull(),
  currentEmployees: integer("current_employees").default(0),
  currentRecognitions: integer("current_recognitions").default(0),
  nextBilling: timestamp("next_billing"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertManagerSchema = createInsertSchema(managers).omit({
  id: true,
  createdAt: true,
});

export const insertEmployeeSchema = createInsertSchema(employees).omit({
  id: true,
  createdAt: true,
  photos: true,
  isActive: true,
});

export const insertTimeRecordSchema = createInsertSchema(timeRecords).omit({
  id: true,
  createdAt: true,
});

export const insertSettingsSchema = createInsertSchema(settings).omit({
  id: true,
});

export const insertSubscriptionSchema = createInsertSchema(subscriptions).omit({
  id: true,
  createdAt: true,
});

// Types
export type Manager = typeof managers.$inferSelect;
export type InsertManager = z.infer<typeof insertManagerSchema>;
export type Employee = typeof employees.$inferSelect;
export type InsertEmployee = z.infer<typeof insertEmployeeSchema>;
export type TimeRecord = typeof timeRecords.$inferSelect;
export type InsertTimeRecord = z.infer<typeof insertTimeRecordSchema>;
export type Settings = typeof settings.$inferSelect;
export type InsertSettings = z.infer<typeof insertSettingsSchema>;
export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = z.infer<typeof insertSubscriptionSchema>;

// Login schema
export const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "Senha é obrigatória"),
});

export type LoginRequest = z.infer<typeof loginSchema>;
