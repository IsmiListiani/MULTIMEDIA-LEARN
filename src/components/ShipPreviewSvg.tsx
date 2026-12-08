import React from 'react';
import { getShipById } from '../game/shipsCatalog';

export function ShipPreviewSvg({
  shipId,
  className = 'w-16 h-16',
}: {
  shipId: string;
  className?: string;
}) {
  const ship = getShipById(shipId);

  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`hull-${ship.id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={ship.primaryColor} />
          <stop offset="100%" stopColor={ship.secondaryColor} />
        </linearGradient>
      </defs>
      {/* Thrusters */}
      <polygon points="31,56 34,70 37,56" fill={ship.accentColor} />
      <polygon points="43,56 46,70 49,56" fill={ship.accentColor} />
      {/* Main Hull */}
      <polygon
        points="40,10 52,32 68,48 62,58 49,52 46,60 34,60 31,52 18,58 12,48 28,32"
        fill={`url(#hull-${ship.id})`}
        stroke={ship.accentColor}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Cockpit */}
      <ellipse cx="40" cy="34" rx="5.5" ry="9" fill="#071A36" stroke="#FFFFFF" strokeWidth="1.5" />
      <ellipse cx="40" cy="32" rx="2.5" ry="4" fill={ship.accentColor} />
    </svg>
  );
}
