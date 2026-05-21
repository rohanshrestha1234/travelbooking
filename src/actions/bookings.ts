"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { getDbData, saveDbData, Booking, Trek } from "@/lib/db-mock";

// Zod Schema to validate booking creation input
const bookingSchema = z.object({
  trekId: z.string().min(1, "Trek selection is required"),
  departureDate: z.string().min(1, "Departure date is required"),
  slotsBooked: z.number().min(1, "At least 1 slot must be booked"),
  customerName: z.string().min(2, "Traveler full name is required"),
  customerPassport: z.string().min(4, "Passport or Travel ID is required"),
  customerEmergency: z.string().min(5, "Emergency contact information is required"),
});

export type FormState = {
  success?: boolean;
  errors?: Record<string, string[]>;
  message?: string;
  bookingId?: string;
};

// Server Action: Create Booking
export async function createBookingAction(
  prevState: any,
  formData: FormData
): Promise<FormState> {
  try {
    const rawTrekId = formData.get("trekId") as string;
    const rawDepartureDate = formData.get("departureDate") as string;
    const rawSlotsBooked = parseInt(formData.get("slotsBooked") as string, 10);
    const rawCustomerName = formData.get("customerName") as string;
    const rawCustomerPassport = formData.get("customerPassport") as string;
    const rawCustomerEmergency = formData.get("customerEmergency") as string;

    // Validate using Zod
    const validated = bookingSchema.safeParse({
      trekId: rawTrekId,
      departureDate: rawDepartureDate,
      slotsBooked: rawSlotsBooked,
      customerName: rawCustomerName,
      customerPassport: rawCustomerPassport,
      customerEmergency: rawCustomerEmergency,
    });

    if (!validated.success) {
      return {
        success: false,
        errors: validated.error.flatten().fieldErrors,
        message: "Invalid form details. Please correct the fields highlighted below.",
      };
    }

    const { trekId, departureDate, slotsBooked, customerName, customerPassport, customerEmergency } = validated.data;

    // Load DB
    const db = await getDbData();
    const trek = db.treks.find((t) => t.id === trekId);

    if (!trek) {
      return { success: false, message: "Requested trek not found in catalog." };
    }

    // Find date object
    const dateObj = trek.dates.find((d) => d.date === departureDate);
    if (!dateObj) {
      return { success: false, message: "Selected departure date is not available." };
    }

    // Verify capacity
    if (dateObj.slotsRemaining < slotsBooked) {
      return {
        success: false,
        message: `Insufficent slots available. Only ${dateObj.slotsRemaining} spots remain.`,
      };
    }

    // Deduct slots instantly (standard checkout allocation)
    dateObj.slotsRemaining -= slotsBooked;

    // Calculate total cost
    const totalCost = slotsBooked * trek.price;
    const bookingId = `b-${trek.slug.substring(0, 3)}-${Math.floor(1000 + Math.random() * 9000)}`;

    // Create booking record
    const newBooking: Booking = {
      id: bookingId,
      trekId,
      trekName: trek.name,
      departureDate,
      slotsBooked,
      totalCost,
      customerName,
      customerPassport,
      customerEmergency,
      status: "Pending", // Default is Pending until agent confirms
      createdAt: new Date().toISOString(),
    };

    db.bookings.push(newBooking);

    // Save back to local persistent store
    await saveDbData(db);

    // Revalidate affected routes
    revalidatePath("/");
    revalidatePath(`/treks/${trek.slug}`);
    revalidatePath("/admin");

    return {
      success: true,
      bookingId,
      message: "Expedition booked successfully! Awaiting agent confirmation.",
    };
  } catch (error) {
    console.error("Server Action createBookingAction failed:", error);
    return {
      success: false,
      message: "An internal server error occurred while processing your booking.",
    };
  }
}

// Server Action: Confirm, Cancel, or Reinstate Bookings (Admin Operations)
export async function updateBookingStatusAction(
  bookingId: string,
  newStatus: "Confirmed" | "Cancelled"
): Promise<{ success: boolean; message: string }> {
  try {
    const db = await getDbData();
    const booking = db.bookings.find((b) => b.id === bookingId);

    if (!booking) {
      return { success: false, message: "Booking record not found." };
    }

    // If status is unchanged, skip
    if (booking.status === newStatus) {
      return { success: true, message: "Status already in target state." };
    }

    const trek = db.treks.find((t) => t.id === booking.trekId);
    if (!trek) {
      return { success: false, message: "Associated trek not found." };
    }

    const dateObj = trek.dates.find((d) => d.date === booking.departureDate);

    // Handle capacity calculations when flipping status
    if (newStatus === "Cancelled" && booking.status !== "Cancelled") {
      // Restore slots when cancelled
      if (dateObj) {
        dateObj.slotsRemaining += booking.slotsBooked;
      }
    } else if (booking.status === "Cancelled" && newStatus !== "Cancelled") {
      // Re-deduct slots when active again
      if (dateObj) {
        if (dateObj.slotsRemaining < booking.slotsBooked) {
          return {
            success: false,
            message: `Cannot change status. Not enough slots available on the trail. (${dateObj.slotsRemaining} left, booking requested ${booking.slotsBooked})`,
          };
        }
        dateObj.slotsRemaining -= booking.slotsBooked;
      }
    }

    // Update status
    booking.status = newStatus;

    // Save DB
    await saveDbData(db);

    // Revalidate routes
    revalidatePath("/");
    revalidatePath(`/treks/${trek.slug}`);
    revalidatePath("/admin");

    return {
      success: true,
      message: `Booking status updated to ${newStatus} successfully.`,
    };
  } catch (error) {
    console.error("Server Action updateBookingStatusAction failed:", error);
    return { success: false, message: "Failed to update booking status." };
  }
}

// Server Action: Add Departure Date to Trek
export async function addDepartureDateAction(
  trekId: string,
  dateStr: string,
  capacity: number
): Promise<{ success: boolean; message: string }> {
  try {
    if (!trekId || !dateStr || capacity < 1) {
      return { success: false, message: "Invalid departure date arguments." };
    }

    const db = await getDbData();
    const trek = db.treks.find((t) => t.id === trekId);

    if (!trek) {
      return { success: false, message: "Associated trek not found." };
    }

    // Check if date already exists
    if (trek.dates.some((d) => d.date === dateStr)) {
      return { success: false, message: "This departure date is already configured." };
    }

    // Add new date
    trek.dates.push({
      date: dateStr,
      slotsRemaining: capacity,
    });

    // Sort dates chronological
    trek.dates.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    // Save DB
    await saveDbData(db);

    // Revalidate routes
    revalidatePath("/");
    revalidatePath(`/treks/${trek.slug}`);
    revalidatePath("/admin");

    return {
      success: true,
      message: `Successfully added departure date ${dateStr} with ${capacity} spots.`,
    };
  } catch (error) {
    console.error("Server Action addDepartureDateAction failed:", error);
    return { success: false, message: "Failed to add departure date." };
  }
}

// Server Action: Reset Database to Seed State
export async function resetDatabaseAction(): Promise<{ success: boolean; message: string }> {
  try {
    const seedData = {
      "treks": [
        {
          "id": "everest-base-camp",
          "slug": "everest-base-camp",
          "name": "Everest Base Camp Trek",
          "region": "Khumbu Region, Nepal",
          "difficulty": "Strenuous",
          "duration": 14,
          "price": 1499,
          "maxGroupSize": 12,
          "image": "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80",
          "description": "Stand at the foot of the world's tallest peak and immerse yourself in Sherpa culture.",
          "longDescription": "The trek to Everest Base Camp is the ultimate journey for adventure seekers. Leading through the legendary Khumbu Valley, you'll hike past ancient Buddhist monasteries, Sherpa villages, and suspension bridges slung over roaring rivers, all under the shadow of soaring Himalayan giants.",
          "elevationGain": "5,364m / 17,598ft",
          "highlights": [
            "Reach the iconic Everest Base Camp (5,364m)",
            "Summit Kala Patthar for a panoramic sunrise over Mount Everest",
            "Explore Namche Bazaar, the vibrant Sherpa capital",
            "Visit Tengboche Monastery, the largest in the Khumbu"
          ],
          "dates": [
            { "date": "2026-09-15", "slotsRemaining": 12 },
            { "date": "2026-10-10", "slotsRemaining": 8 },
            { "date": "2026-11-05", "slotsRemaining": 5 }
          ],
          "itinerary": [
            { "day": 1, "title": "Flight to Lukla & Trek to Phakding", "description": "Take a thrilling flight to Lukla (2,860m) and begin a scenic walk along the Dudh Koshi River to Phakding.", "elevation": "2,610m", "hours": 4 },
            { "day": 2, "title": "Phakding to Namche Bazaar", "description": "Trek up through pine forests, cross high suspension bridges, and make a strenuous climb to Namche Bazaar.", "elevation": "3,440m", "hours": 6 },
            { "day": 3, "title": "Acclimatization Day in Namche", "description": "Hike to the Everest View Hotel for your first glimpses of Everest, Lhotse, and Ama Dablam.", "elevation": "3,440m", "hours": 3 },
            { "day": 4, "title": "Namche to Tengboche", "description": "Descend to the river, then climb through rhododendron forests to the grand Tengboche Monastery.", "elevation": "3,867m", "hours": 5 },
            { "day": 5, "title": "Tengboche to Dingboche", "description": "Walk past stone walls and alpine meadows, entering the windswept Imja Valley to Dingboche.", "elevation": "4,410m", "hours": 6 },
            { "day": 6, "title": " Dingboche Acclimatization", "description": "Take a steep acclimatization climb up Nangkartshang Peak for incredible views of Makalu.", "elevation": "4,410m", "hours": 4 },
            { "day": 7, "title": "Dingboche to Lobuche", "description": "Trek alongside the lateral moraine of the Khumbu Glacier, passing emotional climber memorials.", "elevation": "4,940m", "hours": 5 },
            { "day": 8, "title": "Lobuche to Gorak Shep & Everest Base Camp", "description": "Walk to Gorak Shep, drop your bags, and make the ultimate push to Everest Base Camp itself!", "elevation": "5,364m", "hours": 8 },
            { "day": 9, "title": "Gorak Shep to Kala Patthar & Pheriche", "description": "Pre-dawn climb up Kala Patthar for a golden sunrise over Everest, then begin a long descent to Pheriche.", "elevation": "5,545m", "hours": 7 },
            { "day": 10, "title": "Pheriche to Namche Bazaar", "description": "Descend back through Tengboche, down to the river, and climb back into the Sherpa capital.", "elevation": "3,440m", "hours": 6 },
            { "day": 11, "title": "Namche Bazaar to Lukla", "description": "Our final day on the trail. A long but celebratory downhill trek back to Lukla airport.", "elevation": "2,860m", "hours": 7 },
            { "day": 12, "title": "Fly back to Kathmandu", "description": "Catch an early morning flight back to Kathmandu for a well-deserved hot shower and celebratory feast.", "elevation": "1,400m", "hours": 1 }
          ]
        },
        {
          "id": "annapurna-circuit",
          "slug": "annapurna-circuit",
          "name": "Annapurna Circuit Trek",
          "region": "Annapurna Region, Nepal",
          "difficulty": "Moderate",
          "duration": 12,
          "price": 1199,
          "maxGroupSize": 15,
          "image": "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80",
          "description": "Cross the high Thorong La Pass and witness the dramatic diversity of the Himalayas.",
          "longDescription": "The Annapurna Circuit is legendary for its massive variety of landscapes, moving from sub-tropical terraced rice fields through deep pine ravines and up into the barren, Tibetan-like Mustang plateau. Crossing Thorong La Pass is a lifetime highlight.",
          "elevationGain": "5,416m / 17,769ft",
          "highlights": [
            "Cross the high-altitude Thorong La Pass (5,416m)",
            "Stunning views of the Annapurna massif and Dhaulagiri",
            "Explore the sacred temple complex of Muktinath",
            "Traverse the deepest gorge in the world (Kali Gandaki)"
          ],
          "dates": [
            { "date": "2026-09-20", "slotsRemaining": 15 },
            { "date": "2026-10-15", "slotsRemaining": 12 },
            { "date": "2026-11-01", "slotsRemaining": 10 }
          ],
          "itinerary": [
            { "day": 1, "title": "Drive to Besisahar & Dharapani", "description": "Drive from Kathmandu along winding river canyons to Besisahar, then up to Dharapani to begin our trail.", "elevation": "1,860m", "hours": 8 },
            { "day": 2, "title": "Dharapani to Chame", "description": "Walk through beautiful pine forests and deep river valleys, with views of Lamjung Himal opening up.", "elevation": "2,670m", "hours": 6 },
            { "day": 3, "title": "Chame to Pisang", "description": "Pass through a narrow valley cut directly into the vertical rock wall, emerging into the wider bowl of Pisang.", "elevation": "3,200m", "hours": 5 },
            { "day": 4, "title": "Pisang to Manang", "description": "Hike the scenic upper route via Ghyaru for breathtaking panoramic vistas of Annapurna II, III, and IV.", "elevation": "3,540m", "hours": 6 },
            { "day": 5, "title": "Acclimatization Day in Manang", "description": "Explore Ice Lake or the local monasteries while adjusting to the high, dry mountain air.", "elevation": "3,540m", "hours": 4 },
            { "day": 6, "title": "Manang to Yak Kharka", "description": "A slow, deliberate climb out of the valley, walking through juniper grasslands where blue sheep graze.", "elevation": "4,110m", "hours": 4 },
            { "day": 7, "title": "Yak Kharka to Thorong Phedi", "description": "Cross suspension bridges and traverse a steep scree slope to reach the base camp at Thorong Phedi.", "elevation": "4,540m", "hours": 4 },
            { "day": 8, "title": "Cross Thorong La Pass to Muktinath", "description": "Start at 3:00 AM. A cold, strenuous climb to the top of Thorong La (5,416m) followed by a massive descent to Muktinath.", "elevation": "5,416m", "hours": 9 },
            { "day": 9, "title": "Muktinath to Jomsom", "description": "Descend through the windy Kali Gandaki Valley, passing traditional stone villages to Jomsom.", "elevation": "2,720m", "hours": 5 },
            { "day": 10, "title": "Fly/Drive Jomsom to Pokhara", "description": "Take a short flight or drive through the canyons to Pokhara. Relax by the peaceful lakeside.", "elevation": "820m", "hours": 4 }
          ]
        },
        {
          "id": "inca-trail",
          "slug": "inca-trail",
          "name": "The Classic Inca Trail",
          "region": "Andes Mountains, Peru",
          "difficulty": "Moderate",
          "duration": 4,
          "price": 799,
          "maxGroupSize": 10,
          "image": "https://images.unsplash.com/photo-1508849789987-4e5333c12b78?auto=format&fit=crop&w=1200&q=80",
          "description": "Walk the stone steps of the Incas through cloud forests to the Sun Gate of Machu Picchu.",
          "longDescription": "The Inca Trail is South America's most famous trek. Combining rich archaeological sites, alpine peaks, and dense subtropical cloud forests, this ancient pathway takes you directly into the lost citadel of Machu Picchu through the legendary Sun Gate.",
          "elevationGain": "4,215m / 13,828ft",
          "highlights": [
            "Walk on original 500-year-old Inca stone paving",
            "Conquer the challenging Dead Woman's Pass (4,215m)",
            "Discover hidden ruins like Sayacmarca and Wiñay Wayna",
            "Enter Machu Picchu at sunrise through the Sun Gate (Inti Punku)"
          ],
          "dates": [
            { "date": "2026-06-10", "slotsRemaining": 10 },
            { "date": "2026-07-15", "slotsRemaining": 6 },
            { "date": "2026-08-20", "slotsRemaining": 3 }
          ],
          "itinerary": [
            { "day": 1, "title": "Cusco to Wayllabamba", "description": "Drive from Cusco to KM 82. Cross the Urubamba River and trek gentle paths past the ruins of Llactapata to Wayllabamba.", "elevation": "3,000m", "hours": 5 },
            { "day": 2, "title": "Dead Woman's Pass to Pacaymayo", "description": "The toughest day. A steep, continuous climb up through Polylepis forests to Dead Woman's Pass, descending to Pacaymayo.", "elevation": "4,215m", "hours": 7 },
            { "day": 3, "title": "Pacaymayo to Wiñay Wayna", "description": "Cross the second pass, explore the semi-circular ruins of Sayacmarca, and walk down into the spectacular cloud forests of Wiñay Wayna.", "elevation": "3,680m", "hours": 8 },
            { "day": 4, "title": "Machu Picchu & Cusco", "description": "Wake up early and hike 2 hours to the Sun Gate for sunrise over Machu Picchu. Enjoy a fully guided tour of the citadel before returning to Cusco.", "elevation": "2,430m", "hours": 4 }
          ]
        },
        {
          "id": "patagonia-w",
          "slug": "patagonia-w",
          "name": "Patagonia W-Trek",
          "region": "Torres del Paine, Chile",
          "difficulty": "Moderate",
          "duration": 5,
          "price": 999,
          "maxGroupSize": 8,
          "image": "https://images.unsplash.com/photo-1528164344705-47542687000d?auto=format&fit=crop&w=1200&q=80",
          "description": "Witness the dramatic granite towers, glowing glaciers, and wild winds of Patagonia.",
          "longDescription": "The W-Trek inside Torres del Paine National Park is a dream hike. You will trek through three major valleys: the French Valley with its hanging glaciers, the Base of the Towers with its famous granite monoliths, and the Grey Valley looking out over the massive Southern Patagonian Ice Field.",
          "elevationGain": "1,200m / 3,937ft",
          "highlights": [
            "Stand below the sheer granite columns of the Torres del Paine",
            "Hike through the French Valley, surrounded by hanging glaciers",
            "Get up close to the massive, bright blue ice walls of Glacier Grey",
            "Experience the iconic turquoise color of Nordenskjöld Lake"
          ],
          "dates": [
            { "date": "2026-11-10", "slotsRemaining": 8 },
            { "date": "2026-12-05", "slotsRemaining": 7 },
            { "date": "2026-12-28", "slotsRemaining": 4 }
          ],
          "itinerary": [
            { "day": 1, "title": "Trek to the Base of the Towers", "description": "Begin with a steep climb up the Ascencio Valley, scrambling over a giant boulder field to the lookout right below the three massive granite towers.", "elevation": "900m", "hours": 8 },
            { "day": 2, "title": "Lake Nordenskjöld Trail", "description": "Walk along the base of Mount Almirante Nieto, with the emerald green waters of Lake Nordenskjöld constantly at your side.", "elevation": "250m", "hours": 5 },
            { "day": 3, "title": "French Valley Expedition", "description": "Trek deep into the French Valley. Witness avalanches roaring down French Glacier and admire the amphitheater of granite peaks.", "elevation": "700m", "hours": 7 },
            { "day": 4, "title": "Trek to Glacier Grey", "description": "Hike through forests and rocky cliffs, with the wind at your back, as the enormous icy plateau of Glacier Grey comes into view.", "elevation": "350m", "hours": 4 },
            { "day": 5, "title": "Glacier Grey Viewpoints & Catamaran", "description": "Hike to the suspension bridges for incredible views over the ice crevasses, then take a catamaran ride across Lake Pehoé and return to Puerto Natales.", "elevation": "200m", "hours": 4 }
          ]
        },
        {
          "id": "tour-du-mont-blanc",
          "slug": "tour-du-mont-blanc",
          "name": "Tour du Mont Blanc Highlights",
          "region": "Alps (France, Italy, Switzerland)",
          "difficulty": "Strenuous",
          "duration": 10,
          "price": 1899,
          "maxGroupSize": 12,
          "image": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80",
          "description": "Trek around Europe's highest peak, passing through alpine pastures and charming chalets.",
          "longDescription": "The Tour du Mont Blanc (TMB) is the premier long-distance hike in Europe. Circuiting the Mont Blanc Massif, you will cross high alpine mountain passes, descend into lush valleys, and sample rich pastries and cheeses across three European nations: France, Italy, and Switzerland.",
          "elevationGain": "10,000m / 32,800ft",
          "highlights": [
            "Trek across alpine borders between France, Italy, and Switzerland",
            "Breathtaking panoramas of snow-capped peaks and glaciers",
            "Enjoy authentic alpine cuisine and cozy valley chalets",
            "Hike the high, dramatic trails of the Grand Col Ferret"
          ],
          "dates": [
            { "date": "2026-07-01", "slotsRemaining": 12 },
            { "date": "2026-07-22", "slotsRemaining": 10 },
            { "date": "2026-08-15", "slotsRemaining": 8 }
          ],
          "itinerary": [
            { "day": 1, "title": "Les Houches to Les Contamines", "description": "Trek up through pastures and cross the high suspension bridge at the foot of Bionnassay Glacier.", "elevation": "1,650m", "hours": 6 },
            { "day": 2, "title": "Col du Bonhomme to Les Chapieux", "description": "Climb over a wild, barren pass of Col du Bonhomme, descending into the isolated valley of Les Chapieux.", "elevation": "2,483m", "hours": 7 },
            { "day": 3, "title": "Cross into Italy via Col de la Seigne", "description": "Cross the high French-Italian border pass. Take in dramatic views of the south face of Mont Blanc and descend to Courmayeur.", "elevation": "2,516m", "hours": 7 },
            { "day": 4, "title": "Courmayeur to Refuge Bonatti", "description": "Hike the panoramic balcony route above Val Ferret, looking directly across at the spectacular jagged peaks of Grandes Jorasses.", "elevation": "2,025m", "hours": 6 },
            { "day": 5, "title": "Cross into Switzerland via Grand Col Ferret", "description": "Cross from Italy into Switzerland. Trek through flower-filled meadows to the quiet Swiss village of La Fouly.", "elevation": "2,537m", "hours": 6 },
            { "day": 6, "title": "La Fouly to Champex-Lac", "description": "A gentler day trekking past traditional Swiss dark-wood chalets and pine forests to the alpine lake of Champex.", "elevation": "1,466m", "hours": 5 },
            { "day": 7, "title": "Champex to Trient via Bovine Route", "description": "Climb steeply through larch forests to the Bovine alp, looking out at the Martigny valley, then descend to Trient.", "elevation": "2,049m", "hours": 6 },
            { "day": 8, "title": "Trient to Argentière via Col de Balme", "description": "Trek back into France over the scenic Col de Balme. Revel in full panoramic views of the entire Chamonix Valley.", "elevation": "2,204m", "hours": 6 },
            { "day": 9, "title": "Lac Blanc Balcony Hike", "description": "Scale steel ladders and hike across boulders to the alpine Lac Blanc, which perfectly reflects the Mont Blanc range.", "elevation": "2,352m", "hours": 5 },
            { "day": 10, "title": "Le Brévent Summit to Les Houches", "description": "Ride the cable car or hike to the summit of Le Brévent for a final majestic look, then make a long knee-jarring descent to Les Houches.", "elevation": "2,525m", "hours": 7 }
          ]
        },
        {
          "id": "yosemite-half-dome",
          "slug": "yosemite-half-dome",
          "name": "Yosemite Valley & Half Dome Wilderness",
          "region": "California, USA",
          "difficulty": "Easy",
          "duration": 3,
          "price": 399,
          "maxGroupSize": 6,
          "image": "https://images.unsplash.com/photo-1426604966848-d7adac402bff?auto=format&fit=crop&w=1200&q=80",
          "description": "Scale the steel cables of Half Dome and marvel at the giant sequoias and granite cliffs.",
          "longDescription": "Perfect for hikers wanting to test their mettle on a shorter expedition. Traverse the spectacular Mist Trail past massive waterfalls, camp in the wilderness under starry skies, and scale the famous steel cables to the summit of Half Dome.",
          "elevationGain": "1,475m / 4,800ft",
          "highlights": [
            "Ascend the legendary steel cables of Half Dome",
            "Trek up the Mist Trail past Vernal and Nevada Falls",
            "Backpack and sleep under the giant stars in Little Yosemite Valley",
            "Enjoy views of El Capitan and Glacier Point"
          ],
          "dates": [
            { "date": "2026-06-12", "slotsRemaining": 6 },
            { "date": "2026-07-10", "slotsRemaining": 4 },
            { "date": "2026-08-05", "slotsRemaining": 5 }
          ],
          "itinerary": [
            { "day": 1, "title": "Yosemite Valley to Little Yosemite Camp", "description": "Start in the valley floor. Trek up the steep granite stairs of the Mist Trail, passing right next to spray from massive waterfalls, to Little Yosemite Valley.", "elevation": "1,860m", "hours": 5 },
            { "day": 2, "title": "Half Dome Summit Push", "description": "Wake up early. Hike through pine forests to the sub-dome, then pull yourself up the final 400 feet of slick granite using the steel cable route to the summit.", "elevation": "2,694m", "hours": 7 },
            { "day": 3, "title": "Back to the Valley Floor", "description": "Pack up camp. Hike down the scenic John Muir Trail, offering gorgeous panoramic views of the entire valley and liberty cap, returning to our starting point.", "elevation": "1,200m", "hours": 4 }
          ]
        }
      ],
      "bookings": [
        {
          "id": "b-ebc-001",
          "trekId": "everest-base-camp",
          "trekName": "Everest Base Camp Trek",
          "departureDate": "2026-10-10",
          "slotsBooked": 4,
          "totalCost": 5996,
          "customerName": "Alex Honnold",
          "customerPassport": "US87564921",
          "customerEmergency": "Sanni McCandless (+1-555-901-4455)",
          "status": "Confirmed",
          "createdAt": "2026-05-20T10:30:00.000Z"
        },
        {
          "id": "b-pat-002",
          "trekId": "patagonia-w",
          "trekName": "Patagonia W-Trek",
          "departureDate": "2026-12-28",
          "slotsBooked": 2,
          "totalCost": 1998,
          "customerName": "Lara Croft",
          "customerPassport": "GB90087462",
          "customerEmergency": "Winston Smith (+44-20-7946-0958)",
          "status": "Pending",
          "createdAt": "2026-05-21T08:15:00.000Z"
        }
      ]
    };

    const fs = require("fs/promises");
    const path = require("path");
    const dbPath = path.join(process.cwd(), "src", "data", "db.json");
    await fs.writeFile(dbPath, JSON.stringify(seedData, null, 2), "utf8");

    revalidatePath("/");
    revalidatePath("/admin");

    return { success: true, message: "Database successfully reset to initial seed state!" };
  } catch (error) {
    console.error("Server Action resetDatabaseAction failed:", error);
    return { success: false, message: "Failed to reset database." };
  }
}

// Server Action: Simulate Random Booking for testing
export async function simulateBookingAction(): Promise<{ success: boolean; message: string }> {
  try {
    const db = await getDbData();
    
    // Pick treks that have active dates with remaining slots
    const validTreks = db.treks.filter(t => t.dates.some(d => d.slotsRemaining > 0));
    if (validTreks.length === 0) {
      return { success: false, message: "No available treks with open capacity found to simulate." };
    }
    
    const trek = validTreks[Math.floor(Math.random() * validTreks.length)];
    const dateObj = trek.dates.find(d => d.slotsRemaining > 0);
    if (!dateObj) {
      return { success: false, message: "No available departure slots found." };
    }
    
    // Random spots
    const maxSpots = Math.min(3, dateObj.slotsRemaining);
    const slotsBooked = Math.floor(1 + Math.random() * maxSpots);
    
    const firstNames = ["Amelia", "George", "Edmund", "Junko", "Reinhold", "Sanni", "Lara", "Alex", "Bear", "Indiana"];
    const lastNames = ["Earhart", "Mallory", "Hillary", "Tabei", "Messner", "McCandless", "Croft", "Honnold", "Grylls", "Jones"];
    const customerName = `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`;
    
    const passports = ["US", "GB", "NP", "DE", "FR", "JP", "CH"];
    const customerPassport = `${passports[Math.floor(Math.random() * passports.length)]}${Math.floor(10000000 + Math.random() * 90000000)}`;
    const customerEmergency = `Base Camp Radio (+977-1-${Math.floor(500000 + Math.random() * 499999)}) - Logistics Team`;
    
    // Deduct spots
    dateObj.slotsRemaining -= slotsBooked;
    const totalCost = slotsBooked * trek.price;
    const bookingId = `b-${trek.slug.substring(0, 3)}-${Math.floor(1000 + Math.random() * 9000)}`;
    
    const simulatedBooking: Booking = {
      id: bookingId,
      trekId: trek.id,
      trekName: trek.name,
      departureDate: dateObj.date,
      slotsBooked,
      totalCost,
      customerName,
      customerPassport,
      customerEmergency,
      status: Math.random() > 0.5 ? "Confirmed" : "Pending",
      createdAt: new Date().toISOString()
    };
    
    db.bookings.push(simulatedBooking);
    await saveDbData(db);
    
    revalidatePath("/");
    revalidatePath(`/treks/${trek.slug}`);
    revalidatePath("/admin");
    
    return {
      success: true,
      message: `Simulated secure checkout: Created booking ${bookingId} for ${customerName} (${slotsBooked} slots on ${trek.name}).`
    };
  } catch (error) {
    console.error("simulateBookingAction failed:", error);
    return { success: false, message: "Failed to simulate booking." };
  }
}

