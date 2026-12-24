import { prisma } from "../lib/prisma";

export async function seedProviders() {
  console.log("🌱 Seeding providers...");

  const providers = [
    {
      name: "OpenAI",
      displayName: "OpenAI",
      slug: "openai",
      description: "Leading AI research company behind GPT models",
      website: "https://openai.com",
      logoUrl: "/providers/openai.svg",
      apiBaseUrl: "https://api.openai.com",
      isActive: true,
      isAvailable: true,
    },
    {
      name: "Anthropic",
      displayName: "Anthropic",
      slug: "anthropic",
      description: "AI safety company behind Claude models",
      website: "https://anthropic.com",
      logoUrl: "/providers/anthropic.svg",
      apiBaseUrl: "https://api.anthropic.com",
      isActive: true,
      isAvailable: true,
    },
    {
      name: "Google",
      displayName: "Google AI",
      slug: "google",
      description: "Google's AI division behind Gemini models",
      website: "https://ai.google.dev",
      logoUrl: "/providers/gemini.svg",
      apiBaseUrl: "https://generativelanguage.googleapis.com",
      isActive: true,
      isAvailable: true,
    },
    {
      name: "DeepSeek",
      displayName: "DeepSeek",
      slug: "deepseek",
      description: "Chinese AI company with efficient reasoning models",
      website: "https://deepseek.com",
      logoUrl: "/providers/deepseek.svg",
      apiBaseUrl: "https://api.deepseek.com",
      isActive: true,
      isAvailable: true,
    },
  ];

  for (const provider of providers) {
    await prisma.provider.upsert({
      where: { slug: provider.slug },
      update: provider,
      create: provider,
    });
  }

  const count = await prisma.provider.count();
  console.log(`✅ Seeded ${count} providers`);

  return { count };
}

// Allow standalone execution
if (require.main === module) {
  seedProviders()
    .catch((e) => {
      console.error(e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
