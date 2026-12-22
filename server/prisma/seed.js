import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient, ReadingSlot } from '@prisma/client';

const prisma = new PrismaClient();
const demoEmail = 'demo@sweety.local';

async function main() {
  const passwordHash = await bcrypt.hash('DemoPass123!', 12);
  const user = await prisma.user.upsert({
    where: { email: demoEmail },
    update: { name: 'Demo Patient', passwordHash },
    create: { name: 'Demo Patient', email: demoEmail, passwordHash }
  });
  await prisma.reading.deleteMany({ where: { userId: user.id } });
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  await prisma.reading.createMany({
    data: [
      { userId: user.id, date: today, slot: ReadingSlot.MORNING, value: 108 },
      { userId: user.id, date: today, slot: ReadingSlot.AFTER_LUNCH, value: 142 },
      { userId: user.id, date: yesterday, slot: ReadingSlot.MORNING, value: 101 },
      { userId: user.id, date: yesterday, slot: ReadingSlot.AFTER_DINNER, value: 129 }
    ]
  });
  console.log(`Seeded ${demoEmail} / DemoPass123!`);
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
