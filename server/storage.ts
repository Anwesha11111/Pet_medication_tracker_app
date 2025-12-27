import { db } from "./db";
import {
  pets, medications, trackingLogs,
  type Pet, type InsertPet, type UpdatePetRequest,
  type Medication, type InsertMedication, type UpdateMedicationRequest,
  type TrackingLog, type InsertTrackingLog,
  users
} from "@shared/schema";
import { eq, and, gte, lte, desc } from "drizzle-orm";

export interface IStorage {
  // Pets
  getPets(userId: string): Promise<Pet[]>;
  getPet(id: number): Promise<Pet | undefined>;
  createPet(userId: string, pet: InsertPet): Promise<Pet>;
  updatePet(id: number, updates: UpdatePetRequest): Promise<Pet>;
  deletePet(id: number): Promise<void>;

  // Medications
  getMedications(petId: number): Promise<Medication[]>;
  getMedication(id: number): Promise<Medication | undefined>;
  createMedication(medication: InsertMedication): Promise<Medication>;
  updateMedication(id: number, updates: UpdateMedicationRequest): Promise<Medication>;
  deleteMedication(id: number): Promise<void>;

  // Logs
  getLogs(date?: string, petId?: number): Promise<(TrackingLog & { medication: Medication, pet: Pet })[]>;
  createLog(log: InsertTrackingLog): Promise<TrackingLog>;
}

export class DatabaseStorage implements IStorage {
  async getPets(userId: string): Promise<Pet[]> {
    return await db.select().from(pets).where(eq(pets.userId, userId));
  }

  async getPet(id: number): Promise<Pet | undefined> {
    const [pet] = await db.select().from(pets).where(eq(pets.id, id));
    return pet;
  }

  async createPet(userId: string, pet: InsertPet): Promise<Pet> {
    const [newPet] = await db.insert(pets).values({ ...pet, userId }).returning();
    return newPet;
  }

  async updatePet(id: number, updates: UpdatePetRequest): Promise<Pet> {
    const [updated] = await db.update(pets).set(updates).where(eq(pets.id, id)).returning();
    return updated;
  }

  async deletePet(id: number): Promise<void> {
    // Cascade delete logs and medications manually if needed or rely on DB cascade (if configured, but simple delete here)
    // For now, let's delete medications first
    const meds = await db.select().from(medications).where(eq(medications.petId, id));
    for (const med of meds) {
      await db.delete(trackingLogs).where(eq(trackingLogs.medicationId, med.id));
    }
    await db.delete(medications).where(eq(medications.petId, id));
    await db.delete(pets).where(eq(pets.id, id));
  }

  async getMedications(petId: number): Promise<Medication[]> {
    return await db.select().from(medications).where(eq(medications.petId, petId));
  }

  async getMedication(id: number): Promise<Medication | undefined> {
    const [med] = await db.select().from(medications).where(eq(medications.id, id));
    return med;
  }

  async createMedication(medication: InsertMedication): Promise<Medication> {
    const [newMed] = await db.insert(medications).values(medication).returning();
    return newMed;
  }

  async updateMedication(id: number, updates: UpdateMedicationRequest): Promise<Medication> {
    const [updated] = await db.update(medications).set(updates).where(eq(medications.id, id)).returning();
    return updated;
  }

  async deleteMedication(id: number): Promise<void> {
    await db.delete(trackingLogs).where(eq(trackingLogs.medicationId, id));
    await db.delete(medications).where(eq(medications.id, id));
  }

  async getLogs(date?: string, petId?: number): Promise<(TrackingLog & { medication: Medication, pet: Pet })[]> {
    // This is a bit complex join
    const query = db.select({
      log: trackingLogs,
      medication: medications,
      pet: pets
    })
    .from(trackingLogs)
    .innerJoin(medications, eq(trackingLogs.medicationId, medications.id))
    .innerJoin(pets, eq(medications.petId, pets.id));

    if (date) {
      query.where(eq(trackingLogs.date, date));
    }
    
    if (petId) {
        // Need to add WHERE clause properly, potentially using AND
        // Simplification: Filter in memory or add conditions dynamically
    }

    const results = await query;
    // Client expects flat structure or specific structure? 
    // Routes defined return type: (TrackingLog & { medication: Medication, pet: Pet })[]
    // So we flatten it
    return results.map(r => ({
      ...r.log,
      medication: r.medication,
      pet: r.pet
    }));
  }

  async createLog(log: InsertTrackingLog): Promise<TrackingLog> {
    const [newLog] = await db.insert(trackingLogs).values(log).returning();
    return newLog;
  }
}

export const storage = new DatabaseStorage();
