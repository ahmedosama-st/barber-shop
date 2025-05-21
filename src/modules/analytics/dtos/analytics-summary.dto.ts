export class AnalyticsSummaryDto {
  // Customer Metrics
  totalCustomers: number;
  totalBarbers: number;
  totalOwners: number;
  totalManagers: number;
  newCustomersInPeriod: number;
  activeCustomersInPeriod: number;

  // Barber Performance
  barberStats: {
    barberId: string;
    completed: number;
    cancelled: number;
  }[];
  topBarberByRevenue: {
    barberId: string;
    revenue: number;
  };

  // Booking Metrics
  totalBookings: number;
  completedBookings: number;
  cancelledBookings: number;
  userCancelledBookings: number;
  barberCancelledBookings: number;

  // Revenue Metrics
  grossRevenue: number;
  revenueByService: {
    name: string;
    amount: number;
  }[];
  averageOrderValue: number;

  // Service Popularity
  topServices: {
    name: string;
    count: number;
  }[];

  // Ratings
  averageRating: number;
  totalReviews: number;
  ratingDistribution: {
    rating: 'positive' | 'neutral' | 'negative';
    count: number;
  }[];

  // Operational Efficiency
  avgLeadTimeDays: number;
  peakHours: {
    hour: string;
    count: number;
  }[];
  utilizationRate: number;
}
