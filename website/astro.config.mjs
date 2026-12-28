import { defineConfig } from "astro/config";

// Vercel sets this to the production domain, so share links follow a custom domain.
const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export default defineConfig({
  site: domain ? `https://${domain}` : "http://localhost:4321",
});
