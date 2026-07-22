"use client";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import Link from "next/link";
import type { InternshipDTO } from "@/lib/types";
import { CATEGORY_LABELS } from "@/lib/constants";

const CATEGORY_COLORS: Record<string, string> = {
  SOFTWARE: "#4f46e5",
  AI_ML_DATA: "#0891b2",
  HARDWARE: "#d97706",
  PRODUCT: "#dc2626",
  QUANT: "#16a34a",
  OTHER: "#6b7280",
};

function markerIcon(color: string) {
  return L.divIcon({
    className: "",
    html: `<div style="background:${color};width:14px;height:14px;border-radius:50%;border:2px solid white;box-shadow:0 0 0 1px rgba(0,0,0,0.25)"></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });
}

type Group = {
  lat: number;
  lng: number;
  locationLabel: string;
  items: InternshipDTO[];
};

export function LeafletMap({ internships }: { internships: InternshipDTO[] }) {
  const groups = new Map<string, Group>();
  for (const i of internships) {
    if (i.lat == null || i.lng == null) continue;
    const key = `${i.lat.toFixed(2)},${i.lng.toFixed(2)}`;
    const existing = groups.get(key);
    if (existing) {
      existing.items.push(i);
    } else {
      groups.set(key, {
        lat: i.lat,
        lng: i.lng,
        locationLabel: i.locationLabel ?? i.locations[0] ?? "Unknown",
        items: [i],
      });
    }
  }

  const groupList = Array.from(groups.values());

  return (
    <MapContainer
      center={[39.8283, -98.5795]}
      zoom={4}
      scrollWheelZoom
      className="h-full w-full rounded-lg"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {groupList.map((g, idx) => {
        const dominant = g.items[0].category;
        return (
          <Marker
            key={idx}
            position={[g.lat, g.lng]}
            icon={markerIcon(CATEGORY_COLORS[dominant] ?? CATEGORY_COLORS.OTHER)}
          >
            <Popup maxHeight={260}>
              <div className="flex flex-col gap-1 text-sm">
                <div className="font-semibold">{g.locationLabel}</div>
                <div className="max-h-48 overflow-auto flex flex-col gap-2">
                  {g.items.map((i) => (
                    <Link
                      key={i.id}
                      href={`/internships/${i.id}`}
                      className="block rounded border p-1.5 hover:bg-accent"
                    >
                      <div className="font-medium">{i.company}</div>
                      <div className="text-xs text-muted-foreground">{i.role}</div>
                      <div className="text-[10px] text-muted-foreground">
                        {CATEGORY_LABELS[i.category]}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}
