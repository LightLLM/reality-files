import { context, reddit, redis } from '@devvit/web/server';
import { selectDailyCase } from '../content/daily.js';
import { dailyPostKey } from '../persistence/keys.js';

export async function createPost(options?: { force?: boolean }) {
  const selection = selectDailyCase();
  const subredditId = context.subredditId;
  if (!subredditId) {
    throw new Error('subredditId missing from context');
  }

  const postKey = dailyPostKey(subredditId, selection.dateKey);
  if (!options?.force) {
    const existing = await redis.get(postKey);
    if (existing) {
      return { id: existing, reused: true as const };
    }
  }

  const title =
    selection.status === 'active'
      ? `PARADOX #${String(selection.privateCase.episode).padStart(3, '0')}: ${selection.privateCase.title}`
      : selection.status === 'season-complete'
        ? 'PARADOX: Season Archive — Reality Files'
        : 'PARADOX: Reality Files — Launch Pending';

  const post = await reddit.submitCustomPost({
    title,
    textFallback: {
      text:
        selection.status === 'active'
          ? `${selection.privateCase.intro}\n\nOpen the interactive post to investigate.`
          : 'PARADOX: Reality Files — open to view archive status.',
    },
  });

  await redis.set(postKey, post.id);
  return { id: post.id, reused: false as const };
}
