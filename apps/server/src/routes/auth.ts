import { Elysia, t } from 'elysia';
import { WorkOS } from '@workos-inc/node';
import { config } from '../config/index.js';
import { db } from '../db/index.js';

const workos = new WorkOS(config.workos.apiKey);

export const authRoutes = new Elysia({ prefix: '/auth' })
  .get('/login', async ({ query, set }) => {
    const authorizationUrl = workos.userManagement.getAuthorizationUrl({
      provider: 'authkit',
      clientId: config.workos.clientId,
      redirectUri: config.workos.redirectUri,
    });

    set.redirect = authorizationUrl;
  })
  .get('/callback', async ({ query }) => {
    const { code } = query;

    if (!code) {
      throw new Error('No authorization code provided');
    }

    // Exchange code for user profile
    const { user } = await workos.userManagement.authenticateWithCode({
      code: code as string,
      clientId: config.workos.clientId,
    });

    // Create or update user in database
    const dbUser = await db.user.upsert({
      where: { email: user.email },
      create: {
        email: user.email,
        name: user.firstName && user.lastName
          ? `${user.firstName} ${user.lastName}`
          : user.email.split('@')[0],
        avatarUrl: user.profilePictureUrl,
      },
      update: {
        name: user.firstName && user.lastName
          ? `${user.firstName} ${user.lastName}`
          : undefined,
        avatarUrl: user.profilePictureUrl,
      },
    });

    return {
      success: true,
      data: {
        user: dbUser,
        accessToken: user.id, // In production, generate proper JWT
      },
    };
  })
  .get('/me', async ({ headers }) => {
    const authHeader = headers.authorization;

    if (!authHeader) {
      throw new Error('No authorization header');
    }

    const token = authHeader.replace('Bearer ', '');

    // In production, verify JWT and extract user ID
    // For now, assuming token is the user ID
    const user = await db.user.findUnique({
      where: { id: token },
    });

    if (!user) {
      throw new Error('User not found');
    }

    return {
      success: true,
      data: user,
    };
  })
  .post('/logout', async () => {
    // Handle logout logic (invalidate tokens, etc.)
    return {
      success: true,
      message: 'Logged out successfully',
    };
  });
