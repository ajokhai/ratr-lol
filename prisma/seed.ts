import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.report.deleteMany();
  await prisma.rating.deleteMany();
  await prisma.relate.deleteMany();
  await prisma.post.deleteMany();

  const posts = [
    // Rate My Dash
    {
      categorySlug: "dash",
      imageUrl: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
      caption: "Porsche 911 cockpit with custom carbon trim",
      nickname: "SpeedDemon99",
      twitterHandle: "speeddemon99",
      aiScore: 8.8,
      aiRoast: "Clean steering wheel, but did you really need three air fresheners disguised as luxury cologne diffusers?",
      ratings: {
        create: [
          { visitorId: "seed-user-1", stars: 5 },
          { visitorId: "seed-user-2", stars: 4 },
          { visitorId: "seed-user-3", stars: 5 },
        ],
      },
      relates: {
        create: [{ visitorId: "seed-user-1" }, { visitorId: "seed-user-4" }],
      },
    },
    {
      categorySlug: "dash",
      imageUrl: "https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?auto=format&fit=crop&w=800&q=80",
      caption: "Classic JDM interior with vintage gauges and clean Momo wheel",
      nickname: "TofuDrifter",
      twitterHandle: "tofudrifter_x",
      aiScore: 9.4,
      aiRoast: "Immaculate retro vibes. Only deducting 0.6 points because we know you spent 4 hours wiping dust off that tachometer for this photo.",
      ratings: {
        create: [
          { visitorId: "seed-user-1", stars: 5 },
          { visitorId: "seed-user-2", stars: 5 },
          { visitorId: "seed-user-3", stars: 5 },
          { visitorId: "seed-user-4", stars: 4 },
        ],
      },
      relates: {
        create: [{ visitorId: "seed-user-1" }, { visitorId: "seed-user-3" }],
      },
    },

    // Rate My Setup
    {
      categorySlug: "setup",
      imageUrl: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=800&q=80",
      caption: "Minimalist ultra-wide dual monitor productivity station with warm amber backlighting",
      nickname: "DevMinimalist",
      twitterHandle: "dev_minimalist",
      aiScore: 9.1,
      aiRoast: "Where are the cables? Did you drill holes through your desk into another dimension?",
      ratings: {
        create: [
          { visitorId: "seed-user-1", stars: 5 },
          { visitorId: "seed-user-2", stars: 5 },
          { visitorId: "seed-user-5", stars: 4 },
        ],
      },
      relates: {
        create: [{ visitorId: "seed-user-1" }, { visitorId: "seed-user-2" }, { visitorId: "seed-user-3" }],
      },
    },
    {
      categorySlug: "setup",
      imageUrl: "https://images.unsplash.com/photo-1547394765-185e1e68f34e?auto=format&fit=crop&w=800&q=80",
      caption: "RGB battlestation with neon pink keycaps and three vertical monitors",
      nickname: "NeonGamer",
      aiScore: 7.2,
      aiRoast: "This desk has more RGB wattage than a medium-sized Tokyo billboard. Your retinas must be vibrating.",
      ratings: {
        create: [
          { visitorId: "seed-user-3", stars: 4 },
          { visitorId: "seed-user-4", stars: 3 },
        ],
      },
      relates: {
        create: [{ visitorId: "seed-user-4" }],
      },
    },

    // Rate My Meal
    {
      categorySlug: "meal",
      imageUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
      caption: "Salmon poke bowl with avocado slices and sesame soy glaze",
      nickname: "ChefHealthy",
      aiScore: 8.5,
      aiRoast: "Finally someone who knows avocado isn't supposed to look like oxidized mud. Slicing precision is dangerously high.",
      ratings: {
        create: [
          { visitorId: "seed-user-1", stars: 5 },
          { visitorId: "seed-user-3", stars: 4 },
        ],
      },
      relates: {
        create: [{ visitorId: "seed-user-2" }, { visitorId: "seed-user-5" }],
      },
    },

    // Rate My Coffee
    {
      categorySlug: "coffee",
      imageUrl: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80",
      caption: "Morning oat flat white with tulip latte art",
      nickname: "BaristaAlex",
      aiScore: 9.3,
      aiRoast: "Microfoam so velvety it belongs in an art museum. The tulip symmetry is almost unnerving.",
      ratings: {
        create: [
          { visitorId: "seed-user-1", stars: 5 },
          { visitorId: "seed-user-2", stars: 5 },
          { visitorId: "seed-user-4", stars: 5 },
        ],
      },
      relates: {
        create: [{ visitorId: "seed-user-1" }, { visitorId: "seed-user-3" }, { visitorId: "seed-user-5" }],
      },
    },

    // Rate My Fridge
    {
      categorySlug: "fridge",
      imageUrl: "https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?auto=format&fit=crop&w=800&q=80",
      caption: "Sunday meal prep fridge restock with color-coded clear bins",
      nickname: "FridgeGuru",
      aiScore: 9.6,
      aiRoast: "This fridge looks like an Apple Store for dairy and produce. Even the seltzers are standing at military attention.",
      ratings: {
        create: [
          { visitorId: "seed-user-1", stars: 5 },
          { visitorId: "seed-user-2", stars: 5 },
          { visitorId: "seed-user-3", stars: 5 },
        ],
      },
      relates: {
        create: [{ visitorId: "seed-user-1" }, { visitorId: "seed-user-2" }],
      },
    },

    // Rate My Plant
    {
      categorySlug: "plant",
      imageUrl: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=800&q=80",
      caption: "Mature Monstera Deliciosa with double fenestrations in terracotta pot",
      nickname: "PlantParent",
      aiScore: 9.0,
      aiRoast: "Healthy glossy leaves with zero brown tips. You definitely talk to this plant when nobody is looking.",
      ratings: {
        create: [
          { visitorId: "seed-user-2", stars: 5 },
          { visitorId: "seed-user-4", stars: 4 },
        ],
      },
      relates: {
        create: [{ visitorId: "seed-user-2" }],
      },
    },

    // Rate My Room
    {
      categorySlug: "room",
      imageUrl: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80",
      caption: "Cozy Scandinavian living room with linen sofa and warm lamps",
      nickname: "HyggeLover",
      aiScore: 8.9,
      aiRoast: "Maximum cozy index achieved. One more throw blanket and this room will legally qualify as a pillow fort.",
      ratings: {
        create: [
          { visitorId: "seed-user-1", stars: 5 },
          { visitorId: "seed-user-5", stars: 4 },
        ],
      },
      relates: {
        create: [{ visitorId: "seed-user-3" }, { visitorId: "seed-user-4" }],
      },
    },
  ];

  for (const post of posts) {
    await prisma.post.create({ data: post });
  }

  console.log(`Seeded ${posts.length} multi-category sample posts.`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
