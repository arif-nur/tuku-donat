"use client";

import { QRCodeSVG } from "qrcode.react";
import { X, Sparkles } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";

interface MemberQrModalProps {
  open: boolean;
  onClose: () => void;
}

export function MemberQrModal({ open, onClose }: MemberQrModalProps) {
  const member = useAppStore((s) => s.member);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4 backdrop-blur-[2px]">
      <div className="animate-slide-up w-full max-w-[360px] rounded-3xl bg-white p-6 text-center shadow-2xl">
        <div className="mb-3 flex items-center justify-between">
          <span className="inline-flex items-center gap-1 rounded-full bg-caramel-soft px-3 py-1 text-xs font-bold text-caramel">
            <Sparkles className="h-3.5 w-3.5" />
            Member {member.tier}
          </span>
          <button
            onClick={onClose}
            className="rounded-full bg-cream-muted p-1.5 text-espresso"
            aria-label="Tutup QR"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h3 className="text-lg font-bold text-espresso">{member.name}</h3>
        <p className="mb-4 text-xs text-stone-500">
          Tunjukkan QR ini ke kasir outlet untuk klaim atau tukar Donat Poin
        </p>

        <div className="mx-auto mb-4 inline-flex rounded-2xl border-2 border-cream-border bg-white p-4 shadow-sm">
          <QRCodeSVG
            value={JSON.stringify({
              app: "tuku.donat",
              code: member.memberCode,
              phone: member.phone,
            })}
            size={180}
            fgColor="#2D1817"
          />
        </div>

        <p className="font-mono text-xs font-semibold tracking-wider text-espresso">
          {member.memberCode}
        </p>
        <p className="mt-1 text-xs text-stone-500">
          Saldo aktif:{" "}
          <span className="font-bold text-caramel">{member.points} Poin</span>
        </p>
      </div>
    </div>
  );
}
