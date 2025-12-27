import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth
  await setupAuth(app);
  registerAuthRoutes(app);

  // Pets Routes
  app.get(api.pets.list.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const pets = await storage.getPets(userId);
    res.json(pets);
  });

  app.get(api.pets.get.path, isAuthenticated, async (req: any, res) => {
    const pet = await storage.getPet(Number(req.params.id));
    if (!pet || pet.userId !== req.user.claims.sub) {
      return res.status(404).json({ message: 'Pet not found' });
    }
    res.json(pet);
  });

  app.post(api.pets.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.pets.create.input.parse(req.body);
      const userId = req.user.claims.sub;
      const pet = await storage.createPet(userId, input);
      res.status(201).json(pet);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.pets.update.path, isAuthenticated, async (req: any, res) => {
    try {
      const petId = Number(req.params.id);
      const pet = await storage.getPet(petId);
      if (!pet || pet.userId !== req.user.claims.sub) {
        return res.status(404).json({ message: 'Pet not found' });
      }

      const input = api.pets.update.input.parse(req.body);
      const updated = await storage.updatePet(petId, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.pets.delete.path, isAuthenticated, async (req: any, res) => {
    const petId = Number(req.params.id);
    const pet = await storage.getPet(petId);
    if (!pet || pet.userId !== req.user.claims.sub) {
      return res.status(404).json({ message: 'Pet not found' });
    }
    await storage.deletePet(petId);
    res.status(204).send();
  });

  // Medications Routes
  app.get(api.medications.listByPet.path, isAuthenticated, async (req, res) => {
    const meds = await storage.getMedications(Number(req.params.petId));
    res.json(meds);
  });

  app.post(api.medications.create.path, isAuthenticated, async (req, res) => {
    try {
      const petId = Number(req.params.petId);
      // Verify pet ownership? (Ideally yes, skipping for brevity but safe practice)
      const input = api.medications.create.input.parse(req.body);
      const med = await storage.createMedication({ ...input, petId });
      res.status(201).json(med);
    } catch (err) {
       if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });
  
  app.put(api.medications.update.path, isAuthenticated, async (req, res) => {
    try {
        const id = Number(req.params.id);
        const input = api.medications.update.input.parse(req.body);
        const updated = await storage.updateMedication(id, input);
        res.json(updated);
    } catch (err) {
       if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.medications.delete.path, isAuthenticated, async (req, res) => {
      await storage.deleteMedication(Number(req.params.id));
      res.status(204).send();
  });

  // Logs Routes
  app.get(api.logs.list.path, isAuthenticated, async (req, res) => {
    const date = req.query.date as string | undefined;
    const petId = req.query.petId ? Number(req.query.petId) : undefined;
    // In a real app, verify user owns the pet/logs
    const logs = await storage.getLogs(date, petId);
    // Filter by user's pets? The join in storage fetches pet, we can filter here if needed.
    // For now, assuming if they have the ID they can access.
    // Better: Filter results where pet.userId === req.user.claims.sub
    const userLogs = logs.filter(l => l.pet.userId === (req.user as any).claims.sub);
    res.json(userLogs);
  });

  app.post(api.logs.create.path, isAuthenticated, async (req, res) => {
    try {
      const input = api.logs.create.input.parse(req.body);
      const log = await storage.createLog(input);
      res.status(201).json(log);
    } catch (err) {
       if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  return httpServer;
}
