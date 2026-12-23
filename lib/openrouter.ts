/**
 * OpenRouter SDK Client
 * Singleton pattern untuk development (HMR safe)
 */

import { OpenRouter } from "@openrouter/sdk";

const globalForOpenRouter = globalThis as unknown as {
  openRouter: OpenRouter | undefined;
};

/**
 * Create a new OpenRouter client instance.
 * Optional apiKey override useful for BYOK (Bring Your Own Key).
 */
export function createOpenRouterClient(apiKey?: string): OpenRouter {
  const key = apiKey ?? process.env.OPENROUTER_API_KEY;

  if (!key) {
    throw new Error("Missing environment variable: OPENROUTER_API_KEY");
  }

  return new OpenRouter({
    apiKey: key,
    httpReferer: process.env.NEXT_PUBLIC_APP_URL as string,
    appTitle: "Mowel AI",
  });
}

/**
 * Get the shared OpenRouter client singleton using OPENROUTER_API_KEY.
 * Initialized lazily so imports don't fail at build time when env is absent.
 */
export function getOpenRouter(): OpenRouter {
  if (!globalForOpenRouter.openRouter) {
    globalForOpenRouter.openRouter = createOpenRouterClient();
  }
  return globalForOpenRouter.openRouter;
}

export default getOpenRouter;
