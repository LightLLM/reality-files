import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { context } from '@devvit/web/server';
import { getCommunityThreshold } from '../community/progress.js';
import { createPost } from '../core/post.js';

export const menu = new Hono();

menu.post('/post-create', async (c) => {
  try {
    const post = await createPost();
    return c.json<UiResponse>(
      {
        navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}`,
        showToast: post.reused
          ? 'Today’s PARADOX post already exists — opening it.'
          : 'PARADOX daily post created.',
      },
      200
    );
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    return c.json<UiResponse>({ showToast: 'Failed to create post' }, 400);
  }
});

menu.post('/force-post', async (c) => {
  try {
    const post = await createPost({ force: true });
    return c.json<UiResponse>(
      {
        navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}`,
        showToast: 'Forced a new PARADOX post for today.',
      },
      200
    );
  } catch (error) {
    console.error(`Error force-creating post: ${error}`);
    return c.json<UiResponse>({ showToast: 'Failed to force-create post' }, 400);
  }
});

menu.post('/config-threshold', async (c) => {
  return c.json<UiResponse>(
    {
      showForm: {
        name: 'thresholdForm',
        form: {
          title: 'Reality Signal Threshold',
          description:
            'Number of unique investigators required to unlock today’s supplemental clue.',
          fields: [
            {
              name: 'threshold',
              label: 'Investigator threshold',
              type: 'number',
              defaultValue: await getCommunityThreshold(context.subredditId ?? 'unknown'),
            },
          ],
        },
      },
    },
    200
  );
});

menu.post('/example-form', async (c) => {
  return c.json<UiResponse>(
    {
      showForm: {
        name: 'exampleForm',
        form: {
          title: 'Example form',
          fields: [{ name: 'message', label: 'Message', type: 'string' }],
        },
      },
    },
    200
  );
});
