import { type User, type InsertUser, type Lead, type InsertLead } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Lead storage methods
  createLead(lead: InsertLead): Promise<Lead>;
  getLead(id: string): Promise<Lead | undefined>;
  getLeadByMobile(mobile: string): Promise<Lead | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private leads: Map<string, Lead>;
  private otpStore: Map<string, { otp: string; expires: number }>;

  constructor() {
    this.users = new Map();
    this.leads = new Map();
    this.otpStore = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createLead(insertLead: InsertLead): Promise<Lead> {
    const id = randomUUID();
    const lead: Lead = { 
      id,
      fullName: insertLead.fullName,
      mobile: insertLead.mobile,
      otpVerified: insertLead.otpVerified ?? false,
      salonName: insertLead.salonName,
      googleMapsUrl: insertLead.googleMapsUrl ?? null,
      city: insertLead.city,
      pincode: insertLead.pincode,
      address: insertLead.address ?? null,
      menuCardUrl: insertLead.menuCardUrl,
      galleryUrls: insertLead.galleryUrls,
      source: insertLead.source ?? null,
      consent: insertLead.consent ?? false,
      userAgent: insertLead.userAgent ?? null,
      createdAt: new Date(),
    };
    this.leads.set(id, lead);
    return lead;
  }

  async getLead(id: string): Promise<Lead | undefined> {
    return this.leads.get(id);
  }

  async getLeadByMobile(mobile: string): Promise<Lead | undefined> {
    return Array.from(this.leads.values()).find(
      (lead) => lead.mobile === mobile,
    );
  }

  // OTP methods
  storeOTP(mobile: string, otp: string): void {
    const expires = Date.now() + 10 * 60 * 1000; // 10 minutes
    this.otpStore.set(mobile, { otp, expires });
  }

  verifyOTP(mobile: string, otp: string): boolean {
    const stored = this.otpStore.get(mobile);
    if (!stored) return false;
    if (Date.now() > stored.expires) {
      this.otpStore.delete(mobile);
      return false;
    }
    const isValid = stored.otp === otp;
    if (isValid) {
      this.otpStore.delete(mobile);
    }
    return isValid;
  }
}

export const storage = new MemStorage();
