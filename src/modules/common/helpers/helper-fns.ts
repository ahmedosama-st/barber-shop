import dayjs from 'dayjs';

type TimeUnit = 'h' | 'm' | 's' | 'd';
type TimeString = `${number}${TimeUnit}`;

export function ms(time: TimeString): number {
  const unit = time.slice(-1) as TimeUnit;
  const value = parseInt(time.slice(0, -1), 10);

  const conversion: Record<TimeUnit, number> = {
    d: 86400000,
    h: 3600000,
    m: 60000,
    s: 1000,
  };

  return value * (conversion[unit] || 0);
}

export const formatDuration = (totalMinutes: number): string => {
  const duration = dayjs.duration(totalMinutes, 'minutes');
  const hours = duration.hours();
  const minutes = duration.minutes();

  return [
    hours > 0 ? `${hours} hour${hours > 1 ? 's' : ''}` : '',
    minutes > 0 ? `${minutes} minute${minutes > 1 ? 's' : ''}` : '',
  ]
    .filter(Boolean)
    .join(' ');
};
