export function dailyCaseKey(subredditId: string, dateKey: string): string {
  return `daily:${subredditId}:${dateKey}:case`;
}

export function dailyPostKey(subredditId: string, dateKey: string): string {
  return `daily:${subredditId}:${dateKey}:post`;
}

export function communityKey(subredditId: string, dateKey: string): string {
  return `daily:${subredditId}:${dateKey}:community`;
}

export function contributorsKey(subredditId: string, dateKey: string): string {
  return `daily:${subredditId}:${dateKey}:contributors`;
}

export function playerKey(subredditId: string, userId: string): string {
  return `player:${subredditId}:${userId}:profile`;
}

export function sessionKey(
  subredditId: string,
  dateKey: string,
  userId: string
): string {
  return `session:${subredditId}:${dateKey}:${userId}`;
}

export function resultKey(
  subredditId: string,
  dateKey: string,
  userId: string
): string {
  return `result:${subredditId}:${dateKey}:${userId}`;
}

export function configKey(subredditId: string): string {
  return `config:${subredditId}:mod`;
}
