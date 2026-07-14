"use client";
import { useState } from "react";

const WORDS = [
  { fr: "petite", qc: "pət͡sɪt", eu: "pətit" },
  { fr: "tu dis", qc: "t͡sy d͡zi", eu: "ty di" },
  { fr: "pâte", qc: "pɑːt", eu: "pat" },
  { fr: "rendez-vous", qc: "ʁɑ̃d͡zevu", eu: "ʁɑ̃devu" },
];

export default function DialectDemo() {
  const [d, setD] = useState<"QC" | "FR">("QC");
  return (
    <div className="card inline-block text-left">
      <div className="mb-3 flex items-center gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-encre/50">Accent cible</span>
        <div className="flex rounded-full border border-givre bg-neige p-0.5">
          {(["QC", "FR"] as const).map((k) => (
            <button key={k} onClick={() => setD(k)}
              className={`rounded-full px-3 py-1 text-xs font-bold transition ${d === k ? "bg-bleu text-white" : "text-encre/60"}`}>
              {k === "QC" ? "⚜ Québec" : "🇫🇷 France"}
            </button>
          ))}
        </div>
      </div>
      <table className="text-sm">
        <tbody>
          {WORDS.map((w) => (
            <tr key={w.fr}>
              <td className="pr-4 font-semibold">{w.fr}</td>
              <td className="ipa">[{d === "QC" ? w.qc : w.eu}]</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
