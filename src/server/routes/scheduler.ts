import { Hono } from 'hono';
import type { TaskResponse } from '@devvit/web/server';
import { createPost } from '../core/post.js';

export const schedulerRoutes = new Hono();

schedulerRoutes.post('/daily-post', async (c) => {
  try {
    const post = await createPost();
    console.log(
      `Daily PARADOX post ${post.reused ? 'reused' : 'created'}: ${post.id}`
    );
    return c.json<TaskResponse>({}, 200);
  } catch (error) {
    console.error('Daily post scheduler failed', error);
    return c.json<TaskResponse>({}, 500);
  }
});
