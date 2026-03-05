import { 
  User, InsertUser,
  CheckSubmission, InsertCheckSubmission,
  Case, InsertCase,
  Document, InsertDocument,
  Message, InsertMessage,
  Task, InsertTask,
  users, checkSubmissions, cases, documents, messages, tasks
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  createCheckSubmission(submission: InsertCheckSubmission): Promise<CheckSubmission>;
  
  createCase(c: InsertCase): Promise<Case>;
  getCase(id: number): Promise<Case | undefined>;
  getCasesByUser(userId: number): Promise<Case[]>;
  getAllCases(): Promise<Case[]>;
  updateCaseStatus(id: number, status: string): Promise<Case>;
  updateCaseNotes(id: number, notes: string): Promise<Case>;

  createDocument(doc: InsertDocument): Promise<Document>;
  getDocument(id: number): Promise<Document | undefined>;
  getDocumentsByCase(caseId: number): Promise<Document[]>;
  deleteDocument(id: number): Promise<void>;

  createMessage(msg: InsertMessage): Promise<Message>;
  getMessagesByCase(caseId: number): Promise<Message[]>;

  createTask(task: InsertTask): Promise<Task>;
  getTasksByCase(caseId: number): Promise<Task[]>;
  updateTask(id: number, done: boolean): Promise<Task>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async createCheckSubmission(submission: InsertCheckSubmission): Promise<CheckSubmission> {
    const [sub] = await db.insert(checkSubmissions).values(submission).returning();
    return sub;
  }

  async createCase(c: InsertCase): Promise<Case> {
    const [newCase] = await db.insert(cases).values(c).returning();
    return newCase;
  }

  async getCase(id: number): Promise<Case | undefined> {
    const [c] = await db.select().from(cases).where(eq(cases.id, id));
    return c;
  }

  async getCasesByUser(userId: number): Promise<Case[]> {
    return await db.select().from(cases).where(eq(cases.userId, userId));
  }

  async getAllCases(): Promise<Case[]> {
    return await db.select().from(cases);
  }

  async updateCaseStatus(id: number, status: string): Promise<Case> {
    const [updated] = await db.update(cases).set({ status }).where(eq(cases.id, id)).returning();
    return updated;
  }

  async updateCaseNotes(id: number, notes: string): Promise<Case> {
    const [updated] = await db.update(cases).set({ notes }).where(eq(cases.id, id)).returning();
    return updated;
  }

  async createDocument(doc: InsertDocument): Promise<Document> {
    const [newDoc] = await db.insert(documents).values(doc).returning();
    return newDoc;
  }

  async getDocument(id: number): Promise<Document | undefined> {
    const [doc] = await db.select().from(documents).where(eq(documents.id, id));
    return doc;
  }

  async getDocumentsByCase(caseId: number): Promise<Document[]> {
    return await db.select().from(documents).where(eq(documents.caseId, caseId));
  }

  async deleteDocument(id: number): Promise<void> {
    await db.delete(documents).where(eq(documents.id, id));
  }

  async createMessage(msg: InsertMessage): Promise<Message> {
    const [newMsg] = await db.insert(messages).values(msg).returning();
    return newMsg;
  }

  async getMessagesByCase(caseId: number): Promise<Message[]> {
    return await db.select().from(messages).where(eq(messages.caseId, caseId));
  }

  async createTask(task: InsertTask): Promise<Task> {
    const [newTask] = await db.insert(tasks).values(task).returning();
    return newTask;
  }

  async getTasksByCase(caseId: number): Promise<Task[]> {
    return await db.select().from(tasks).where(eq(tasks.caseId, caseId));
  }

  async updateTask(id: number, done: boolean): Promise<Task> {
    const [updated] = await db.update(tasks).set({ done }).where(eq(tasks.id, id)).returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
