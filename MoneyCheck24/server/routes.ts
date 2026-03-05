import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import multer from "multer";
import path from "path";
import fs from "fs";
import cookieParser from "cookie-parser";
import { hash, compare } from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "super-secret-jwt-key";
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "super-secret-refresh-key";

// Multer setup for file uploads
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
const upload = multer({ dest: uploadDir });

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.use(cookieParser());

  // Auth middleware
  app.use(async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      try {
        const decoded = jwt.verify(token, JWT_SECRET) as { userId: number };
        const user = await storage.getUser(decoded.userId);
        if (user) {
          (req as any).user = user;
        }
      } catch (e) {
        // invalid token
      }
    } else if (req.cookies?.token) {
      try {
        const decoded = jwt.verify(req.cookies.token, JWT_SECRET) as { userId: number };
        const user = await storage.getUser(decoded.userId);
        if (user) {
          (req as any).user = user;
        }
      } catch (e) {
        // invalid token
      }
    }
    next();
  });

  app.post(api.auth.register.path, async (req, res) => {
    try {
      const input = api.auth.register.input.parse(req.body);
      const existing = await storage.getUserByEmail(input.email);
      if (existing) {
        return res.status(400).json({ message: "Email already in use" });
      }
      
      const passwordHash = await hash(input.password, 10);
      const user = await storage.createUser({
        email: input.email,
        passwordHash,
        name: input.name,
        role: "user"
      });
      
      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });
      res.cookie("token", token, { httpOnly: true });
      res.status(201).json(user);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.auth.login.path, async (req, res) => {
    try {
      const input = api.auth.login.input.parse(req.body);
      const user = await storage.getUserByEmail(input.email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      const isValid = await compare(input.password, user.passwordHash);
      if (!isValid) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });
      res.cookie("token", token, { httpOnly: true });
      res.json(user);
    } catch (err) {
      res.status(400).json({ message: "Invalid request" });
    }
  });

  app.post(api.auth.logout.path, (req, res) => {
    res.clearCookie("token");
    res.json({ success: true });
  });

  app.get(api.auth.me.path, (req, res) => {
    const user = (req as any).user;
    if (!user) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    res.json(user);
  });

  app.post(api.check.submit.path, async (req, res) => {
    try {
      const input = api.check.submit.input.parse(req.body);
      const user = (req as any).user;
      
      const submission = await storage.createCheckSubmission({
        userId: user ? user.id : null,
        email: input.email || null,
        answers: input.answers
      });
      
      res.status(201).json(submission);
    } catch (err) {
      res.status(400).json({ message: "Invalid request" });
    }
  });

  app.get(api.cases.me.path, async (req, res) => {
    const user = (req as any).user;
    if (!user) return res.status(401).json({ message: "Not authenticated" });
    
    const cases = await storage.getCasesByUser(user.id);
    res.json(cases);
  });

  app.post(api.cases.createFromCheck.path, async (req, res) => {
    try {
      const user = (req as any).user;
      if (!user) return res.status(401).json({ message: "Not authenticated" });
      
      const input = api.cases.createFromCheck.input.parse(req.body);
      
      const newCase = await storage.createCase({
        userId: user.id,
        status: "new",
        expectedAmountRange: "Prüfung ausständig",
        notes: ""
      });
      
      res.status(201).json(newCase);
    } catch (err) {
      res.status(400).json({ message: "Invalid request" });
    }
  });

  app.get(api.cases.getTasks.path, async (req, res) => {
    const user = (req as any).user;
    if (!user) return res.status(401).json({ message: "Not authenticated" });
    
    const tasks = await storage.getTasksByCase(Number(req.params.id));
    res.json(tasks);
  });

  app.get(api.cases.getDocuments.path, async (req, res) => {
    const user = (req as any).user;
    if (!user) return res.status(401).json({ message: "Not authenticated" });
    
    const docs = await storage.getDocumentsByCase(Number(req.params.id));
    res.json(docs);
  });

  app.get(api.messages.list.path, async (req, res) => {
    const user = (req as any).user;
    if (!user) return res.status(401).json({ message: "Not authenticated" });
    
    const msgs = await storage.getMessagesByCase(Number(req.params.caseId));
    res.json(msgs);
  });

  app.post(api.messages.send.path, async (req, res) => {
    try {
      const user = (req as any).user;
      if (!user) return res.status(401).json({ message: "Not authenticated" });
      
      const input = api.messages.send.input.parse(req.body);
      
      const msg = await storage.createMessage({
        caseId: Number(req.params.caseId),
        senderRole: user.role,
        text: input.text
      });
      
      res.status(201).json(msg);
    } catch (err) {
      res.status(400).json({ message: "Invalid request" });
    }
  });

  app.post(api.documents.upload.path, upload.single("file"), async (req, res) => {
    try {
      const user = (req as any).user;
      if (!user) return res.status(401).json({ message: "Not authenticated" });
      
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      
      const caseId = req.body.caseId ? Number(req.body.caseId) : null;
      if (!caseId) {
        return res.status(400).json({ message: "caseId is required" });
      }
      
      const doc = await storage.createDocument({
        caseId,
        filename: req.file.filename,
        originalName: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size
      });
      
      res.status(201).json(doc);
    } catch (err) {
      res.status(400).json({ message: "Upload failed" });
    }
  });

  app.get(api.documents.download.path, async (req, res) => {
    const user = (req as any).user;
    if (!user) return res.status(401).json({ message: "Not authenticated" });
    
    const doc = await storage.getDocument(Number(req.params.id));
    if (!doc) return res.status(404).json({ message: "Not found" });
    
    res.download(path.join(uploadDir, doc.filename), doc.originalName);
  });

  app.delete(api.documents.delete.path, async (req, res) => {
    const user = (req as any).user;
    if (!user) return res.status(401).json({ message: "Not authenticated" });
    
    await storage.deleteDocument(Number(req.params.id));
    res.status(204).end();
  });

  // Admin routes
  app.get(api.admin.leads.path, async (req, res) => {
    const user = (req as any).user;
    if (!user || user.role !== "admin") return res.status(401).json({ message: "Not authorized" });
    
    const cases = await storage.getAllCases();
    res.json(cases);
  });

  app.get(api.admin.leadDetail.path, async (req, res) => {
    const user = (req as any).user;
    if (!user || user.role !== "admin") return res.status(401).json({ message: "Not authorized" });
    
    const c = await storage.getCase(Number(req.params.id));
    if (!c) return res.status(404).json({ message: "Not found" });
    
    const u = await storage.getUser(c.userId);
    res.json({ ...c, user: u });
  });

  app.patch(api.admin.updateCaseStatus.path, async (req, res) => {
    try {
      const user = (req as any).user;
      if (!user || user.role !== "admin") return res.status(401).json({ message: "Not authorized" });
      
      const input = api.admin.updateCaseStatus.input.parse(req.body);
      const updated = await storage.updateCaseStatus(Number(req.params.id), input.status);
      res.json(updated);
    } catch (err) {
      res.status(400).json({ message: "Invalid request" });
    }
  });

  app.patch(api.admin.updateCaseNotes.path, async (req, res) => {
    try {
      const user = (req as any).user;
      if (!user || user.role !== "admin") return res.status(401).json({ message: "Not authorized" });
      
      const input = api.admin.updateCaseNotes.input.parse(req.body);
      const updated = await storage.updateCaseNotes(Number(req.params.id), input.notes);
      res.json(updated);
    } catch (err) {
      res.status(400).json({ message: "Invalid request" });
    }
  });

  app.post(api.admin.createTask.path, async (req, res) => {
    try {
      const user = (req as any).user;
      if (!user || user.role !== "admin") return res.status(401).json({ message: "Not authorized" });
      
      const input = api.admin.createTask.input.parse(req.body);
      const task = await storage.createTask({
        caseId: Number(req.params.id),
        title: input.title,
        done: false
      });
      res.status(201).json(task);
    } catch (err) {
      res.status(400).json({ message: "Invalid request" });
    }
  });

  app.patch(api.admin.updateTask.path, async (req, res) => {
    try {
      const user = (req as any).user;
      if (!user || user.role !== "admin") return res.status(401).json({ message: "Not authorized" });
      
      const input = api.admin.updateTask.input.parse(req.body);
      const updated = await storage.updateTask(Number(req.params.id), input.done);
      res.json(updated);
    } catch (err) {
      res.status(400).json({ message: "Invalid request" });
    }
  });

  // Seed Admin user
  seedAdminUser();

  return httpServer;
}

async function seedAdminUser() {
  const adminEmail = process.env.ADMIN_EMAIL || "admin@example.com";
  const adminPass = process.env.ADMIN_PASSWORD || "admin123";
  
  const existing = await storage.getUserByEmail(adminEmail);
  if (!existing) {
    const passwordHash = await hash(adminPass, 10);
    await storage.createUser({
      email: adminEmail,
      passwordHash,
      name: "Admin User",
      role: "admin",
      language: "de"
    });
    console.log("Seeded default admin user");
  }
}
