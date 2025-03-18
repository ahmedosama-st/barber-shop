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
