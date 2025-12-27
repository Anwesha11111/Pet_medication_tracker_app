import { pgTable, text, serial, integer, boolean, timestamp, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export * from "./models/auth";
import { users } from "./models/auth";

export const pets = pgTable("pets", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  species: text("species").notNull(), // Dog, Cat, etc.
  breed: text("breed"),
  age: integer("age"),
  weight: text("weight"), // stored as string to allow units like "5 kg"
  imageUrl: text("image_url"),
});

export const medications = pgTable("medications", {
  id: serial("id").primaryKey(),
  petId: integer("pet_id").notNull().references(() => pets.id),
  name: text("name").notNull(),
  dosage: text("dosage").notNull(), // e.g., "1 pill", "5ml"
  frequency: text("frequency").notNull(), // e.g., "Daily", "Twice Daily", "Weekly"
  instructions: text("instructions"),
  nextDue: timestamp("next_due"),
});

export const trackingLogs = pgTable("tracking_logs", {
  id: serial("id").primaryKey(),
  medicationId: integer("medication_id").notNull().references(() => medications.id),
  status: text("status").notNull(), // "taken", "skipped", "missed"
  takenAt: timestamp("taken_at").defaultNow(),
  date: date("date").notNull(), // The scheduled date this log corresponds to
});

// Relations
export const petsRelations = relations(pets, ({ one, many }) => ({
  user: one(users, { fields: [pets.userId], references: [users.id] }),
  medications: many(medications),
}));

export const medicationsRelations = relations(medications, ({ one, many }) => ({
  pet: one(pets, { fields: [medications.petId], references: [pets.id] }),
  logs: many(trackingLogs),
}));

export const trackingLogsRelations = relations(trackingLogs, ({ one }) => ({
  medication: one(medications, { fields: [trackingLogs.medicationId], references: [medications.id] }),
}));

// Schemas
export const insertPetSchema = createInsertSchema(pets).omit({ id: true, userId: true });
export const insertMedicationSchema = createInsertSchema(medications).omit({ id: true });
export const insertTrackingLogSchema = createInsertSchema(trackingLogs).omit({ id: true, takenAt: true });

// Types
export type Pet = typeof pets.$inferSelect;
export type InsertPet = z.infer<typeof insertPetSchema>;

export type Medication = typeof medications.$inferSelect;
export type InsertMedication = z.infer<typeof insertMedicationSchema>;

export type TrackingLog = typeof trackingLogs.$inferSelect;
export type InsertTrackingLog = z.infer<typeof insertTrackingLogSchema>;

export type CreatePetRequest = InsertPet;
export type UpdatePetRequest = Partial<InsertPet>;

export type CreateMedicationRequest = InsertMedication;
export type UpdateMedicationRequest = Partial<InsertMedication>;

export type CreateTrackingLogRequest = InsertTrackingLog;
