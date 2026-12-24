// The live address. Vercel sets this variable by itself and it follows a custom domain when one is added.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const siteUrl = host ? `https://${host}` : 'http://localhost:3000';
