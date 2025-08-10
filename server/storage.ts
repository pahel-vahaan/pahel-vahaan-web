import {
  users,
  drivers,
  rides,
  ratings,
  payments,
  sosAlerts,
  messages,
  emergencyContacts,
  driverDocuments,
  rideTracking,
  type User,
  type UpsertUser,
  type Driver,
  type InsertDriver,
  type Ride,
  type InsertRide,
  type Rating,
  type InsertRating,
  type Payment,
  type SosAlert,
  type InsertSosAlert,
  type Message,
  type InsertMessage,
  type EmergencyContact,
  type InsertEmergencyContact,
  type DriverDocument,
  type RideTracking,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, sql, asc } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getUserByEmail(email: string): Promise<User | undefined>;
  
  // Driver operations
  createDriver(driver: InsertDriver): Promise<Driver>;
  getDriver(id: string): Promise<Driver | undefined>;
  getDriverByUserId(userId: string): Promise<Driver | undefined>;
  updateDriverLocation(driverId: string, latitude: number, longitude: number): Promise<void>;
  updateDriverOnlineStatus(driverId: string, isOnline: boolean): Promise<void>;
  getNearbyDrivers(latitude: number, longitude: number, radius: number, vehicleType?: string): Promise<Driver[]>;
  
  // Ride operations
  createRide(ride: InsertRide): Promise<Ride>;
  getRide(id: string): Promise<Ride | undefined>;
  updateRideStatus(rideId: string, status: string): Promise<void>;
  assignDriverToRide(rideId: string, driverId: string): Promise<void>;
  getUserRides(userId: string): Promise<Ride[]>;
  getDriverRides(driverId: string): Promise<Ride[]>;
  
  // Rating operations
  createRating(rating: InsertRating): Promise<Rating>;
  getRideRatings(rideId: string): Promise<Rating[]>;
  getUserRating(userId: string): Promise<{ rating: number; count: number }>;
  
  // Payment operations
  createPayment(payment: Partial<Payment>): Promise<Payment>;
  updatePaymentStatus(rideId: string, status: string, razorpayOrderId?: string, razorpayPaymentId?: string): Promise<Payment>;
  
  // Emergency operations
  createSosAlert(alert: InsertSosAlert): Promise<SosAlert>;
  getActiveSosAlerts(): Promise<SosAlert[]>;
  resolveSosAlert(alertId: string): Promise<void>;
  
  // Message operations
  createMessage(message: InsertMessage): Promise<Message>;
  getRideMessages(rideId: string): Promise<Message[]>;
  markMessageAsRead(messageId: string): Promise<void>;
  
  // Emergency contact operations
  createEmergencyContact(contact: InsertEmergencyContact): Promise<EmergencyContact>;
  getUserEmergencyContacts(userId: string): Promise<EmergencyContact[]>;
  
  // Document operations
  createDriverDocument(document: Partial<DriverDocument>): Promise<DriverDocument>;
  getDriverDocuments(driverId: string): Promise<DriverDocument[]>;
  updateDocumentStatus(documentId: string, status: string, rejectionReason?: string): Promise<void>;
  
  // Tracking operations
  createRideTracking(tracking: Partial<RideTracking>): Promise<RideTracking>;
  getRideTracking(rideId: string): Promise<RideTracking[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  // Driver operations
  async createDriver(driver: InsertDriver): Promise<Driver> {
    const [newDriver] = await db.insert(drivers).values(driver).returning();
    return newDriver;
  }

  async getDriver(id: string): Promise<Driver | undefined> {
    const [driver] = await db.select().from(drivers).where(eq(drivers.id, id));
    return driver;
  }

  async getDriverByUserId(userId: string): Promise<Driver | undefined> {
    const [driver] = await db.select().from(drivers).where(eq(drivers.userId, userId));
    return driver;
  }

  async updateDriverLocation(driverId: string, latitude: number, longitude: number): Promise<void> {
    await db
      .update(drivers)
      .set({ 
        currentLatitude: latitude.toString(),
        currentLongitude: longitude.toString(),
        updatedAt: new Date()
      })
      .where(eq(drivers.id, driverId));
  }

  async updateDriverOnlineStatus(driverId: string, isOnline: boolean): Promise<void> {
    await db
      .update(drivers)
      .set({ 
        isOnline,
        updatedAt: new Date()
      })
      .where(eq(drivers.id, driverId));
  }

  async getNearbyDrivers(latitude: number, longitude: number, radius: number, vehicleType?: string): Promise<Driver[]> {
    // For now, return all online drivers. In production, use PostGIS for proper geospatial queries
    const conditions = [
      eq(drivers.isOnline, true),
      eq(drivers.isVerified, true)
    ];

    if (vehicleType) {
      conditions.push(eq(drivers.vehicleType, vehicleType as any));
    }

    return await db
      .select()
      .from(drivers)
      .where(and(...conditions));
  }

  // Ride operations
  async createRide(ride: InsertRide): Promise<Ride> {
    const [newRide] = await db.insert(rides).values(ride).returning();
    return newRide;
  }

  async getRide(id: string): Promise<Ride | undefined> {
    const [ride] = await db.select().from(rides).where(eq(rides.id, id));
    return ride;
  }

  async updateRideStatus(rideId: string, status: string): Promise<void> {
    await db
      .update(rides)
      .set({ 
        status: status as any,
        updatedAt: new Date()
      })
      .where(eq(rides.id, rideId));
  }

  async assignDriverToRide(rideId: string, driverId: string): Promise<void> {
    await db
      .update(rides)
      .set({ 
        driverId,
        status: 'accepted',
        updatedAt: new Date()
      })
      .where(eq(rides.id, rideId));
  }

  async getUserRides(userId: string): Promise<Ride[]> {
    return await db
      .select()
      .from(rides)
      .where(eq(rides.passengerId, userId))
      .orderBy(desc(rides.createdAt));
  }

  async getDriverRides(driverId: string): Promise<Ride[]> {
    return await db
      .select()
      .from(rides)
      .where(eq(rides.driverId, driverId))
      .orderBy(desc(rides.createdAt));
  }

  // Rating operations
  async createRating(rating: InsertRating): Promise<Rating> {
    const [newRating] = await db.insert(ratings).values(rating).returning();
    return newRating;
  }

  async getRideRatings(rideId: string): Promise<Rating[]> {
    return await db
      .select()
      .from(ratings)
      .where(eq(ratings.rideId, rideId));
  }

  async getUserRating(userId: string): Promise<{ rating: number; count: number }> {
    const [result] = await db
      .select({
        avgRating: sql<number>`avg(${ratings.rating})`,
        count: sql<number>`count(${ratings.id})`
      })
      .from(ratings)
      .where(eq(ratings.ratedId, userId));

    return {
      rating: Number(result?.avgRating || 0),
      count: Number(result?.count || 0)
    };
  }

  // Payment operations
  async createPayment(payment: Partial<Payment>): Promise<Payment> {
    const [newPayment] = await db.insert(payments).values(payment as any).returning();
    return newPayment;
  }

  async updatePaymentStatus(rideId: string, status: string, razorpayOrderId?: string, razorpayPaymentId?: string): Promise<Payment> {
    const updateData: any = { 
      status: status as any,
      updatedAt: new Date()
    };
    
    if (razorpayOrderId) {
      updateData.razorpayOrderId = razorpayOrderId;
    }
    
    if (razorpayPaymentId) {
      updateData.razorpayPaymentId = razorpayPaymentId;
    }

    const [updatedPayment] = await db
      .update(payments)
      .set(updateData)
      .where(eq(payments.rideId, rideId))
      .returning();
      
    return updatedPayment;
  }

  // Emergency operations
  async createSosAlert(alert: InsertSosAlert): Promise<SosAlert> {
    const [newAlert] = await db.insert(sosAlerts).values(alert).returning();
    return newAlert;
  }

  async getActiveSosAlerts(): Promise<SosAlert[]> {
    return await db
      .select()
      .from(sosAlerts)
      .where(eq(sosAlerts.isResolved, false))
      .orderBy(desc(sosAlerts.createdAt));
  }

  async resolveSosAlert(alertId: string): Promise<void> {
    await db
      .update(sosAlerts)
      .set({ 
        isResolved: true,
        resolvedAt: new Date()
      })
      .where(eq(sosAlerts.id, alertId));
  }

  // Message operations
  async createMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await db.insert(messages).values(message).returning();
    return newMessage;
  }

  async getRideMessages(rideId: string): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(eq(messages.rideId, rideId))
      .orderBy(asc(messages.createdAt));
  }

  async markMessageAsRead(messageId: string): Promise<void> {
    await db
      .update(messages)
      .set({ isRead: true })
      .where(eq(messages.id, messageId));
  }

  // Emergency contact operations
  async createEmergencyContact(contact: InsertEmergencyContact): Promise<EmergencyContact> {
    const [newContact] = await db.insert(emergencyContacts).values(contact).returning();
    return newContact;
  }

  async getUserEmergencyContacts(userId: string): Promise<EmergencyContact[]> {
    return await db
      .select()
      .from(emergencyContacts)
      .where(eq(emergencyContacts.userId, userId))
      .orderBy(desc(emergencyContacts.isPrimary), asc(emergencyContacts.name));
  }

  // Document operations
  async createDriverDocument(document: Partial<DriverDocument>): Promise<DriverDocument> {
    const [newDocument] = await db.insert(driverDocuments).values(document as any).returning();
    return newDocument;
  }

  async getDriverDocuments(driverId: string): Promise<DriverDocument[]> {
    return await db
      .select()
      .from(driverDocuments)
      .where(eq(driverDocuments.driverId, driverId));
  }

  async updateDocumentStatus(documentId: string, status: string, rejectionReason?: string): Promise<void> {
    const updateData: any = { 
      status: status as any
    };
    
    if (status === 'approved') {
      updateData.verifiedAt = new Date();
    }
    
    if (rejectionReason) {
      updateData.rejectionReason = rejectionReason;
    }

    await db
      .update(driverDocuments)
      .set(updateData)
      .where(eq(driverDocuments.id, documentId));
  }

  // Tracking operations
  async createRideTracking(tracking: Partial<RideTracking>): Promise<RideTracking> {
    const [newTracking] = await db.insert(rideTracking).values(tracking as any).returning();
    return newTracking;
  }

  async getRideTracking(rideId: string): Promise<RideTracking[]> {
    return await db
      .select()
      .from(rideTracking)
      .where(eq(rideTracking.rideId, rideId))
      .orderBy(desc(rideTracking.timestamp));
  }
}

export const storage = new DatabaseStorage();
