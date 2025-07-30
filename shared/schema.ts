import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const userRoleEnum = pgEnum("user_role", ["student", "faculty", "library_staff", "admin"]);
export const campusEnum = pgEnum("campus", ["pune", "kharghar", "thane", "navi_mumbai", "nagpur"]);
export const bookStatusEnum = pgEnum("book_status", ["available", "checked_out", "reserved", "maintenance"]);
export const loanStatusEnum = pgEnum("loan_status", ["active", "returned", "overdue"]);
export const reservationStatusEnum = pgEnum("reservation_status", ["active", "fulfilled", "cancelled", "expired"]);

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  role: userRoleEnum("role").notNull().default("student"),
  campus: campusEnum("campus").notNull(),
  studentId: text("student_id"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const categories = pgTable("categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
});

export const books = pgTable("books", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  author: text("author").notNull(),
  isbn: text("isbn"),
  publisher: text("publisher"),
  publicationYear: integer("publication_year"),
  categoryId: varchar("category_id").references(() => categories.id),
  description: text("description"),
  totalCopies: integer("total_copies").notNull().default(1),
  availableCopies: integer("available_copies").notNull().default(1),
  campus: campusEnum("campus").notNull(),
  status: bookStatusEnum("status").notNull().default("available"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const loans = pgTable("loans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  bookId: varchar("book_id").notNull().references(() => books.id),
  loanDate: timestamp("loan_date").notNull().default(sql`now()`),
  dueDate: timestamp("due_date").notNull(),
  returnDate: timestamp("return_date"),
  status: loanStatusEnum("status").notNull().default("active"),
  renewalCount: integer("renewal_count").notNull().default(0),
  fine: integer("fine").notNull().default(0),
});

export const reservations = pgTable("reservations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  bookId: varchar("book_id").notNull().references(() => books.id),
  reservationDate: timestamp("reservation_date").notNull().default(sql`now()`),
  expiryDate: timestamp("expiry_date").notNull(),
  status: reservationStatusEnum("status").notNull().default("active"),
  notified: boolean("notified").notNull().default(false),
});

export const studyRooms = pgTable("study_rooms", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  capacity: integer("capacity").notNull(),
  campus: campusEnum("campus").notNull(),
  hasProjector: boolean("has_projector").notNull().default(false),
  hasWhiteboard: boolean("has_whiteboard").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
});

export const roomBookings = pgTable("room_bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  roomId: varchar("room_id").notNull().references(() => studyRooms.id),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  purpose: text("purpose"),
  status: text("status").notNull().default("confirmed"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  loans: many(loans),
  reservations: many(reservations),
  roomBookings: many(roomBookings),
}));

export const booksRelations = relations(books, ({ one, many }) => ({
  category: one(categories, { fields: [books.categoryId], references: [categories.id] }),
  loans: many(loans),
  reservations: many(reservations),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  books: many(books),
}));

export const loansRelations = relations(loans, ({ one }) => ({
  user: one(users, { fields: [loans.userId], references: [users.id] }),
  book: one(books, { fields: [loans.bookId], references: [books.id] }),
}));

export const reservationsRelations = relations(reservations, ({ one }) => ({
  user: one(users, { fields: [reservations.userId], references: [users.id] }),
  book: one(books, { fields: [reservations.bookId], references: [books.id] }),
}));

export const studyRoomsRelations = relations(studyRooms, ({ many }) => ({
  bookings: many(roomBookings),
}));

export const roomBookingsRelations = relations(roomBookings, ({ one }) => ({
  user: one(users, { fields: [roomBookings.userId], references: [users.id] }),
  room: one(studyRooms, { fields: [roomBookings.roomId], references: [studyRooms.id] }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertBookSchema = createInsertSchema(books).omit({
  id: true,
  createdAt: true,
});

export const insertLoanSchema = createInsertSchema(loans).omit({
  id: true,
  loanDate: true,
});

export const insertReservationSchema = createInsertSchema(reservations).omit({
  id: true,
  reservationDate: true,
});

export const insertCategorySchema = createInsertSchema(categories).omit({
  id: true,
});

export const insertStudyRoomSchema = createInsertSchema(studyRooms).omit({
  id: true,
});

export const insertRoomBookingSchema = createInsertSchema(roomBookings).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Book = typeof books.$inferSelect;
export type InsertBook = z.infer<typeof insertBookSchema>;
export type Loan = typeof loans.$inferSelect;
export type InsertLoan = z.infer<typeof insertLoanSchema>;
export type Reservation = typeof reservations.$inferSelect;
export type InsertReservation = z.infer<typeof insertReservationSchema>;
export type Category = typeof categories.$inferSelect;
export type InsertCategory = z.infer<typeof insertCategorySchema>;
export type StudyRoom = typeof studyRooms.$inferSelect;
export type InsertStudyRoom = z.infer<typeof insertStudyRoomSchema>;
export type RoomBooking = typeof roomBookings.$inferSelect;
export type InsertRoomBooking = z.infer<typeof insertRoomBookingSchema>;
