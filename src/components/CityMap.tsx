import { useEffect, useState } from 'react';
import { Building2, Clock, Crosshair, MapPin, Navigation } from 'lucide-react';
import type { BookingRecord, CompanionProfile, HospitalPlace } from '../types';
import { CompanionAvatar } from './CompanionAvatar';

interface CityMapProps {
  companions: CompanionProfile[];
  hospitals: HospitalPlace[];
  selectedCompanionId: string;
  selectedHospitalName: string;
  pickupLabel: string;
  activeBooking?: BookingRecord | null;
  onSelectCompanion?: (companion: CompanionProfile) => void;
  onSelectHospital?: (hospital: HospitalPlace) => void;
  onUseCurrentLocation?: () => void;
  compact?: boolean;
}

const PICKUP_POINT = { x: 48, y: 48 };

export function CityMap({
  companions,
  hospitals,
  selectedCompanionId,
  selectedHospitalName,
  pickupLabel,
  activeBooking,
  onSelectCompanion,
  onSelectHospital,
  onUseCurrentLocation,
  compact = false,
}: CityMapProps) {
  const [routeProgress, setRouteProgress] = useState(0.32);

  useEffect(() => {
    if (!activeBooking || !['assigned', 'en_route', 'arrived'].includes(activeBooking.status)) {
      return;
    }
    if (activeBooking.status === 'arrived') {
      setRouteProgress(1);
      return;
    }
    const timer = window.setInterval(() => {
      setRouteProgress((prev) => {
        if (prev >= 0.94) return 0.28;
        return +(prev + 0.03).toFixed(2);
      });
    }, 900);
    return () => window.clearInterval(timer);
  }, [activeBooking]);

  const targetHospital =
    hospitals.find((h) => h.name === (activeBooking?.hospitalName || selectedHospitalName)) ||
    hospitals[0];

  const activeCompanion =
    companions.find((c) => c.id === (activeBooking?.companionId || selectedCompanionId)) ||
    companions[0];

  const compX = activeCompanion?.mapX ?? 42;
  const compY = activeCompanion?.mapY ?? 32;

  const movingX = compX + (PICKUP_POINT.x - compX) * routeProgress;
  const movingY = compY + (PICKUP_POINT.y - compY) * routeProgress;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-[#DAE6E6] bg-[#EAF2F1] select-none ${
        compact ? 'h-[260px] sm:h-[310px]' : 'h-[320px] sm:h-[400px] lg:h-full lg:min-h-[560px]'
      }`}
    >
      {/* Crisp vector city street grid */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full"
        aria-hidden="true"
      >
        {/* Subtle terrain blocks */}
        <rect x="0" y="0" width="100" height="100" fill="#ECF3F2" />
        <path d="M 0 18 L 28 14 L 32 34 L 0 38 Z" fill="#DDEAE6" opacity="0.65" />
        <path d="M 72 6 L 100 0 L 100 28 L 76 26 Z" fill="#DCE9E5" opacity="0.55" />
        <path d="M 54 68 L 88 64 L 94 94 L 58 96 Z" fill="#DDEAE6" opacity="0.5" />
        <path d="M 4 62 L 26 58 L 30 88 L 6 92 Z" fill="#DCE8F0" opacity="0.55" />

        {/* Secondary street grid */}
        <g stroke="#FFFFFF" strokeWidth="0.9" opacity="0.85">
          <line x1="0" y1="20" x2="100" y2="16" />
          <line x1="0" y1="38" x2="100" y2="34" />
          <line x1="0" y1="54" x2="100" y2="52" />
          <line x1="0" y1="74" x2="100" y2="70" />
          <line x1="0" y1="88" x2="100" y2="86" />
          <line x1="16" y1="0" x2="20" y2="100" />
          <line x1="34" y1="0" x2="36" y2="100" />
          <line x1="52" y1="0" x2="50" y2="100" />
          <line x1="70" y1="0" x2="68" y2="100" />
          <line x1="86" y1="0" x2="88" y2="100" />
        </g>

        {/* Primary arterial roads */}
        <g stroke="#FFFFFF" strokeWidth="2.1">
          <path d="M -2 48 Q 30 44, 52 46 T 102 36" fill="none" />
          <path d="M 28 -2 Q 36 32, 48 48 T 74 102" fill="none" />
          <path d="M 60 -2 Q 56 42, 58 64 T 46 102" fill="none" />
        </g>
        <g stroke="#D4E2E1" strokeWidth="0.35">
          <path d="M -2 48 Q 30 44, 52 46 T 102 36" fill="none" />
          <path d="M 28 -2 Q 36 32, 48 48 T 74 102" fill="none" />
        </g>

        {/* Subtle waterway (Adyar River feel) */}
        <path
          d="M -2 80 Q 25 76, 50 82 T 102 74"
          fill="none"
          stroke="#C7E0E8"
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        {/* Pickup -> Hospital route path */}
        {targetHospital && (
          <path
            d={`M ${PICKUP_POINT.x} ${PICKUP_POINT.y} Q ${(PICKUP_POINT.x + targetHospital.mapX) / 2 + 4} ${
              (PICKUP_POINT.y + targetHospital.mapY) / 2 - 5
            }, ${targetHospital.mapX} ${targetHospital.mapY}`}
            fill="none"
            stroke="#0F766E"
            strokeWidth="1.2"
            strokeDasharray="3 2.5"
            className="animate-route-dash"
          />
        )}

        {/* Active companion en-route line */}
        {activeBooking && activeCompanion && ['assigned', 'en_route', 'arrived'].includes(activeBooking.status) && (
          <line
            x1={compX}
            y1={compY}
            x2={PICKUP_POINT.x}
            y2={PICKUP_POINT.y}
            stroke="#0D9488"
            strokeWidth="1.3"
            strokeLinecap="round"
            opacity="0.7"
          />
        )}
      </svg>

      {/* Top map label strip */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
        <div className="bg-white/95 backdrop-blur-sm border border-[#DAE6E6] rounded-xl px-3 py-2 shadow-sm pointer-events-auto max-w-[75%]">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#4A6066]">
            <MapPin className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
            <span className="truncate">{pickupLabel || 'Mylapore, Chennai'}</span>
          </div>
          {activeBooking && (
            <div className="text-[11px] text-[#0F2429] font-semibold mt-0.5 truncate tabular-nums">
              {activeBooking.status === 'in_progress'
                ? 'Care visit underway'
                : activeBooking.status === 'completed'
                  ? 'Visit completed'
                  : `ETA ${activeBooking.etaMinutes} min · ${activeBooking.distanceKm} km`}
            </div>
          )}
        </div>

        {onUseCurrentLocation && (
          <button
            type="button"
            onClick={onUseCurrentLocation}
            className="w-10 h-10 rounded-xl bg-white/95 border border-[#DAE6E6] text-[#0F2429] hover:text-[#0F766E] shadow-sm flex items-center justify-center pointer-events-auto transition-colors"
            title="Use current GPS location"
            aria-label="Use current GPS location"
          >
            <Crosshair className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Neighborhood labels */}
      <span className="hidden sm:block absolute text-[10px] font-medium text-[#6C8288] pointer-events-none" style={{ left: '14%', top: '24%' }}>
        Anna Nagar
      </span>
      <span className="hidden sm:block absolute text-[10px] font-medium text-[#6C8288] pointer-events-none" style={{ left: '72%', top: '28%' }}>
        Egmore
      </span>
      <span className="hidden sm:block absolute text-[10px] font-medium text-[#6C8288] pointer-events-none" style={{ left: '76%', top: '62%' }}>
        Mylapore
      </span>
      <span className="hidden sm:block absolute text-[10px] font-medium text-[#6C8288] pointer-events-none" style={{ left: '12%', top: '76%' }}>
        Guindy
      </span>

      {/* Hospital markers (featured major hubs + currently selected hospital to keep map uncluttered) */}
      {hospitals
        .filter((hospital) => {
          const isSelected = hospital.name === (activeBooking?.hospitalName || selectedHospitalName);
          return Boolean(hospital.featuredOnMap) || isSelected;
        })
        .map((hospital) => {
          const isSelected = hospital.name === (activeBooking?.hospitalName || selectedHospitalName);
          return (
            <button
              key={hospital.id}
              type="button"
              onClick={() => onSelectHospital?.(hospital)}
              style={{ left: `${hospital.mapX}%`, top: `${hospital.mapY}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-medium transition-all focus-visible:z-30 ${
                isSelected
                  ? 'bg-[#0F2429] text-white shadow-md z-20 scale-105'
                  : 'bg-white/95 text-[#0F2429] border border-[#DAE6E6] shadow-sm hover:border-[#0F766E] z-10'
              }`}
              title={`${hospital.name} · ${hospital.area}`}
            >
              <Building2 className={`w-3 h-3 shrink-0 ${isSelected ? 'text-teal-300' : 'text-[#0F766E]'}`} />
              <span className="hidden sm:inline whitespace-nowrap">
                {hospital.name
                  .split(',')[0]
                  .replace('Government ', 'Govt. ')
                  .replace('Hospital', '')
                  .replace('(formerly Fortis Malar)', '')
                  .trim()}
              </span>
            </button>
          );
        })}

      {/* Pickup Home Anchor */}
      <div
        style={{ left: `${PICKUP_POINT.x}%`, top: `${PICKUP_POINT.y}%` }}
        className="absolute -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none flex flex-col items-center"
      >
        <div className="w-8 h-8 rounded-full bg-[#0F766E]/15 flex items-center justify-center">
          <div className="w-3.5 h-3.5 rounded-full bg-[#0F766E] ring-2 ring-white shadow-sm" />
        </div>
        <span className="mt-0.5 text-[10px] font-semibold bg-white/95 text-[#0F2429] border border-[#DAE6E6] rounded px-1.5 py-0.5 shadow-sm whitespace-nowrap">
          Pickup
        </span>
      </div>

      {/* Nearby Companion Markers */}
      {!activeBooking &&
        companions.map((comp) => {
          const isSelected = comp.id === selectedCompanionId;
          return (
            <button
              key={comp.id}
              type="button"
              onClick={() => onSelectCompanion?.(comp)}
              style={{ left: `${comp.mapX}%`, top: `${comp.mapY}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 transition-transform focus-visible:z-30 ${
                isSelected ? 'z-20 scale-110' : 'z-10 hover:scale-105'
              }`}
              title={`${comp.name} · ${comp.etaMinutes} min away`}
            >
              <div
                className={`p-0.5 rounded-full bg-white shadow-md ${
                  isSelected ? 'ring-2 ring-[#0F766E]' : 'ring-1 ring-[#DAE6E6]'
                }`}
              >
                <CompanionAvatar src={comp.avatarUrl} alt={comp.name} sizeClass="w-8 h-8" />
              </div>
              {isSelected && (
                <div className="absolute left-1/2 -translate-x-1/2 top-full mt-1 bg-white border border-[#DAE6E6] rounded-md px-1.5 py-0.5 text-[10px] font-semibold text-[#0F2429] shadow-sm whitespace-nowrap tabular-nums">
                  {comp.name.split(' ')[0]} · {comp.etaMinutes}m
                </div>
              )}
            </button>
          );
        })}

      {/* Live animated companion pin during active booking */}
      {activeBooking && activeCompanion && (
        <div
          style={{
            left: `${activeBooking.status === 'in_progress' || activeBooking.status === 'completed' ? targetHospital.mapX : movingX}%`,
            top: `${activeBooking.status === 'in_progress' || activeBooking.status === 'completed' ? targetHospital.mapY : movingY}%`,
          }}
          className="absolute -translate-x-1/2 -translate-y-1/2 z-30 transition-all duration-700 ease-out"
        >
          <div className="flex flex-col items-center">
            <div className="p-0.5 rounded-full bg-white ring-2 ring-[#0F766E] shadow-lg">
              <CompanionAvatar src={activeCompanion.avatarUrl} alt={activeCompanion.name} sizeClass="w-10 h-10" />
            </div>
            <div className="mt-1 flex items-center gap-1 bg-[#0F766E] text-white rounded-md px-2 py-0.5 text-[10px] font-semibold shadow-sm whitespace-nowrap tabular-nums">
              <Navigation className="w-2.5 h-2.5" />
              {activeCompanion.name.split(' ')[0]}
            </div>
          </div>
        </div>
      )}

      {/* Bottom map legend / summary bar */}
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 bg-white/95 backdrop-blur-sm border border-[#DAE6E6] rounded-xl px-3 py-2 shadow-sm text-xs text-[#4A6066]">
        <div className="flex items-center gap-2 min-w-0">
          <Clock className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
          <span className="truncate font-medium text-[#0F2429]">
            {activeBooking
              ? `${activeBooking.hospitalName}`
              : `${companions.filter((c) => c.available).length} verified companions nearby`}
          </span>
        </div>
        <span className="text-[11px] text-[#4A6066] whitespace-nowrap shrink-0 tabular-nums">
          {targetHospital ? `${targetHospital.area}` : ''}
        </span>
      </div>
    </div>
  );
}
