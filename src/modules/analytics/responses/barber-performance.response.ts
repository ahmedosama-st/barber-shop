type BarberPerformance = {
  barberId: string;
  barberName: string;
  bookings: {
    total: number;
    completed: number;
    cancelled: number;
    completedToCancelledRatio: string;
  };
  revenue: number;
  ratings: {
    average: number;
    top: number;
    totalReviews: number;
  };
  topService: {
    name: string;
    count: number;
  };
};

export type BarberPerformanceResponse = BarberPerformance | BarberPerformance[];
