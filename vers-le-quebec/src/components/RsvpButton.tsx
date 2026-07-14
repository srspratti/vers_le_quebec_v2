"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RsvpButton({ eventId, going, full }: { eventId: string; going: boolean; full: boolean }) {
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  async function toggle() {
    setBusy(true);
    await fetch("/api/rsvp", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ eventId }) });
    setBusy(false);
    router.refresh();
  }
  if (full && !going) return <span className="chip-gray">Complet</span>;
  return (
    <button onClick={toggle} disabled={busy} className={going ? "btn-ghost btn-sm" : "btn-accent btn-sm"}>
      {going ? "✓ J'y vais — annuler" : "J'y vais!"}
    </button>
  );
}
