export type EventStatus = 'LIVE' | 'UPCOMING' | 'PAST';

export interface ConventionEvent {
  id: string;
  title: string;
  dateRange: string;
  timeRange: string;
  startDate: string;
  endDate: string;
  venue: string;
  city: string;
  status: EventStatus;
  posterUrl: string;
  boothCount: number;
  savedBoothsCount?: number;
}

export type ExhibitorCategory =
  | 'Stickers & Prints'
  | 'Zines & Comics'
  | 'Charms & Keychains'
  | 'Ceramics & Crafts';

export interface Exhibitor {
  id: string;
  name: string;
  handle: string;
  boothCode: string;
  eventId: string;
  eventName: string;
  category: ExhibitorCategory;
  tags: string[];
  bannerUrl?: string;
  bio: string;
  isBookmarked: boolean;
}