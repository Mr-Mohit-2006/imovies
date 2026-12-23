export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(Number(amount) || 0);
}

export function formatDuration(mins) {
  const m = Number(mins) || 0;
  const hrs = Math.floor(m / 60);
  const rem = m % 60;
  return hrs > 0 ? `${hrs}h ${rem}m` : `${rem}m`;
}

export function formatShowDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short'
  });
}

export function getDatePillParts(dateStr) {
  if (!dateStr) return { day: '', date: '', month: '' };
  const [y, m, d] = dateStr.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const isToday = dateObj.getTime() === today.getTime();
  return {
    day: isToday ? 'Today' : dateObj.toLocaleDateString('en-IN', { weekday: 'short' }),
    date: String(d).padStart(2, '0'),
    month: dateObj.toLocaleDateString('en-IN', { month: 'short' })
  };
}

export function formatTime12h(time24) {
  if (!time24) return '';
  const [hh, mm] = String(time24).split(':').map(Number);
  const period = hh >= 12 ? 'PM' : 'AM';
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${h12}:${String(mm).padStart(2, '0')} ${period}`;
}

export function formatVotes(count) {
  const n = Number(count) || 0;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n);
}

export function getSeatTier(rowIndex, totalRows) {
  const vipRows = Math.max(1, Math.floor(totalRows * 0.2));
  const silverRows = Math.max(2, Math.floor(totalRows * 0.35));
  if (rowIndex >= totalRows - vipRows) return 'vip';
  if (rowIndex < silverRows) return 'silver';
  return 'gold';
}

export const ROW_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
