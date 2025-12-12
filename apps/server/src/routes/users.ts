import { Elysia } from 'elysia';
import { db } from '../db/index.js';
import { schemas } from '@ankkrida/shared';

export const userRoutes = new Elysia({ prefix: '/users' })
  .post('/', async ({ body }) => {
    const validated = schemas.createUser.parse(body);

    // Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { email: validated.email },
    });

    if (existingUser) {
      return {
        success: true,
        data: existingUser,
      };
    }

    // Create new user
    const user = await db.user.create({
      data: validated,
    });

    return {
      success: true,
      data: user,
    };
  })
  .get('/:id', async ({ params }) => {
    const user = await db.user.findUnique({
      where: { id: params.id },
    });

    if (!user) {
      throw new Error('User not found');
    }

    return {
      success: true,
      data: user,
    };
  })
  .patch('/:id', async ({ params, body }) => {
    const validated = schemas.updateUser.parse(body);

    const user = await db.user.update({
      where: { id: params.id },
      data: validated,
    });

    return {
      success: true,
      data: user,
    };
  });
