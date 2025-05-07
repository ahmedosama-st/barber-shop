export enum BookingStatusEnum {
  Confirmed = 'Confirmed',
  Cancelled = 'Cancelled',
  Completed = 'Completed',
}

export function isValidTransition(
  from: BookingStatusEnum,
  to: BookingStatusEnum,
): boolean {
  const transitions = {
    [BookingStatusEnum.Confirmed]: [
      BookingStatusEnum.Completed,
      BookingStatusEnum.Cancelled,
    ],
    [BookingStatusEnum.Completed]: [],
    [BookingStatusEnum.Cancelled]: [],
  };
  return transitions[from]?.includes(to) ?? false;
}
