"use client";

import { MapPin, Clock, Check, X } from "lucide-react";
import { OUTLETS } from "@/data/mockData";
import { useAppStore } from "@/store/useAppStore";

interface OutletSelectorModalProps {
  open: boolean;
  onClose: () => void;
}

export function OutletSelectorModal({ open, onClose }: OutletSelectorModalProps) {
  const selectedOutletId = useAppStore((s) => s.selectedOutletId);
  const setSelectedOutlet = useAppStore((s) => s.setSelectedOutlet);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-[1px]">
      <div className="animate-slide-up w-full max-w-[430px] rounded-t-3xl bg-cream p-5 pb-8 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-espresso">
              Pilih Outlet tuku.donat
            </h3>
            <p className="text-xs text-stone-500">
              Pilih cabang terdekat untuk Pick-up atau Delivery
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full bg-cream-muted p-2 text-espresso"
            aria-label="Tutup"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-2.5">
          {OUTLETS.map((outlet) => {
            const isSelected = outlet.id === selectedOutletId;
            return (
              <button
                key={outlet.id}
                onClick={() => {
                  setSelectedOutlet(outlet.id);
                  onClose();
                }}
                className={`flex w-full items-start justify-between rounded-2xl border p-3.5 text-left transition-all ${
                  isSelected
                    ? "border-caramel bg-caramel-soft/60"
                    : "border-cream-border bg-white hover:border-espresso/30"
                }`}
              >
                <div className="space-y-1 pr-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-espresso">
                      {outlet.name}
                    </span>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                      Buka
                    </span>
                  </div>
                  <p className="flex items-center gap-1 text-xs text-stone-500">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-caramel" />
                    {outlet.address}
                  </p>
                  <p className="flex items-center gap-1 text-[11px] text-stone-400">
                    <Clock className="h-3 w-3" />
                    {outlet.openHours} • {outlet.distanceKm} km dari lokasi
                  </p>
                </div>
                {isSelected && (
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-caramel text-white">
                    <Check className="h-3.5 w-3.5" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
