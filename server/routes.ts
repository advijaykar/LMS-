import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertBookSchema, insertLoanSchema, insertReservationSchema, insertCategorySchema, insertRoomBookingSchema } from "@shared/schema";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// Middleware to verify JWT token
const authenticateToken = async (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.sendStatus(401);
  }

  try {
    const user = jwt.verify(token, JWT_SECRET) as any;
    req.user = user;
    next();
  } catch {
    return res.sendStatus(403);
  }
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });

      const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
      
      res.json({ user: { ...user, password: undefined }, token });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
      
      res.json({ user: { ...user, password: undefined }, token });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Books routes
  app.get("/api/books", async (req, res) => {
    try {
      const { campus, search, categoryId, limit, offset } = req.query;
      const books = await storage.getBooks(
        campus as string,
        search as string,
        categoryId as string,
        limit ? parseInt(limit as string) : undefined,
        offset ? parseInt(offset as string) : undefined
      );
      res.json(books);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/books/search", async (req, res) => {
    try {
      const { query, campus } = req.query;
      if (!query) {
        return res.status(400).json({ message: "Search query is required" });
      }
      
      const books = await storage.searchBooks(query as string, campus as string);
      res.json(books);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/books/:id", async (req, res) => {
    try {
      const book = await storage.getBook(req.params.id);
      if (!book) {
        return res.status(404).json({ message: "Book not found" });
      }
      res.json(book);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/books", authenticateToken, async (req, res) => {
    try {
      // Only library staff and admin can add books
      if (req.user.role !== "library_staff" && req.user.role !== "admin") {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const bookData = insertBookSchema.parse(req.body);
      const book = await storage.createBook(bookData);
      res.json(book);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Categories routes
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/categories", authenticateToken, async (req, res) => {
    try {
      if (req.user.role !== "library_staff" && req.user.role !== "admin") {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const categoryData = insertCategorySchema.parse(req.body);
      const category = await storage.createCategory(categoryData);
      res.json(category);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Loans routes
  app.get("/api/loans/my", authenticateToken, async (req, res) => {
    try {
      const loans = await storage.getUserLoans(req.user.userId);
      res.json(loans);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/loans", authenticateToken, async (req, res) => {
    try {
      const loanData = insertLoanSchema.parse({
        ...req.body,
        userId: req.user.userId,
      });

      // Set due date to 2 weeks from now
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 14);
      loanData.dueDate = dueDate;

      const loan = await storage.createLoan(loanData);
      res.json(loan);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/loans/:id", authenticateToken, async (req, res) => {
    try {
      const loan = await storage.updateLoan(req.params.id, req.body);
      if (!loan) {
        return res.status(404).json({ message: "Loan not found" });
      }
      res.json(loan);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Reservations routes
  app.get("/api/reservations/my", authenticateToken, async (req, res) => {
    try {
      const reservations = await storage.getUserReservations(req.user.userId);
      res.json(reservations);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/reservations", authenticateToken, async (req, res) => {
    try {
      const reservationData = insertReservationSchema.parse({
        ...req.body,
        userId: req.user.userId,
      });

      // Set expiry date to 3 days from now
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() + 3);
      reservationData.expiryDate = expiryDate;

      const reservation = await storage.createReservation(reservationData);
      res.json(reservation);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Study rooms routes
  app.get("/api/study-rooms", async (req, res) => {
    try {
      const { campus } = req.query;
      const rooms = await storage.getStudyRooms(campus as string);
      res.json(rooms);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/room-bookings/my", authenticateToken, async (req, res) => {
    try {
      const bookings = await storage.getUserRoomBookings(req.user.userId);
      res.json(bookings);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/room-bookings", authenticateToken, async (req, res) => {
    try {
      const bookingData = insertRoomBookingSchema.parse({
        ...req.body,
        userId: req.user.userId,
      });

      const booking = await storage.createRoomBooking(bookingData);
      res.json(booking);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Statistics route
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getLibraryStats();
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // User profile routes
  app.get("/api/user/profile", authenticateToken, async (req, res) => {
    try {
      const user = await storage.getUser(req.user.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json({ ...user, password: undefined });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
