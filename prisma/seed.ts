import bcrypt from "bcryptjs";
import { PrismaClient, type GuestCategory } from "@prisma/client";

const prisma = new PrismaClient();
const DAY = 86_400_000;
const ist = (iso: string) => new Date(`${iso}+05:30`);

// [name, family, category, seats, plusOne]
const SAMPLE: [string, string, GuestCategory, number, boolean][] = [
  ["Rajesh Mehta", "Mehta Family", "FAMILY", 4, false], ["Sunita Mehta", "Mehta Family", "FAMILY", 1, false],
  ["Vikram Mehta", "Mehta Family", "FAMILY", 3, false], ["Pooja Iyer", "Iyer Family", "FAMILY", 4, false],
  ["Suresh Iyer", "Iyer Family", "FAMILY", 2, false], ["Kavita Desai", "Desai Family", "FAMILY", 5, false],
  ["Anil Desai", "Desai Family", "FAMILY", 2, false], ["Meera Nair", "Nair Family", "FAMILY", 3, false],
  ["Harish Nair", "Nair Family", "FAMILY", 2, false], ["Lakshmi Reddy", "Reddy Family", "FAMILY", 4, false],
  ["Gopal Reddy", "Reddy Family", "FAMILY", 2, false], ["Neelam Kapoor", "Kapoor Family", "FAMILY", 3, false],
  ["Sanjay Kapoor", "Kapoor Family", "FAMILY", 2, false], ["Rekha Joshi", "Joshi Family", "FAMILY", 2, false],
  ["Dinesh Joshi", "Joshi Family", "FAMILY", 4, false], ["Aditi Verma", "Verma Family", "FAMILY", 2, false],
  ["Rohan Malhotra", "", "FRIENDS", 1, true], ["Ishita Bansal", "", "FRIENDS", 1, true],
  ["Karan Singhania", "", "FRIENDS", 2, false], ["Tanya Chopra", "", "FRIENDS", 1, true],
  ["Arjun Pillai", "", "FRIENDS", 1, false], ["Simran Kaur", "", "FRIENDS", 2, false],
  ["Nikhil Agarwal", "", "FRIENDS", 1, true], ["Divya Menon", "", "FRIENDS", 2, false],
  ["Varun Saxena", "", "FRIENDS", 1, false], ["Shreya Kulkarni", "", "FRIENDS", 1, true],
  ["Amit Khanna", "Office - Product", "COLLEAGUES", 1, true], ["Priyanka Das", "Office - Product", "COLLEAGUES", 1, false],
  ["Manish Gupta", "Office - Finance", "COLLEAGUES", 2, false], ["Neha Sethi", "Office - Finance", "COLLEAGUES", 1, true],
  ["Rahul Bhatt", "Office - Engineering", "COLLEAGUES", 1, false], ["Swati Rao", "Office - Engineering", "COLLEAGUES", 1, true],
  ["Deepak Tiwari", "Office - Sales", "COLLEAGUES", 2, false], ["Anjali Shetty", "Office - Sales", "COLLEAGUES", 1, false],
  ["Mrs. Bhatia", "Neighbours", "OTHER", 2, false], ["Mr. Fernandes", "Neighbours", "OTHER", 2, false],
  ["Dr. Kulshreshtha", "Family friends", "OTHER", 3, false], ["Mr. Ahluwalia", "Family friends", "OTHER", 2, false],
];

// Deterministic pseudo-random so re-seeding gives the same demo.
let seedN = 7;
const rnd = () => ((seedN = (seedN * 9301 + 49297) % 233280) / 233280);

async function main() {
  // `npm run db:admin` (for the live database): create or update only the admin, no demo data.
  const adminOnly = process.env.SEED_ADMIN_ONLY === "1";
  if (adminOnly && (!process.env.SEED_ADMIN_EMAIL || (process.env.SEED_ADMIN_PASSWORD ?? "").length < 12)) {
    throw new Error("Set SEED_ADMIN_EMAIL and a SEED_ADMIN_PASSWORD of at least 12 characters first.");
  }
  const email = (process.env.SEED_ORGANIZER_EMAIL ?? "organizer@example.com").toLowerCase();
  const password = process.env.SEED_ORGANIZER_PASSWORD ?? "ChangeMe123!";
  const passwordHash = await bcrypt.hash(password, 11);

  // Platform owner: manages clients at /admin.
  const adminEmail = (process.env.SEED_ADMIN_EMAIL ?? "admin@example.com").toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "ChangeMe123!";
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { passwordHash: await bcrypt.hash(adminPassword, 11), role: "SUPER_ADMIN" },
    create: { email: adminEmail, name: "Platform Admin", role: "SUPER_ADMIN", passwordHash: await bcrypt.hash(adminPassword, 11), weddingLimit: 1 },
  });
  if (adminOnly) {
    console.log(`Admin ready: ${adminEmail} (password from SEED_ADMIN_PASSWORD).`);
    return;
  }
  console.log(`Admin login: ${adminEmail} / ${adminPassword}`);

  const user = await prisma.user.upsert({
    where: { email },
    update: { passwordHash },
    create: { email, name: "Organizer", passwordHash },
  });

  if (await prisma.wedding.findFirst({ where: { ownerId: user.id } })) {
    console.log("Wedding already exists for", email, "- skipping sample data (use `npm run db:reset` to start over).");
    return;
  }

  const wedding = await prisma.wedding.create({
    data: {
      ownerId: user.id,
      partnerOne: "Aarav", partnerTwo: "Ananya",
      weddingDate: ist("2027-02-20T19:30:00"),
      venue: "The Leela Palace", city: "Udaipur, Rajasthan",
      blessing: "॥ श्री गणेशाय नमः ॥",
      message: "With the blessings of our families, we joyfully invite you to celebrate the beginning of our life together. Your presence will make our wedding truly complete.",
      rsvpDeadline: ist("2027-01-25T23:59:00"),
      plan: "PREMIUM", guestLimit: 500, expiresAt: ist("2027-03-22T23:59:00"),
      events: {
        create: [
          { title: "Haldi", startsAt: ist("2027-02-18T10:00:00"), venue: "Garden Courtyard", description: "Morning ceremony with family", dressCode: "Yellow & pastels" },
          { title: "Mehendi & Sangeet", startsAt: ist("2027-02-19T17:00:00"), venue: "Lakeside Lawn", description: "Henna, music and dance", dressCode: "Festive colours" },
          { title: "Wedding Ceremony", startsAt: ist("2027-02-20T19:30:00"), venue: "The Leela Palace — Durbar Hall", description: "Baraat arrives at 7:30 PM, pheras to follow", dressCode: "Traditional Indian" },
          { title: "Reception", startsAt: ist("2027-02-21T20:00:00"), venue: "The Leela Palace — Ballroom", description: "Dinner and celebrations", dressCode: "Indian formal" },
        ],
      },
    },
  });

  const now = Date.now();
  for (const [i, [name, familyName, category, invitedCount, plusOneAllowed]] of SAMPLE.entries()) {
    const roll = rnd();
    const sent = i < 34 || roll > 0.4;
    const rsvpStatus = !sent ? "PENDING" : roll < 0.58 ? "CONFIRMED" : roll < 0.7 ? "DECLINED" : "PENDING";
    const attendees = rsvpStatus === "CONFIRMED" ? Math.max(1, invitedCount - (rnd() < 0.3 ? 1 : 0)) : 0;
    const respondedAt = rsvpStatus === "PENDING" ? null : new Date(now - Math.floor(rnd() * 13 * DAY) - Math.floor(rnd() * DAY));
    const food = rsvpStatus === "CONFIRMED" ? (rnd() < 0.62 ? "VEGETARIAN" : "NON_VEGETARIAN") : null;
    const phone = `+91${[9, 8, 7][i % 3]}${String(Math.floor(rnd() * 1e9)).padStart(9, "0")}`;

    const guest = await prisma.guest.create({
      data: {
        weddingId: wedding.id, name, familyName, category, phone, invitedCount, plusOneAllowed, isDemo: true,
        email: rnd() < 0.5 ? `${name.toLowerCase().replace(/[^a-z]+/g, ".").replace(/^\.|\.$/g, "")}@example.com` : "",
        invitationStatus: !sent ? "NOT_SENT" : rsvpStatus !== "PENDING" || rnd() < 0.5 ? "VIEWED" : "SENT",
        invitedAt: sent ? new Date(now - 14 * DAY) : null,
        rsvpStatus, attendees, foodPreference: food, respondedAt,
        dietaryNotes: food && rnd() < 0.12 ? ["No onion or garlic (Jain)", "Peanut allergy", "Gluten-free", "Diabetic-friendly options"][Math.floor(rnd() * 4)] : "",
      },
    });
    if (respondedAt && rsvpStatus !== "PENDING") {
      await prisma.rsvpActivity.create({ data: { guestId: guest.id, status: rsvpStatus, attendees, source: "guest", createdAt: respondedAt } });
    }
  }

  await prisma.reminder.createMany({
    data: [
      { weddingId: wedding.id, title: "RSVP nudge — pending guests", message: "Namaste! A gentle reminder to confirm your attendance at Aarav & Ananya's wedding before 25 January.", channel: "WHATSAPP", scheduledAt: new Date(now + 5 * DAY), target: "PENDING" },
      { weddingId: wedding.id, title: "Food preference request", message: "Please share your food preference so we can plan the menu.", channel: "EMAIL", scheduledAt: new Date(now + 9 * DAY), target: "CONFIRMED" },
      { weddingId: wedding.id, title: "Family arrival schedule", message: "Arrival and stay details for family members travelling to Udaipur.", channel: "SMS", scheduledAt: new Date(now + 40 * DAY), target: "FAMILY" },
      { weddingId: wedding.id, title: "One week to go!", message: "Only a week left. Venue map and schedule attached.", channel: "WHATSAPP", scheduledAt: ist("2027-02-13T10:00:00"), target: "ALL" },
    ],
  });

  console.log(`Seeded wedding with ${SAMPLE.length} sample guests.\nLogin: ${email} / ${password}`);
}

main().finally(() => prisma.$disconnect());
