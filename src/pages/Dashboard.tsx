import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  Bookmark,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Home,
  LogOut,
  Search,
  Sparkles,
  Ticket,
  X,
} from 'lucide-react';
import type {
  ConventionEvent,
  Exhibitor,
  ExhibitorCategory,
} from '../types/DashboardTypes';
import { supabase } from '../lib/supabase';

import pip_mascot from '../assets/pip.svg';
import home_outline from '../assets/home_outline.svg';
import events_outline from '../assets/events_outline.svg';
import bookmark_outline from '../assets/bookmark_outline.svg';
import logout_outline from '../assets/logout_outline.svg';

import NextUpTicket from '../components/NextUpTicket';

interface ExploreDashboardProps {
  initialEvents: ConventionEvent[];
  initialExhibitors: Exhibitor[];
  nextUpEvent?: ConventionEvent;
  username?: string;
}

interface ExhibitorAlert {
  id: string;
  exhibitorId: string;
  exhibitorName: string;
  boothCode: string;
  eventId: string;
  eventTitle: string;
  eventDateRange: string;
}

const CATEGORIES: ('All' | ExhibitorCategory)[] = [
  'All',
  'Stickers & Prints',
  'Zines & Comics',
  'Charms & Keychains',
  'Ceramics & Crafts',
];

export default function ExploreDashboard({
  initialEvents,
  initialExhibitors,
  nextUpEvent,
  username,
}: ExploreDashboardProps) {
  const [activeNav, setActiveNav] = useState<'home' | 'events' | 'favorites'>(
    'home'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<
    'All' | ExhibitorCategory
  >('All');
  const [exhibitors, setExhibitors] = useState<Exhibitor[]>(initialExhibitors);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [nextUpOpen, setNextUpOpen] = useState(false);
  const [dismissedAlertIds, setDismissedAlertIds] = useState<string[]>([]);

  const eventsScrollRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(event.target as Node)
      ) {
        setNotificationsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleNavChange = (tab: 'home' | 'events' | 'favorites') => {
    setActiveNav(tab);
    setNextUpOpen(false);
    if (tab !== 'home') {
      setSelectedEventId(null);
    }
  };

  const scrollEvents = (direction: 'left' | 'right') => {
    if (!eventsScrollRef.current) return;
    const offset = direction === 'left' ? -320 : 320;
    eventsScrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  const toggleBookmark = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setExhibitors((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isBookmarked: !item.isBookmarked } : item
      )
    );
  };

  const { currentEvents, upcomingEvents } = useMemo(() => {
    const now = new Date();
    const oneWeekFromNow = new Date();
    oneWeekFromNow.setDate(now.getDate() + 7);

    const current: ConventionEvent[] = [];
    const upcoming: ConventionEvent[] = [];

    for (const ev of initialEvents) {
      if (ev.startDate) {
        const start = new Date(ev.startDate);
        const isWithinOneWeek = start <= oneWeekFromNow;

        if (isWithinOneWeek && ev.status !== 'UPCOMING') {
          current.push(ev);
        } else {
          upcoming.push(ev);
        }
      } else if (ev.status === 'LIVE') {
        current.push(ev);
      } else {
        upcoming.push(ev);
      }
    }

    return { currentEvents: current, upcomingEvents: upcoming };
  }, [initialEvents]);

  const upcomingExhibitorAlerts = useMemo<ExhibitorAlert[]>(() => {
    const bookmarked = exhibitors.filter((ex) => ex.isBookmarked);
    const alerts: ExhibitorAlert[] = [];

    for (const ex of bookmarked) {
      const matchedUpcomingEvents = upcomingEvents.filter(
        (ev) => ev.id === ex.eventId || ev.title === ex.eventName
      );

      for (const ev of matchedUpcomingEvents) {
        alerts.push({
          id: `${ex.id}-${ev.id}`,
          exhibitorId: ex.id,
          exhibitorName: ex.name,
          boothCode: ex.boothCode,
          eventId: ev.id,
          eventTitle: ev.title,
          eventDateRange: ev.dateRange,
        });
      }
    }

    return alerts;
  }, [exhibitors, upcomingEvents]);

  const activeAlerts = upcomingExhibitorAlerts.filter(
    (alert) => !dismissedAlertIds.includes(alert.id)
  );

  const filteredExhibitors = useMemo(() => {
    return exhibitors.filter((ex) => {
      if (activeNav === 'favorites' && !ex.isBookmarked) return false;
      if (selectedEventId && ex.eventId !== selectedEventId) return false;
      if (selectedCategory !== 'All' && ex.category !== selectedCategory)
        return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          ex.name.toLowerCase().includes(q) ||
          ex.handle.toLowerCase().includes(q) ||
          ex.boothCode.toLowerCase().includes(q) ||
          ex.tags.some((t) => t.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [exhibitors, activeNav, selectedEventId, selectedCategory, searchQuery]);

  const selectedEvent = initialEvents.find((ev) => ev.id === selectedEventId);
  const savedCount = exhibitors.filter((e) => e.isBookmarked).length;

  const displayHandle = useMemo(() => {
    const cleaned = (username || 'explorer').trim().replace(/^@+/, '');
    return `@${cleaned || 'explorer'}`;
  }, [username]);

  const initials = useMemo(() => {
    const letters = displayHandle.replace(/^@+/, '').slice(0, 2).toUpperCase();
    return letters || 'EX';
  }, [displayHandle]);

  return (
    <div className="flex min-h-screen bg-[#F6F9FC] text-[#092545]">
      {/* DESKTOP LEFT SIDEBAR */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-slate-200/80 bg-white px-4 py-5 md:flex">
        {/* Brand Lockup: [pip] + explore */}
        <div className="mb-7 flex items-center gap-2.5 px-2">
          <div className="flex h-10 w-10 items-center justify-center overflow-hidden">
            <img
              src={pip_mascot}
              alt="Explore mascot with binoculars"
              className="h-10 w-10 shrink-0 object-contain"
            />
          </div>
          <span className="font-['Kodchasan'] text-xl font-bold tracking-tight text-[#092545]">
            explore
          </span>
        </div>

        {/* Primary Nav */}
        <nav className="space-y-1">
          <SidebarLink
            icon={
              <img
                src={home_outline}
                alt="Home"
                className="h-4 w-4 object-contain"
              />
            }
            label="Home"
            active={activeNav === 'home'}
            onClick={() => handleNavChange('home')}
          />
          <SidebarLink
            icon={
              <img
                src={events_outline}
                alt="Events"
                className="h-4 w-4 object-contain"
              />
            }
            label="Events"
            active={activeNav === 'events'}
            onClick={() => handleNavChange('events')}
          />
          <SidebarLink
            icon={
              <img
                src={bookmark_outline}
                alt="Favorites"
                className="h-4 w-4 object-contain"
              />
            }
            label="Favorites"
            active={activeNav === 'favorites'}
            badge={savedCount}
            onClick={() => handleNavChange('favorites')}
          />
        </nav>

        {/* Next Up Ticket Cards (Desktop Sidebar) */}
        {nextUpEvent && (
          <div className="mt-7">
            <p className="mb-3 px-1 font-['Montserrat'] text-[22px] font-bold tracking-tight text-[#0F172A]">
              Next Up
            </p>
            <div className="space-y-3.5">
              {initialEvents.slice(0, 2).map((ev) => (
                <NextUpTicket
                  key={ev.id}
                  event={ev}
                  onSelect={() => {
                    setActiveNav('home');
                    setSelectedEventId(ev.id);
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Bottom Logout */}
        <div className="mt-auto border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={() => supabase.auth.signOut()}
            className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
          >
            <img
              src={logout_outline}
              alt="Logout"
              className="h-4 w-4 object-contain"
            />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT SHELL */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* TOP UTILITY BAR */}
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 px-4 py-3 backdrop-blur md:px-6 md:py-0">
          <div className="flex flex-wrap items-center justify-between gap-3 md:h-16 md:flex-nowrap">
            {/* Mobile Brand Lockup */}
            <div className="flex items-center gap-2 md:hidden">
              <img
                src={pip_mascot}
                alt="Explore mascot with binoculars"
                className="h-8 w-8 shrink-0 object-contain"
              />
              <span className="font-['Kodchasan'] text-lg font-bold tracking-tight text-[#092545]">
                explore
              </span>
            </div>

            {/* Next Up (Mobile), Bell, & Profile */}
            <div
              ref={notificationsRef}
              className="relative flex items-center gap-2 md:order-2 sm:gap-2.5"
            >
              {nextUpEvent && (
                <button
                  type="button"
                  aria-label="Next Up tickets"
                  aria-expanded={nextUpOpen}
                  onClick={() => {
                    setNextUpOpen(true);
                    setNotificationsOpen(false);
                  }}
                  className="relative flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-[#092545] transition hover:bg-slate-50 md:hidden"
                >
                  <Ticket className="h-4 w-4 text-sky-600" />
                  <span>Next Up</span>
                </button>
              )}

              <button
                type="button"
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
                onClick={() => {
                  setNotificationsOpen((prev) => !prev);
                  setNextUpOpen(false);
                }}
                className="relative cursor-pointer rounded-full border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-50"
              >
                <Bell className="h-4 w-4" />
                {activeAlerts.length > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-sky-500" />
                )}
              </button>

              {notificationsOpen && (
                <div className="fixed inset-x-4 top-16 z-40 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-88">
                  <div className="mb-2.5 flex items-center justify-between border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-1.5">
                      <Sparkles className="h-4 w-4 text-sky-500" />
                      <h3 className="font-['Montserrat'] text-sm font-bold text-[#092545]">
                        Upcoming Exhibitor Alerts
                      </h3>
                    </div>

                    {activeAlerts.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          setDismissedAlertIds((prev) => [
                            ...prev,
                            ...activeAlerts.map((a) => a.id),
                          ])
                        }
                        className="cursor-pointer text-[11px] font-semibold text-sky-600 hover:text-sky-700"
                      >
                        Clear all
                      </button>
                    )}
                  </div>

                  {activeAlerts.length === 0 ? (
                    <p className="py-5 text-center text-xs text-slate-500">
                      No upcoming event alerts for your bookmarked exhibitors
                      right now.
                    </p>
                  ) : (
                    <ul className="max-h-72 space-y-2 overflow-y-auto">
                      {activeAlerts.map((alert) => (
                        <li
                          key={alert.id}
                          onClick={() => {
                            setActiveNav('events');
                            setNotificationsOpen(false);
                          }}
                          className="cursor-pointer rounded-xl border border-slate-100 bg-slate-50/80 p-2.5 transition hover:border-sky-200 hover:bg-sky-50/60"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs leading-relaxed text-[#092545]">
                              Your favorite exhibitor{' '}
                              <span className="font-bold">
                                {alert.exhibitorName}
                              </span>{' '}
                              (Booth {alert.boothCode}) will be at upcoming
                              event{' '}
                              <span className="font-bold text-sky-700">
                                {alert.eventTitle}
                              </span>
                              .
                            </p>
                            <button
                              type="button"
                              aria-label="Dismiss notification"
                              onClick={(e) => {
                                e.stopPropagation();
                                setDismissedAlertIds((prev) => [
                                  ...prev,
                                  alert.id,
                                ]);
                              }}
                              className="shrink-0 cursor-pointer rounded-md p-0.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-600"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <p className="mt-1 text-[11px] font-medium text-slate-500">
                            {alert.eventDateRange}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              <button
                type="button"
                className="flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1.5 pr-3 text-sm font-medium text-[#092545] transition hover:bg-slate-50"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-sky-100 text-xs font-bold text-[#092545]">
                  {initials}
                </div>
                <span className="hidden sm:inline">{displayHandle}</span>
              </button>
            </div>

            {/* Search Bar */}
            <div className="relative order-3 w-full md:order-1 md:max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search booths, artists, stickers, or events..."
                className="w-full rounded-full border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-sm text-[#092545] placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </header>

        {/* NETFLIX-STYLE FULL-SCREEN MOBILE NEXT UP OVERLAY */}
        {nextUpOpen && nextUpEvent && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Next Up"
            className="fixed inset-0 z-50 flex flex-col bg-[#F6F9FC] md:hidden"
          >
            <div className="flex items-center justify-between border-b border-slate-200/80 bg-white px-4 py-3.5">
              <div className="flex items-center gap-2">
                <Ticket className="h-4 w-4 text-sky-600" />
                <h2 className="font-['Montserrat'] text-base font-bold text-[#0F172A]">
                  Next Up
                </h2>
              </div>

              <button
                type="button"
                aria-label="Close Next Up"
                onClick={() => setNextUpOpen(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              <p className="text-xs font-medium text-slate-500">
                Tap a pass to filter booths for that event.
              </p>

              <div className="space-y-2.5">
                {initialEvents.slice(0, 3).map((ev) => (
                  <div
                    key={ev.id}
                    onClick={() => {
                      setActiveNav('home');
                      setSelectedEventId(ev.id);
                      setNextUpOpen(false);
                    }}
                    className="flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-200/90 bg-white p-2.5 shadow-xs transition active:scale-[0.99]"
                  >
                    <div className="h-16 w-12 shrink-0 overflow-hidden rounded-lg bg-[#182738]">
                      <img
                        src={ev.posterUrl}
                        alt={ev.title}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate font-['Montserrat'] text-sm font-bold text-[#092545]">
                        {ev.title}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {ev.venue}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] font-medium text-sky-700">
                        {ev.dateRange}
                        {ev.timeRange ? ` • ${ev.timeRange}` : ''}
                      </p>
                    </div>

                    <span className="shrink-0 rounded-full bg-sky-50 px-2.5 py-1 text-[11px] font-semibold text-[#092545]">
                      Pass
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* DASHBOARD BODY */}
        <main className="mx-auto w-full max-w-7xl space-y-6 p-4 pb-24 sm:p-6 sm:pb-24 md:space-y-8 md:pb-8">
          {/* SECTION 1: CURRENT EVENTS (Within 1 week, shown on Home only) */}
          {activeNav === 'home' && (
            <section>
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="font-['Montserrat'] text-base font-bold text-[#092545] sm:text-lg">
                  Current Events
                </h2>

                <div className="flex items-center gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    onClick={() => scrollEvents('left')}
                    aria-label="Scroll events left"
                    className="cursor-pointer rounded-full border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollEvents('right')}
                    aria-label="Scroll events right"
                    className="cursor-pointer rounded-full border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-xs sm:p-4">
                {currentEvents.length === 0 ? (
                  <p className="py-6 text-center text-sm text-slate-500">
                    No events happening within the next 7 days. Check the Events
                    tab for upcoming cons!
                  </p>
                ) : (
                  <div
                    ref={eventsScrollRef}
                    className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-1 [scrollbar-width:none] sm:gap-4 [&::-webkit-scrollbar]:hidden"
                  >
                    {currentEvents.map((ev) => {
                      const isSelected = selectedEventId === ev.id;
                      return (
                        <div
                          key={ev.id}
                          onClick={() =>
                            setSelectedEventId(isSelected ? null : ev.id)
                          }
                          className={`group flex w-[300px] shrink-0 snap-start cursor-pointer overflow-hidden rounded-xl border transition sm:w-[355px] ${
                            isSelected
                              ? 'border-sky-500 bg-sky-50/50 ring-2 ring-sky-200'
                              : 'border-slate-200 bg-white hover:border-sky-300'
                          }`}
                        >
                          <div className="h-[172px] w-[132px] shrink-0 overflow-hidden bg-slate-100 sm:h-[202px] sm:w-[155px]">
                            <img
                              src={ev.posterUrl}
                              alt={ev.title}
                              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                            />
                          </div>

                          <div className="flex flex-1 flex-col justify-between p-3 sm:p-3.5">
                            <div>
                              <span className="inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                                {ev.status}
                              </span>
                              <h3 className="mt-1.5 line-clamp-2 font-['Montserrat'] text-sm font-bold leading-snug text-[#092545] sm:mt-2 sm:text-base">
                                {ev.title}
                              </h3>
                              <p className="mt-1 text-xs font-medium text-slate-600 sm:mt-1.5">
                                {ev.dateRange}
                              </p>
                              <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-400 sm:text-xs">
                                {ev.venue}
                              </p>
                            </div>

                            <div className="flex items-center justify-between pt-2 text-xs font-semibold text-sky-600">
                              <span>{ev.boothCount} booths</span>
                              <span>
                                {isSelected ? 'Filtering ✓' : 'Filter →'}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* EVENTS TAB VIEW: UPCOMING EVENTS */}
          {activeNav === 'events' && (
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-['Montserrat'] text-base font-bold text-[#092545] sm:text-lg">
                  Upcoming Events
                </h2>
                <span className="text-xs font-medium text-slate-500">
                  {upcomingEvents.length} scheduled
                </span>
              </div>

              {upcomingEvents.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                  No upcoming events listed right now.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {upcomingEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="flex overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs"
                    >
                      <div className="h-[180px] w-[135px] shrink-0 overflow-hidden bg-slate-100">
                        <img
                          src={ev.posterUrl}
                          alt={ev.title}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-4">
                        <div>
                          <span className="inline-block rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#092545]">
                            UPCOMING
                          </span>
                          <h3 className="mt-2 font-['Montserrat'] text-base font-bold text-[#092545]">
                            {ev.title}
                          </h3>
                          <p className="mt-1 text-xs font-medium text-slate-600">
                            {ev.dateRange}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-400">
                            {ev.venue}
                          </p>
                        </div>

                        <div className="pt-2 text-xs font-semibold text-sky-600">
                          {ev.boothCount} booths planned
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* SECTION 2: DISCOVER EXHIBITORS */}
          <section>
            <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-['Montserrat'] text-base font-bold text-[#092545] sm:text-lg">
                  {activeNav === 'favorites'
                    ? 'Saved Exhibitors'
                    : 'Discover Exhibitors'}
                </h2>

                {selectedEvent && (
                  <button
                    type="button"
                    onClick={() => setSelectedEventId(null)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-[#092545] hover:bg-sky-200"
                  >
                    <span>Event: {selectedEvent.title}</span>
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 sm:pb-0 [&::-webkit-scrollbar]:hidden">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition sm:py-1 ${
                      selectedCategory === cat
                        ? 'bg-[#092545] text-white'
                        : 'border border-slate-200 bg-white text-slate-600 hover:border-sky-300'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {filteredExhibitors.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                <p className="font-['Montserrat'] text-base font-bold text-[#092545]">
                  No booths match your filter
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Try clearing your search or switching event filters.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
                {filteredExhibitors.map((ex) => (
                  <article
                    key={ex.id}
                    className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md"
                  >
                    {/* 16:9 Artwork-Only Promo Banner */}
                    <div className="relative aspect-video w-full overflow-hidden bg-[#092545]">
                      {ex.bannerUrl ? (
                        <img
                          src={ex.bannerUrl}
                          alt={`${ex.name} booth banner`}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div
                          className="flex h-full w-full items-center justify-center px-4 text-center text-xs font-medium text-sky-200/80"
                          style={{
                            backgroundImage:
                              'radial-gradient(#38BDF8 1px, transparent 1px)',
                            backgroundSize: '14px 14px',
                          }}
                        >
                          {ex.name}
                        </div>
                      )}
                    </div>

                    {/* Metadata & Controls */}
                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="inline-block rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-bold text-[#092545]">
                              Booth {ex.boothCode}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              • {ex.eventName}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => toggleBookmark(e, ex.id)}
                            aria-label={`Bookmark ${ex.name}`}
                            className={`cursor-pointer rounded-lg p-1.5 transition ${
                              ex.isBookmarked
                                ? 'bg-sky-100 text-sky-600'
                                : 'text-slate-400 hover:bg-slate-100 hover:text-[#092545]'
                            }`}
                          >
                            <Bookmark
                              className={`h-4 w-4 ${
                                ex.isBookmarked ? 'fill-current' : ''
                              }`}
                            />
                          </button>
                        </div>

                        <h3 className="mt-1.5 font-['Montserrat'] text-base font-bold text-[#092545] group-hover:text-sky-700">
                          {ex.name}
                        </h3>
                        <p className="text-xs text-slate-500">{ex.handle}</p>
                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
                          {ex.bio}
                        </p>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-1.5 pt-2">
                        {ex.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-slate-200 bg-white/95 px-2 py-2 backdrop-blur md:hidden"
      >
        <MobileNavTab
          icon={<Home className="h-5 w-5" />}
          label="Home"
          active={activeNav === 'home'}
          onClick={() => handleNavChange('home')}
        />
        <MobileNavTab
          icon={<Calendar className="h-5 w-5" />}
          label="Events"
          active={activeNav === 'events'}
          onClick={() => handleNavChange('events')}
        />
        <MobileNavTab
          icon={<Bookmark className="h-5 w-5" />}
          label="Favorites"
          active={activeNav === 'favorites'}
          badge={savedCount}
          onClick={() => handleNavChange('favorites')}
        />
        <MobileNavTab
          icon={<LogOut className="h-5 w-5" />}
          label="Logout"
          active={false}
          onClick={() => supabase.auth.signOut()}
        />
      </nav>
    </div>
  );
}

function SidebarLink({
  icon,
  label,
  active,
  badge,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  badge?: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition ${
        active
          ? 'bg-sky-100/80 font-semibold text-[#092545]'
          : 'text-slate-600 hover:bg-slate-50 hover:text-[#092545]'
      }`}
    >
      <span className="flex items-center gap-3">
        {icon}
        <span>{label}</span>
      </span>
      {typeof badge === 'number' && badge > 0 && (
        <span className="rounded-full bg-[#092545] px-2 py-0.5 text-[11px] font-semibold text-white">
          {badge}
        </span>
      )}
    </button>
  );
}

function MobileNavTab({
  icon,
  label,
  active,
  badge,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  badge?: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative flex min-w-[64px] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-medium transition ${
        active
          ? 'bg-sky-50 font-semibold text-[#092545]'
          : 'text-slate-500 hover:text-[#092545]'
      }`}
    >
      <span className="relative">
        {icon}
        {typeof badge === 'number' && badge > 0 && (
          <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#092545] px-1 text-[10px] font-bold text-white">
            {badge}
          </span>
        )}
      </span>
      <span>{label}</span>
    </button>
  );
}