export type BarberStatsResponse = Record<
  string,
  {
    bookings:
      | {
          totalBookings: number;
          completedBookings: number;
          cancelledBookings: number;
          completedToCancelledRatio: number;
        }
      | NonNullable<unknown>;
    ratings:
      | {
          topRating: number;
          topComment: string;
          averageRating: number;
          lowestRating: number;
          lowestComment: string;
        }
      | NonNullable<unknown>;
    revenue: number;
  }
>;
