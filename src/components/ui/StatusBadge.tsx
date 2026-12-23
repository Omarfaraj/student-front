export function StatusBadge({ label }: { label: string }) {
  return (
    <span style={{ padding: "2px 8px", borderRadius: 4, background: "#f1f5f9", fontSize: 12, fontWeight: 600 }}>
      {label}
    </span>
  );
}
