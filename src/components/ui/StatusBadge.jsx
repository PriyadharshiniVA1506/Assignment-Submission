export default function StatusBadge({ status }) {
  const map = {
    PENDING:   "badge-pending",
    SUBMITTED: "badge-submitted",
    REVIEWED:  "badge-reviewed",
  };
  return <span className={map[status] || "badge-pending"}>{status}</span>;
}
