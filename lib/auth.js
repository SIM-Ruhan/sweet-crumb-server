import { betterAuth } from 'better-auth';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';
import { APIError, createAuthMiddleware } from 'better-auth/api';
import { jwt } from 'better-auth/plugins';
import { MongoClient } from 'mongodb';

const client = new MongoClient(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017');
const admins = (process.env.ADMIN_EMAILS || '').toLowerCase().split(',').map((s) => s.trim()).filter(Boolean);
const google = process.env.GOOGLE_CLIENT_ID && {
  google: { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET },
};

export const auth = betterAuth({
  database: mongodbAdapter(client.db(process.env.DB_NAME || 'bakery')),
  emailAndPassword: { enabled: true, minPasswordLength: 8 },
  socialProviders: google || {},
  user: { additionalFields: { role: { type: 'string', defaultValue: 'user', input: false } } },
  hooks: {
    // Admin emails must prove ownership with Google, so nobody can claim them with a password
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === '/sign-up/email' && admins.includes(String(ctx.body?.email).toLowerCase())) {
        throw new APIError('FORBIDDEN', { message: 'Please use "Continue with Google" for this email' });
      }
    }),
  },
  plugins: [jwt()],
});
