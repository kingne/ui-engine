export function durationLabel(elapsed: number) {
  const days = Math.floor(elapsed / 86400);
  const hours = Math.floor(elapsed / 3600) % 24;
  const minutes = Math.floor(elapsed / 60) % 60;
  const seconds = elapsed % 60;
  const parts = [];
  if (days) parts.push(`${days} 天`);
  if (hours) parts.push(`${hours} 小时`);
  if (minutes) parts.push(`${minutes} 分钟`);
  if (seconds || !elapsed) parts.push(`${seconds} 秒`);
  return `共 ${parts.join(' ')}`;
}
