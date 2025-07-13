export enum BookingStatusEnum {
  Confirmed = 'Confirmed',
  Cancelled = 'Cancelled',
  Completed = 'Completed',
  Pending = 'Pending',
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
    [BookingStatusEnum.Pending]: [
      BookingStatusEnum.Confirmed,
      BookingStatusEnum.Cancelled,
    ],
    [BookingStatusEnum.Completed]: [],
    [BookingStatusEnum.Cancelled]: [],
  };
  return transitions[from]?.includes(to) ?? false;
}
