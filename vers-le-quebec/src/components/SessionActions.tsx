"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";

export default function SessionActions({ booking }: { booking: { id: string; status: string; paid: boolean; roomName: string; startsAt: string; endsAt: string } }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const now = Date.now();
  const canJoin = booking.status === "CONFIRMED" && now >= new Date(booking.startsAt).getTime() - 10 * 60_000 && now <= new Date(booking.endsAt).getTime() + 15 * 60_000;

  async function act(action: string) {
    setBusy(true);
    await fetch(`/api/bookings/${booking.id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ action }) });
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {booking.status === "CONFIRMED" && !booking.paid && <button disabled={busy} onClick={() => act("pay")} className="btn-accent btn-sm">💳 Payer (démo)</button>}
      {canJoin && <Link href={`/call/${booking.roomName}?init=1`} className="btn-primary btn-sm">🎥 Rejoindre la séance</Link>}
      {(booking.status === "REQUESTED" || booking.status === "CONFIRMED") && <button disabled={busy} onClick={() => act("cancel")} className="btn-ghost btn-sm">Annuler</button>}
    </div>
  );
}
