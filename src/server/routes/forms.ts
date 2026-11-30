import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { context } from '@devvit/web/server';
import { setCommunityThreshold } from '../community/progress.js';

type FormBody = {
  results?: Record<string, unknown>;
};

export const forms = new Hono();

forms.post('/example-submit', async (c) => {
  return c.json<UiResponse>({ showToast: 'Form received' }, 200);
});

forms.post('/threshold-submit', async (c) => {
  try {
    const body = await c.req.json<FormBody>();
    const threshold = Number(body.results?.threshold);
    if (!Number.isFinite(threshold)) {
      return c.json<UiResponse>(
        { showToast: 'Enter a valid threshold number.' },
        400
      );
    }
    const subredditId = context.subredditId;
    if (!subredditId) {
      return c.json<UiResponse>({ showToast: 'Missing subreddit context.' }, 400);
    }
    await setCommunityThreshold(subredditId, threshold);
    return c.json<UiResponse>(
      {
        showToast: `Reality Signal threshold set to ${Math.floor(threshold)}.`,
      },
      200
    );
  } catch (error) {
    console.error('threshold form error', error);
    return c.json<UiResponse>({ showToast: 'Failed to update threshold.' }, 400);
  }
});
