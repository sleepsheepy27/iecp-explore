import { Clock, MapPin } from 'lucide-react';
import type { ConventionEvent } from '../types/DashboardTypes';

interface NextUpTicketProps {
  event: ConventionEvent;
  onSelect: () => void;
}

export default function NextUpTicket({ event, onSelect }: NextUpTicketProps) {
  const timeText =
    (event as ConventionEvent & { timeRange?: string }).timeRange ||
    'XX:XX AM - XX:XX PM';

  return (
    <button
      type="button"
      onClick={onSelect}
      className="group relative block h-[142px] w-full cursor-pointer text-left transition-transform duration-150 hover:-translate-y-0.5 focus:outline-none"
    >
      <svg
        viewBox="0 0 240 142"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="h-full w-full"
      >
        {/* Outer ticket with concave corner cutouts */}
        <path
          d="
            M 24 4
            L 216 4
            A 20 20 0 0 0 236 24
            L 236 118
            A 20 20 0 0 0 216 138
            L 24 138
            A 20 20 0 0 0 4 118
            L 4 24
            A 20 20 0 0 0 24 4
            Z
          "
          fill="#182738"
          className="transition-colors duration-150 group-hover:fill-[#1F3247]"
        />

        {/* Inner sky-blue blueprint border */}
        <path
          d="
            M 27 10
            L 213 10
            A 17 17 0 0 0 230 27
            L 230 115
            A 17 17 0 0 0 213 132
            L 27 132
            A 17 17 0 0 0 10 115
            L 10 27
            A 17 17 0 0 0 27 10
            Z
          "
          fill="none"
          stroke="#7CC4F8"
          strokeWidth="1.5"
        />
      </svg>

      {/* Card text overlay */}
      <div className="pointer-events-none absolute inset-0 flex flex-col justify-center px-6 py-4 text-white">
        <h3 className="line-clamp-1 font-['Kodchasan'] text-[18px] font-bold leading-tight text-white group-hover:text-sky-200">
          {event.title || 'Event Name'}
        </h3>

        <div className="mt-2.5 space-y-1.5 text-[13px] font-medium text-white/95">
          <div className="flex items-center gap-2.5">
            <MapPin className="h-4 w-4 shrink-0 fill-white text-[#182738]" />
            <span className="truncate">{event.venue || 'Venue'}</span>
          </div>

          <div className="flex items-center gap-2.5">
            <Clock className="h-4 w-4 shrink-0 fill-white text-[#182738]" />
            <span className="truncate">{timeText}</span>
          </div>
        </div>
      </div>
    </button>
  );
}