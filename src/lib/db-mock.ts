import fs from "fs/promises";
import path from "path";

export interface TrekDate {
  date: string;
  slotsRemaining: number;
}

export interface ItineraryDay {
  day: number;
  title: string;
  description: string;
  elevation: string;
  hours: number;
}

export interface Trek {
  id: string;
  slug: string;
  name: string;
  region: string;
  difficulty: "Easy" | "Moderate" | "Strenuous";
  duration: number;
  price: number;
  maxGroupSize: number;
  image: string;
  description: string;
  longDescription: string;
  elevationGain: string;
  highlights: string[];
  dates: TrekDate[];
  itinerary: ItineraryDay[];
}

export interface Booking {
  id: string;
  trekId: string;
  trekName: string;
  departureDate: string;
  slotsBooked: number;
  totalCost: number;
  customerName: string;
  customerPassport: string;
  customerEmergency: string;
  status: "Pending" | "Confirmed" | "Cancelled";
  createdAt: string;
}

export interface DBData {
  treks: Trek[];
  bookings: Booking[];
}

const dbPath = path.join(process.cwd(), "src/data/db.json");

// Helper to read DB state
export async function getDbData(): Promise<DBData> {
  try {
    const rawData = await fs.readFile(dbPath, "utf-8");
    return JSON.parse(rawData) as DBData;
  } catch (error) {
    console.error("Failed to read mock database file. Returning empty skeleton:", error);
    return { treks: [], bookings: [] };
  }
}

// Helper to write DB state
export async function saveDbData(data: DBData): Promise<void> {
  try {
    await fs.writeFile(dbPath, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error("Failed to write to mock database file:", error);
    throw new Error("Persistence error occurred");
  }
}

// Read API methods
export async function getTreks(): Promise<Trek[]> {
  const db = await getDbData();
  return db.treks;
}

export async function getTrekBySlug(slug: string): Promise<Trek | null> {
  const db = await getDbData();
  const trek = db.treks.find((t) => t.slug === slug);
  return trek || null;
}

export async function getTrekById(id: string): Promise<Trek | null> {
  const db = await getDbData();
  const trek = db.treks.find((t) => t.id === id);
  return trek || null;
}

export async function getBookings(): Promise<Booking[]> {
  const db = await getDbData();
  // Sort bookings newest first
  return [...db.bookings].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}
