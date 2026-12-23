export function ApprovalQueueCard({ pupilName, grade }: { pupilName: string; grade: string }) {
  return (
    <article style={{ border: "1px solid #cbd5e1", borderRadius: 8, padding: 14 }}>
      <h3>{pupilName}</h3>
      <p>Applied for: {grade}</p>
      <p>TODO: Render AI-extracted document fields beside signed vault photo + Approve / Request Missing Doc actions.</p>
    </article>
  );
}
