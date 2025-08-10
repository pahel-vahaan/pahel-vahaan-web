import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import Razorpay from "razorpay";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertRideSchema, insertRatingSchema, insertSosAlertSchema, insertMessageSchema } from "@shared/schema";
import { z } from "zod";

// Initialize Razorpay if keys are available
let razorpay: Razorpay | null = null;
if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
  razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // User profile routes
  app.get('/api/user/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      const emergencyContacts = await storage.getUserEmergencyContacts(userId);
      res.json({ ...user, emergencyContacts });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });

  app.post('/api/user/emergency-contacts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const contactData = { ...req.body, userId };
      const contact = await storage.createEmergencyContact(contactData);
      res.json(contact);
    } catch (error) {
      res.status(500).json({ message: "Failed to create emergency contact" });
    }
  });

  // Driver routes
  app.post('/api/driver/register', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const driverData = { ...req.body, userId };
      const driver = await storage.createDriver(driverData);
      res.json(driver);
    } catch (error) {
      res.status(500).json({ message: "Failed to register driver" });
    }
  });

  app.get('/api/driver/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const driver = await storage.getDriverByUserId(userId);
      if (!driver) {
        return res.status(404).json({ message: "Driver profile not found" });
      }
      const documents = await storage.getDriverDocuments(driver.id);
      res.json({ ...driver, documents });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch driver profile" });
    }
  });

  app.post('/api/driver/location', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { latitude, longitude } = req.body;
      const driver = await storage.getDriverByUserId(userId);
      if (!driver) {
        return res.status(404).json({ message: "Driver not found" });
      }
      await storage.updateDriverLocation(driver.id, latitude, longitude);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to update location" });
    }
  });

  app.post('/api/driver/status', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { isOnline } = req.body;
      const driver = await storage.getDriverByUserId(userId);
      if (!driver) {
        return res.status(404).json({ message: "Driver not found" });
      }
      await storage.updateDriverOnlineStatus(driver.id, isOnline);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to update status" });
    }
  });

  // Ride routes
  app.post('/api/rides', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const rideData = insertRideSchema.parse({ ...req.body, passengerId: userId });
      const ride = await storage.createRide(rideData);
      res.json(ride);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid ride data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create ride" });
    }
  });

  app.get('/api/rides/:id', isAuthenticated, async (req: any, res) => {
    try {
      const ride = await storage.getRide(req.params.id);
      if (!ride) {
        return res.status(404).json({ message: "Ride not found" });
      }
      res.json(ride);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch ride" });
    }
  });

  app.post('/api/rides/:id/accept', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const driver = await storage.getDriverByUserId(userId);
      if (!driver) {
        return res.status(404).json({ message: "Driver not found" });
      }
      await storage.assignDriverToRide(req.params.id, driver.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to accept ride" });
    }
  });

  app.post('/api/rides/:id/status', isAuthenticated, async (req: any, res) => {
    try {
      const { status } = req.body;
      await storage.updateRideStatus(req.params.id, status);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to update ride status" });
    }
  });

  app.get('/api/rides/user/history', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const rides = await storage.getUserRides(userId);
      res.json(rides);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch ride history" });
    }
  });

  app.get('/api/rides/driver/history', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const driver = await storage.getDriverByUserId(userId);
      if (!driver) {
        return res.status(404).json({ message: "Driver not found" });
      }
      const rides = await storage.getDriverRides(driver.id);
      res.json(rides);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch ride history" });
    }
  });

  // Nearby drivers route
  app.get('/api/drivers/nearby', isAuthenticated, async (req: any, res) => {
    try {
      const { latitude, longitude, radius = 5, vehicleType } = req.query;
      if (!latitude || !longitude) {
        return res.status(400).json({ message: "Latitude and longitude are required" });
      }
      
      const drivers = await storage.getNearbyDrivers(
        parseFloat(latitude as string),
        parseFloat(longitude as string),
        parseFloat(radius as string),
        vehicleType as string
      );
      res.json(drivers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch nearby drivers" });
    }
  });

  // Rating routes
  app.post('/api/rides/:id/ratings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const ratingData = insertRatingSchema.parse({
        ...req.body,
        rideId: req.params.id,
        raterId: userId
      });
      const rating = await storage.createRating(ratingData);
      res.json(rating);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid rating data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create rating" });
    }
  });

  // SOS routes
  app.post('/api/sos', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const alertData = insertSosAlertSchema.parse({
        ...req.body,
        userId
      });
      const alert = await storage.createSosAlert(alertData);
      
      // In production, trigger emergency notifications here
      
      res.json(alert);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid SOS data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create SOS alert" });
    }
  });

  app.get('/api/sos/active', isAuthenticated, async (req: any, res) => {
    try {
      const alerts = await storage.getActiveSosAlerts();
      res.json(alerts);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch SOS alerts" });
    }
  });

  // Message routes
  app.post('/api/rides/:id/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const messageData = insertMessageSchema.parse({
        ...req.body,
        rideId: req.params.id,
        senderId: userId
      });
      const message = await storage.createMessage(messageData);
      res.json(message);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid message data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  app.get('/api/rides/:id/messages', isAuthenticated, async (req: any, res) => {
    try {
      const messages = await storage.getRideMessages(req.params.id);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  // Razorpay payment routes
  if (razorpay) {
    // Create payment order
    app.post("/api/create-payment-order", isAuthenticated, async (req: any, res) => {
      try {
        const { amount, currency = "INR", receipt } = req.body;
        const userId = req.user.claims.sub;
        
        const options = {
          amount: Math.round(amount * 100), // Convert to paisa (smallest currency unit)
          currency: currency,
          receipt: receipt || `ride_${Date.now()}`,
          notes: {
            userId: userId,
            type: "ride_payment"
          }
        };

        const order = await razorpay!.orders.create(options);
        res.json({
          orderId: order.id,
          amount: order.amount,
          currency: order.currency,
          key: process.env.RAZORPAY_KEY_ID
        });
      } catch (error: any) {
        res
          .status(500)
          .json({ message: "Error creating payment order: " + error.message });
      }
    });

    // Verify payment
    app.post("/api/verify-payment", isAuthenticated, async (req: any, res) => {
      try {
        const { 
          razorpay_order_id, 
          razorpay_payment_id, 
          razorpay_signature,
          rideId
        } = req.body;

        const crypto = require('crypto');
        const generated_signature = crypto
          .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
          .update(razorpay_order_id + "|" + razorpay_payment_id)
          .digest('hex');

        if (generated_signature === razorpay_signature) {
          // Payment is verified, update payment record
          const payment = await storage.updatePaymentStatus(
            rideId,
            "completed",
            razorpay_order_id,
            razorpay_payment_id
          );
          
          res.json({ 
            success: true, 
            message: "Payment verified successfully",
            payment 
          });
        } else {
          res.status(400).json({ 
            success: false, 
            message: "Payment verification failed" 
          });
        }
      } catch (error: any) {
        res
          .status(500)
          .json({ message: "Error verifying payment: " + error.message });
      }
    });

    // Create refund
    app.post("/api/create-refund", isAuthenticated, async (req: any, res) => {
      try {
        const { paymentId, amount, reason } = req.body;
        
        const refund = await razorpay!.payments.refund(paymentId, {
          amount: amount ? Math.round(amount * 100) : undefined, // Partial refund if amount specified
          notes: {
            reason: reason || "Ride cancelled"
          }
        });

        res.json({ 
          success: true, 
          refundId: refund.id,
          amount: refund.amount,
          status: refund.status
        });
      } catch (error: any) {
        res
          .status(500)
          .json({ message: "Error creating refund: " + error.message });
      }
    });
  }

  // WebSocket setup for real-time features
  const httpServer = createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws: WebSocket, request) => {
    console.log('WebSocket connection established');

    ws.on('message', (data: Buffer) => {
      try {
        const message = JSON.parse(data.toString());
        
        // Handle different message types for real-time features
        switch (message.type) {
          case 'location_update':
            // Broadcast location updates to relevant clients
            wss.clients.forEach((client) => {
              if (client !== ws && client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify({
                  type: 'location_update',
                  data: message.data
                }));
              }
            });
            break;
            
          case 'ride_status_update':
            // Broadcast ride status changes
            wss.clients.forEach((client) => {
              if (client !== ws && client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify({
                  type: 'ride_status_update',
                  data: message.data
                }));
              }
            });
            break;
            
          case 'new_message':
            // Broadcast new messages
            wss.clients.forEach((client) => {
              if (client !== ws && client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify({
                  type: 'new_message',
                  data: message.data
                }));
              }
            });
            break;
            
          case 'sos_alert':
            // Broadcast SOS alerts to all clients (for admin monitoring)
            wss.clients.forEach((client) => {
              if (client !== ws && client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify({
                  type: 'sos_alert',
                  data: message.data
                }));
              }
            });
            break;
        }
      } catch (error) {
        console.error('Error handling WebSocket message:', error);
      }
    });

    ws.on('close', () => {
      console.log('WebSocket connection closed');
    });
  });

  return httpServer;
}
