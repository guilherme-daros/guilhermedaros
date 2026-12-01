import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";
import pg from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const { Pool } = pg;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const connectionString = process.env.DATABASE_URL?.replace(
  "sslmode=require",
  "sslmode=require&uselibpqcompat=true"
);

if (!connectionString) {
  console.error("DATABASE_URL is not set. Create a .env file from .env.example first.");
  process.exit(1);
}

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const TABLES_WITH_SERIAL_IDS = [
  "users",
  "posts",
  "subscribers",
  "messages",
  "social_links",
];

async function syncSerialSequences() {
  for (const table of TABLES_WITH_SERIAL_IDS) {
    await pool.query(
      `SELECT setval(
         pg_get_serial_sequence($1, 'id'),
         COALESCE((SELECT MAX(id) FROM "${table}"), 1),
         (SELECT COUNT(*) > 0 FROM "${table}")
       )`,
      [table]
    );
  }
}

async function importFromExportJson(dataPath) {
  const rawData = fs.readFileSync(dataPath, "utf8");
  const data = JSON.parse(rawData);

  await prisma.post.deleteMany();
  await prisma.subscriber.deleteMany();
  await prisma.message.deleteMany();
  await prisma.socialLink.deleteMany();
  await prisma.user.deleteMany();

  if (Array.isArray(data.users)) {
    for (const user of data.users) {
      await prisma.user.create({
        data: {
          id: user.id,
          username: user.username,
          password_hash: user.password_hash,
          role: user.role,
          created_at: new Date(user.created_at),
        },
      });
    }
  }

  if (Array.isArray(data.posts)) {
    for (const post of data.posts) {
      await prisma.post.create({
        data: {
          id: post.id,
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          content: post.content,
          tag: post.tag,
          read_time: post.read_time,
          reads: post.reads ?? 0,
          reads_trend: post.reads_trend ?? "up",
          published_at: new Date(post.published_at),
          is_featured: post.is_featured === 1 || post.is_featured === true,
        },
      });
    }
  }

  if (Array.isArray(data.subscribers)) {
    for (const sub of data.subscribers) {
      await prisma.subscriber.create({
        data: {
          id: sub.id,
          email: sub.email,
          subscribed_at: new Date(sub.subscribed_at),
        },
      });
    }
  }

  if (Array.isArray(data.messages)) {
    for (const msg of data.messages) {
      await prisma.message.create({
        data: {
          id: msg.id,
          name: msg.name,
          email: msg.email,
          subject: msg.subject ?? "",
          body: msg.body,
          read: Boolean(msg.read),
          created_at: new Date(msg.created_at),
        },
      });
    }
  }

  if (Array.isArray(data.social_links)) {
    for (const link of data.social_links) {
      await prisma.socialLink.create({
        data: {
          id: link.id,
          platform: link.platform,
          url: link.url,
          handle: link.handle ?? "",
          sort_order: link.sort_order ?? 0,
        },
      });
    }
  }

  await syncSerialSequences();
  console.log("✅ Imported prisma/db_export.json and synchronized ID sequences.");
}

async function seedDefaults() {
  const adminPassword = process.env.ADMIN_INITIAL_PASSWORD || "admin1234";
  const viewerPassword = process.env.VIEWER_INITIAL_PASSWORD || "viewer1234";

  const existingAdmin = await prisma.user.findUnique({
    where: { username: "admin" },
  });
  if (!existingAdmin) {
    await prisma.user.create({
      data: {
        username: "admin",
        password_hash: await bcrypt.hash(adminPassword, 10),
        role: "admin",
      },
    });
  }

  const existingViewer = await prisma.user.findUnique({
    where: { username: "viewer" },
  });
  if (!existingViewer) {
    await prisma.user.create({
      data: {
        username: "viewer",
        password_hash: await bcrypt.hash(viewerPassword, 10),
        role: "viewer",
      },
    });
  }

  const socialCount = await prisma.socialLink.count();
  if (socialCount === 0) {
    await prisma.socialLink.createMany({
      data: [
        {
          platform: "GitHub",
          url: "https://github.com/guilherme-daros",
          handle: "@guilherme-daros",
          sort_order: 0,
        },
        {
          platform: "LinkedIn",
          url: "https://linkedin.com",
          handle: "in/guilherme-daros",
          sort_order: 1,
        },
      ],
    });
  }

  const samplePosts = [
    {
      title: "Designing Service-Layer Boundaries in Full-Stack Next.js",
      slug: "service-layer-boundaries-nextjs",
      excerpt:
        "Why keeping Server Actions thin and pushing domain invariants into explicit services makes React Server Component apps dramatically easier to test and evolve.",
      content: `<h2>Why Thin Entrypoints Matter</h2><p>When Server Components and Server Actions query the database directly, validation, caching, and domain rules scatter across routes.</p><h3>Core Rules</h3><ul><li><strong>Validate at the boundary</strong> with Zod before touching domain services.</li><li><strong>Keep transactions inside services</strong> so multi-step invariants stay atomic.</li></ul><pre><code>export async function featurePost(id: number) {\n  return prisma.$transaction(async (tx) =&gt; {\n    await tx.post.updateMany({ where: { is_featured: true }, data: { is_featured: false } });\n    return tx.post.update({ where: { id }, data: { is_featured: true } });\n  });\n}</code></pre><h2>Testing Payoff</h2><p>Mocking clean service boundaries lets unit tests verify page states and authorization without brittle ORM stubs.</p>`,
      tag: "architecture",
      read_time: 6,
      reads: 142,
      reads_trend: "up",
      published_at: new Date("2026-10-15T12:00:00Z"),
      is_featured: true,
    },
    {
      title: "Shipping Reliable Product Telemetry Without Heavy Analytics",
      slug: "lightweight-product-telemetry",
      excerpt:
        "Practical patterns for tracking meaningful product signals—like debounced article reads and topic engagement—without bloated third-party scripts.",
      content: `<h2>Measure Signal, Not Noise</h2><p>Prefetched links and bot traffic routinely distort naive server-rendered counters. Triggering lightweight, rate-limited mutations after client mount keeps metrics grounded in real reader activity.</p><h2>Bounding Memory and Latency</h2><p>Pair per-IP windows with strict map bounds so bursts never degrade application memory.</p>`,
      tag: "product",
      read_time: 5,
      reads: 89,
      reads_trend: "up",
      published_at: new Date("2026-11-02T12:00:00Z"),
      is_featured: false,
    },
    {
      title: "PostgreSQL Full-Text Search Pitfalls in Production",
      slug: "postgresql-fts-pitfalls-production",
      excerpt:
        "How unescaped user punctuation breaks to_tsquery, which indexes matter most for content feeds, and how to keep search fast on a single Postgres node.",
      content: `<h2>Sanitizing User Queries</h2><p>Passing raw user input like <code>C++</code> or <code>next.js &amp; react</code> straight into <code>to_tsquery</code> raises syntax errors unless operator characters are stripped first.</p><h2>Indexing Feed Queries</h2><p>Composite and descending timestamp indexes keep archive pagination predictable as your article count grows.</p>`,
      tag: "postgresql",
      read_time: 7,
      reads: 64,
      reads_trend: "up",
      published_at: new Date("2026-11-20T12:00:00Z"),
      is_featured: false,
    },
  ];

  for (const post of samplePosts) {
    await prisma.post.upsert({
      where: { slug: post.slug },
      update: {},
      create: post,
    });
  }

  console.log("✅ Seeded default users, social links, and sample articles.");
}

async function main() {
  const onlyIfEmpty = process.argv.includes("--if-empty");
  if (onlyIfEmpty) {
    const existingPosts = await prisma.post.count();
    const existingUsers = await prisma.user.count();
    if (existingPosts > 0 && existingUsers > 0) {
      console.log("ℹ️ Database already populated — skipping seed.");
      return;
    }
  }

  const exportPath = path.join(__dirname, "..", "prisma", "db_export.json");
  if (fs.existsSync(exportPath)) {
    await importFromExportJson(exportPath);
  } else {
    await seedDefaults();
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
