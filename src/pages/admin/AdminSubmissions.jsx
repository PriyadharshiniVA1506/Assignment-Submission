import { useEffect, useState } from "react";
import { assignmentService, submissionService } from "../../services";
import DashboardLayout from "../../components/layout/DashboardLayout";
import StatusBadge from "../../components/ui/StatusBadge";
import Spinner from "../../components/ui/Spinner";
import { motion } from "framer-motion";

export default function AdminSubmissions() {
  const [assignments, setAssignments] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    assignmentService.getAll({ page: 0, size: 100 })
      .then((r) => setAssignments(r.data.content || []));
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    setLoading(true);
    submissionService.byAssignment(selectedId, { page: 0, size: 100 })
      .then((r) => setSubmissions(r.data.content || []))
      .finally(() => setLoading(false));
  }, [selectedId]);

  return (
    <DashboardLayout title="All Submissions">
      <div className="card">
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Filter by Assignment</label>
          <select className="input max-w-sm" value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
            <option value="">-- Select Assignment --</option>
            {assignments.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
          </select>
        </div>

        {loading ? <Spinner /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-700">
                  {["Student", "Assignment", "Submitted", "Status", "Grade"].map((h) => (
                    <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-gray-700">
                {submissions.map((s, i) => (
                  <motion.tr
                    key={s.id}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                  >
                    <td className="py-3 px-4 font-medium text-gray-800 dark:text-white">{s.student?.name}</td>
                    <td className="py-3 px-4 text-gray-500">{s.assignmentTitle}</td>
                    <td className="py-3 px-4 text-gray-500">{new Date(s.submittedAt).toLocaleString()}</td>
                    <td className="py-3 px-4"><StatusBadge status={s.status} /></td>
                    <td className="py-3 px-4 font-bold text-blue-600">{s.grade || "—"}</td>
                  </motion.tr>
                ))}
                {!submissions.length && selectedId && (
                  <tr><td colSpan={5} className="py-8 text-center text-gray-400">No submissions found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
