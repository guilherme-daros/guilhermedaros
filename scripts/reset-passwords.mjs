import "dotenv/config";
import bcrypt from "bcryptjs";
import pg from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function resetPasswords() {
  const users = await prisma.user.findMany();
  for (const user of users) {
    const fallbackPassword = `${user.username}1234`;
    const newHash = await bcrypt.hash(fallbackPassword, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: { password_hash: newHash },
    });
    console.log(`Reset password for ${user.username}`);
  }
}

resetPasswords()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
