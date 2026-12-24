"use client";

export function PrintLegalButton({ label = "Print / Save as PDF" }: { label?: string }) {
  return (
    <button
      type="button"
      className="btn btn-outline"
      onClick={() => window.print()}
      style={{ padding: "6px 12px", fontSize: 13 }}
    >
      🖨️ {label}
    </button>
  );
}
