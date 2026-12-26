/**
 * Script to make a user admin
 * Usage: tsx scripts/make-admin.ts <email>
 * Example: tsx scripts/make-admin.ts admin@mowel.ai
 */

import { prisma } from "../lib/prisma";

async function makeAdmin(email: string) {
  try {
    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, name: true, isAdmin: true },
    });

    if (!user) {
      console.error(`❌ User with email "${email}" not found`);
      console.log("\n💡 Tip: Make sure the user has signed up first");
      process.exit(1);
    }

    if (user.isAdmin) {
      console.log(`ℹ️  User "${user.email}" is already an admin`);
      process.exit(0);
    }

    // Update user to admin
    await prisma.user.update({
      where: { email },
      data: { isAdmin: true },
    });

    console.log(`✅ Successfully made "${user.email}" an admin!`);
    console.log(`\nUser Details:`);
    console.log(`  - Name: ${user.name || "(no name)"}`);
    console.log(`  - Email: ${user.email}`);
    console.log(`  - Admin: Yes`);
    console.log(`\n🎉 You can now access the admin panel at /admin`);
  } catch (error) {
    console.error("❌ Error making user admin:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Get email from command line argument
const email = process.argv[2];

if (!email) {
  console.error("❌ Please provide an email address");
  console.log("\nUsage: tsx scripts/make-admin.ts <email>");
  console.log("Example: tsx scripts/make-admin.ts admin@mowel.ai");
  process.exit(1);
}

makeAdmin(email);
