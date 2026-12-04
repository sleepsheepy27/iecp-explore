import React, { useMemo, useRef, useState } from 'react';
import {
  Bell,
  Bookmark,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Home,
  LogOut,
  Search,
  Ticket,
  X,
} from 'lucide-react';

import type {
  ConventionEvent,
  Exhibitor,
  ExhibitorCategory,
} from '../types/DashboardTypes';

import { supabase } from '../lib/supabase';

interface ExploreDashboardProps {
  initialEvents: ConventionEvent[];
  initialExhibitors: Exhibitor[];
  nextUpEvent?: ConventionEvent;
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

  const eventsScrollRef = useRef<HTMLDivElement>(null);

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

  return (
    <div className="flex min-h-screen bg-[#F6F9FC] text-[#092545]">
      {/* DESKTOP LEFT SIDEBAR (Hidden on phones < 768px) */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-slate-200/80 bg-white px-4 py-5 md:flex">
        {/* Brand Lockup: [pip] + explore */}
        <div className="mb-7 flex items-center gap-2.5 px-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#092545] text-sky-300 shadow-sm">
            <span className="text-sm font-bold">oo</span>
          </div>
          <span className="font-['Kodchasan'] text-xl font-bold tracking-tight text-[#092545]">
            explore
          </span>
        </div>

        {/* Primary Nav */}
        <nav className="space-y-1">
          <SidebarLink
            icon={<Home className="h-4 w-4" />}
            label="Home"
            active={activeNav === 'home'}
            onClick={() => setActiveNav('home')}
          />
          <SidebarLink
            icon={<Calendar className="h-4 w-4" />}
            label="Events"
            active={activeNav === 'events'}
            onClick={() => setActiveNav('events')}
          />
          <SidebarLink
            icon={<Bookmark className="h-4 w-4" />}
            label="Favorites"
            active={activeNav === 'favorites'}
            badge={savedCount}
            onClick={() => setActiveNav('favorites')}
          />
        </nav>

        {/* Next Up Ticket Card (Desktop Sidebar) */}
        {nextUpEvent && (
          <div className="mt-8">
            <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Next Up
            </p>
            <NextUpTicketCard
              event={nextUpEvent}
              onSelect={() => {
                setActiveNav('home');
                setSelectedEventId(nextUpEvent.id);
              }}
            />
          </div>
        )}

        {/* Bottom Logout */}
        <div className="mt-auto border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={() => supabase.auth.signOut()}
            className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT SHELL */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* RESPONSIVE TOP UTILITY BAR */}
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 px-4 py-3 backdrop-blur md:px-6 md:py-0">
          <div className="flex flex-wrap items-center justify-between gap-3 md:h-16 md:flex-nowrap">
            {/* Mobile Brand Lockup (Visible only on mobile < 768px) */}
            <div className="flex items-center gap-2 md:hidden">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#092545] text-sky-300 shadow-sm">
                <span className="text-xs font-bold">oo</span>
              </div>
              <span className="font-['Kodchasan'] text-lg font-bold tracking-tight text-[#092545]">
                explore
              </span>
            </div>

            {/* Bell & Profile Utilities */}
            <div className="flex items-center gap-2.5 md:order-2">
              <button
                type="button"
                aria-label="Notifications"
                className="relative cursor-pointer rounded-full border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-50"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-sky-500" />
              </button>

              <button
                type="button"
                className="flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1.5 pr-3 text-sm font-medium text-[#092545] transition hover:bg-slate-50"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-sky-100 text-xs font-bold text-[#092545]">
                  EX
                </div>
                <span className="hidden sm:inline">@explorer</span>
              </button>
            </div>

            {/* Search Input (Full width on mobile, inline on desktop) */}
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

        {/* DASHBOARD BODY (pb-24 clears the fixed bottom nav on mobile) */}
        <main className="mx-auto w-full max-w-7xl space-y-6 p-4 pb-24 sm:p-6 sm:pb-24 md:space-y-8 md:pb-8">
          {/* MOBILE-ONLY NEXT UP TICKET */}
          {nextUpEvent && (
            <section className="md:hidden">
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Next Up
              </p>
              <NextUpTicketCard
                event={nextUpEvent}
                onSelect={() => {
                  setActiveNav('home');
                  setSelectedEventId(nextUpEvent.id);
                }}
              />
            </section>
          )}

          {/* SECTION 1: CURRENT EVENTS (Poster + Info Cards Horizontal Scroll) */}
          <section>
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="font-['Kodchasan'] text-base font-bold text-[#092545] sm:text-lg">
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
              <div
                ref={eventsScrollRef}
                className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-1 [scrollbar-width:none] sm:gap-4 [&::-webkit-scrollbar]:hidden"
              >
                {initialEvents.map((ev) => {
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
                      {/* Vertical Poster Frame */}
                      <div className="h-[172px] w-[132px] shrink-0 overflow-hidden bg-slate-100 sm:h-[202px] sm:w-[155px]">
                        <img
                          src={ev.posterUrl}
                          alt={ev.title}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      </div>

                      {/* Event Metadata */}
                      <div className="flex flex-1 flex-col justify-between p-3 sm:p-3.5">
                        <div>
                          <span
                            className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                              ev.status === 'LIVE'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-sky-100 text-[#092545]'
                            }`}
                          >
                            {ev.status}
                          </span>
                          <h3 className="mt-1.5 line-clamp-2 font-['Kodchasan'] text-sm font-bold leading-snug text-[#092545] sm:mt-2 sm:text-base">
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
                          <span>{isSelected ? 'Filtering ✓' : 'Filter →'}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* SECTION 2: DISCOVER EXHIBITORS (Vertical Grid) */}
          <section>
            <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-['Kodchasan'] text-base font-bold text-[#092545] sm:text-lg">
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

              {/* Swipeable category pills on mobile, wrapped on desktop */}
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
                <p className="font-['Kodchasan'] text-base font-bold text-[#092545]">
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

                        <h3 className="mt-1.5 font-['Kodchasan'] text-base font-bold text-[#092545] group-hover:text-sky-700">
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

      {/* MOBILE BOTTOM NAVIGATION BAR (Visible only on mobile < 768px) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-slate-200 bg-white/95 px-2 py-2 backdrop-blur md:hidden"
      >
        <MobileNavTab
          icon={<Home className="h-5 w-5" />}
          label="Home"
          active={activeNav === 'home'}
          onClick={() => setActiveNav('home')}
        />
        <MobileNavTab
          icon={<Calendar className="h-5 w-5" />}
          label="Events"
          active={activeNav === 'events'}
          onClick={() => setActiveNav('events')}
        />
        <MobileNavTab
          icon={<Bookmark className="h-5 w-5" />}
          label="Favorites"
          active={activeNav === 'favorites'}
          badge={savedCount}
          onClick={() => setActiveNav('favorites')}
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

function NextUpTicketCard({
  event,
  onSelect,
}: {
  event: ConventionEvent;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="group relative w-full cursor-pointer overflow-hidden rounded-2xl border border-sky-400/30 bg-[#092545] p-3.5 text-left text-white shadow-sm transition hover:border-sky-300"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{
          backgroundImage: 'radial-gradient(#7DD3FC 1px, transparent 1px)',
          backgroundSize: '10px 10px',
        }}
      />
      <span className="absolute -left-2 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-[#F6F9FC] md:bg-white" />
      <span className="absolute -right-2 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-[#F6F9FC] md:bg-white" />

      <div className="relative">
        <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-sky-300">
          <span className="flex items-center gap-1">
            <Ticket className="h-3 w-3" /> Pass Ready
          </span>
          <span>{event.savedBoothsCount ?? 0} saved</span>
        </div>
        <p className="font-['Kodchasan'] text-sm font-bold leading-snug text-white group-hover:text-sky-200">
          {event.title}
        </p>
        <p className="mt-1 text-xs text-slate-300">{event.dateRange}</p>
        <p className="truncate text-[11px] text-slate-400">{event.venue}</p>
      </div>
    </button>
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
