import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import jwt from "jsonwebtoken";

const SECRET_KEY = "super-secret-key-change-this-in-production";

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {

  // Login Route
  app.post(api.auth.login.path, async (req, res) => {
    try {
      const { username, password } = api.auth.login.input.parse(req.body);

      // Check for hardcoded admin/admin or DB user
      if (username === "admin" && password === "admin") {
         // Ensure admin exists in DB for ID consistency
         let user = await storage.getUserByUsername("admin");
         if (!user) {
           user = await storage.createUser({ username: "admin", password: "hashed_password_placeholder" });
         }

         const token = jwt.sign({ id: user.id, username: user.username }, SECRET_KEY, { expiresIn: '24h' });
         return res.json({ token, user });
      }

      return res.status(401).json({ message: "Invalid username or password" });
    } catch (e) {
      return res.status(400).json({ message: "Validation error" });
    }
  });

  // Middleware to verify JWT
  const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.sendStatus(401);

    jwt.verify(token, SECRET_KEY, (err: any, user: any) => {
      if (err) return res.sendStatus(403);
      (req as any).user = user;
      next();
    });
  };

  // Protected Route
  app.get(api.auth.me.path, authenticateToken, async (req, res) => {
    try {
      const userId = (req as any).user.id;
      const user = await storage.getUser(userId);
      if (!user) return res.sendStatus(404);
      res.json(user);
    } catch (e) {
      res.sendStatus(500);
    }
  });

  app.get(api.transfers.list.path, authenticateToken, async (req, res) => {
    try {
      const transfers = await storage.getTransfers();
      res.json(transfers);
    } catch (e) {
      res.sendStatus(500);
    }
  });

  // Seed data function
  const seedTransfers = async () => {
    const existing = await storage.getTransfers();
    if (existing.length === 0) {
      const generateNumber = () => Math.floor(10000000 + Math.random() * 90000000).toString();
      
      await storage.createTransfer({
        requestNumber: generateNumber(),
        requester: "João Silva",
        handler: "Admin",
        reason: "Troca de setor",
        assetCondition: "bom estado",
        isSigned: true,
        pdfUrl: "https://example.com/transfer1.pdf"
      }, [
        { assetNumber: "PAT-001", description: "Notebook Dell Latitude" },
        { assetNumber: "PAT-002", description: "Monitor LG 24\"" }
      ]);

      await storage.createTransfer({
        requestNumber: generateNumber(),
        requester: "Maria Souza",
        handler: "Admin",
        reason: "Manutenção necessária",
        assetCondition: "avariado",
        isSigned: false,
        pdfUrl: null
      }, [
        { assetNumber: "PAT-003", description: "Cadeira Ergonômica" }
      ]);

      await storage.createTransfer({
        requestNumber: generateNumber(),
        requester: "Carlos Santos",
        handler: "Admin",
        reason: "Novo colaborador",
        assetCondition: "novo",
        isSigned: true,
        pdfUrl: "https://example.com/transfer3.pdf"
      }, [
        { assetNumber: "PAT-004", description: "Mesa de Escritório" },
        { assetNumber: "PAT-005", description: "Telefone IP" }
      ]);
    }
  };

  seedTransfers();

  return httpServer;
}
