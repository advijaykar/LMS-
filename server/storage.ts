import { 
  users, books, loans, reservations, categories, studyRooms, roomBookings,
  type User, type InsertUser, type Book, type InsertBook, type Loan, type InsertLoan,
  type Reservation, type InsertReservation, type Category, type InsertCategory,
  type StudyRoom, type InsertStudyRoom, type RoomBooking, type InsertRoomBooking
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, asc, like, or, sql, gte, lte } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined>;

  // Book operations
  getBooks(campus?: string, search?: string, categoryId?: string, limit?: number, offset?: number): Promise<Book[]>;
  getBook(id: string): Promise<Book | undefined>;
  createBook(book: InsertBook): Promise<Book>;
  updateBook(id: string, updates: Partial<InsertBook>): Promise<Book | undefined>;
  searchBooks(query: string, campus?: string): Promise<Book[]>;

  // Category operations
  getCategories(): Promise<Category[]>;
  createCategory(category: InsertCategory): Promise<Category>;

  // Loan operations
  getUserLoans(userId: string): Promise<(Loan & { book: Book })[]>;
  createLoan(loan: InsertLoan): Promise<Loan>;
  updateLoan(id: string, updates: Partial<InsertLoan>): Promise<Loan | undefined>;
  getOverdueLoans(): Promise<(Loan & { user: User; book: Book })[]>;

  // Reservation operations
  getUserReservations(userId: string): Promise<(Reservation & { book: Book })[]>;
  createReservation(reservation: InsertReservation): Promise<Reservation>;
  updateReservation(id: string, updates: Partial<InsertReservation>): Promise<Reservation | undefined>;

  // Study room operations
  getStudyRooms(campus?: string): Promise<StudyRoom[]>;
  createRoomBooking(booking: InsertRoomBooking): Promise<RoomBooking>;
  getUserRoomBookings(userId: string): Promise<(RoomBooking & { room: StudyRoom })[]>;

  // Statistics
  getLibraryStats(): Promise<{
    totalBooks: number;
    totalUsers: number;
    activeLoans: number;
    overdueLoans: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    const [user] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return user || undefined;
  }

  async getBooks(campus?: string, search?: string, categoryId?: string, limit = 20, offset = 0): Promise<Book[]> {
    let query = db.select().from(books);
    
    const conditions = [];
    if (campus) conditions.push(eq(books.campus, campus as any));
    if (search) {
      conditions.push(
        or(
          like(books.title, `%${search}%`),
          like(books.author, `%${search}%`),
          like(books.description, `%${search}%`)
        )
      );
    }
    if (categoryId) conditions.push(eq(books.categoryId, categoryId));

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    return await query.orderBy(desc(books.createdAt)).limit(limit).offset(offset);
  }

  async getBook(id: string): Promise<Book | undefined> {
    const [book] = await db.select().from(books).where(eq(books.id, id));
    return book || undefined;
  }

  async createBook(insertBook: InsertBook): Promise<Book> {
    const [book] = await db.insert(books).values(insertBook).returning();
    return book;
  }

  async updateBook(id: string, updates: Partial<InsertBook>): Promise<Book | undefined> {
    const [book] = await db.update(books).set(updates).where(eq(books.id, id)).returning();
    return book || undefined;
  }

  async searchBooks(query: string, campus?: string): Promise<Book[]> {
    const conditions = [
      or(
        like(books.title, `%${query}%`),
        like(books.author, `%${query}%`),
        like(books.description, `%${query}%`)
      )
    ];

    if (campus) {
      conditions.push(eq(books.campus, campus as any));
    }

    return await db.select().from(books).where(and(...conditions)).orderBy(desc(books.createdAt));
  }

  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories).orderBy(asc(categories.name));
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const [category] = await db.insert(categories).values(insertCategory).returning();
    return category;
  }

  async getUserLoans(userId: string): Promise<(Loan & { book: Book })[]> {
    return await db
      .select()
      .from(loans)
      .leftJoin(books, eq(loans.bookId, books.id))
      .where(eq(loans.userId, userId))
      .orderBy(desc(loans.loanDate))
      .then(results => 
        results.map(result => ({
          ...result.loans,
          book: result.books!
        }))
      );
  }

  async createLoan(insertLoan: InsertLoan): Promise<Loan> {
    const [loan] = await db.insert(loans).values(insertLoan).returning();
    
    // Update book availability
    await db
      .update(books)
      .set({ availableCopies: sql`${books.availableCopies} - 1` })
      .where(eq(books.id, insertLoan.bookId));
    
    return loan;
  }

  async updateLoan(id: string, updates: Partial<InsertLoan>): Promise<Loan | undefined> {
    const [loan] = await db.update(loans).set(updates).where(eq(loans.id, id)).returning();
    
    // If returning book, update availability
    if (updates.status === "returned" && loan) {
      await db
        .update(books)
        .set({ availableCopies: sql`${books.availableCopies} + 1` })
        .where(eq(books.id, loan.bookId));
    }
    
    return loan || undefined;
  }

  async getOverdueLoans(): Promise<(Loan & { user: User; book: Book })[]> {
    return await db
      .select()
      .from(loans)
      .leftJoin(users, eq(loans.userId, users.id))
      .leftJoin(books, eq(loans.bookId, books.id))
      .where(and(
        eq(loans.status, "active"),
        sql`${loans.dueDate} < now()`
      ))
      .orderBy(asc(loans.dueDate))
      .then(results => 
        results.map(result => ({
          ...result.loans,
          user: result.users!,
          book: result.books!
        }))
      );
  }

  async getUserReservations(userId: string): Promise<(Reservation & { book: Book })[]> {
    return await db
      .select()
      .from(reservations)
      .leftJoin(books, eq(reservations.bookId, books.id))
      .where(eq(reservations.userId, userId))
      .orderBy(desc(reservations.reservationDate))
      .then(results => 
        results.map(result => ({
          ...result.reservations,
          book: result.books!
        }))
      );
  }

  async createReservation(insertReservation: InsertReservation): Promise<Reservation> {
    const [reservation] = await db.insert(reservations).values(insertReservation).returning();
    return reservation;
  }

  async updateReservation(id: string, updates: Partial<InsertReservation>): Promise<Reservation | undefined> {
    const [reservation] = await db.update(reservations).set(updates).where(eq(reservations.id, id)).returning();
    return reservation || undefined;
  }

  async getStudyRooms(campus?: string): Promise<StudyRoom[]> {
    let query = db.select().from(studyRooms).where(eq(studyRooms.isActive, true));
    
    if (campus) {
      query = query.where(and(eq(studyRooms.isActive, true), eq(studyRooms.campus, campus as any)));
    }

    return await query.orderBy(asc(studyRooms.name));
  }

  async createRoomBooking(insertBooking: InsertRoomBooking): Promise<RoomBooking> {
    const [booking] = await db.insert(roomBookings).values(insertBooking).returning();
    return booking;
  }

  async getUserRoomBookings(userId: string): Promise<(RoomBooking & { room: StudyRoom })[]> {
    return await db
      .select()
      .from(roomBookings)
      .leftJoin(studyRooms, eq(roomBookings.roomId, studyRooms.id))
      .where(eq(roomBookings.userId, userId))
      .orderBy(desc(roomBookings.startTime))
      .then(results => 
        results.map(result => ({
          ...result.room_bookings,
          room: result.study_rooms!
        }))
      );
  }

  async getLibraryStats(): Promise<{
    totalBooks: number;
    totalUsers: number;
    activeLoans: number;
    overdueLoans: number;
  }> {
    const [bookCount] = await db.select({ count: sql<number>`count(*)` }).from(books);
    const [userCount] = await db.select({ count: sql<number>`count(*)` }).from(users).where(eq(users.isActive, true));
    const [activeLoanCount] = await db.select({ count: sql<number>`count(*)` }).from(loans).where(eq(loans.status, "active"));
    const [overdueLoanCount] = await db.select({ count: sql<number>`count(*)` }).from(loans)
      .where(and(eq(loans.status, "active"), sql`${loans.dueDate} < now()`));

    return {
      totalBooks: bookCount.count,
      totalUsers: userCount.count,
      activeLoans: activeLoanCount.count,
      overdueLoans: overdueLoanCount.count,
    };
  }
}

export const storage = new DatabaseStorage();
