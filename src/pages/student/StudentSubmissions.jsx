import { useEffect, useState } from "react";
import { submissionService } from "../../services";
import DashboardLayout from "../../components/layout/DashboardLayout";
import StatusBadge from "../../components/ui/StatusBadge";
import Spinner from "../../components/ui/Spinner";
import { motion } from "framer-motion";

export default function StudentSubmissions() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    submissionService.mySubmissions()
      .then((r) => setSubmissions(r.data || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardLayout title="My Submissions"><Spinner /></DashboardLayout>;

  return (
    <DashboardLayout title="My Submissions">
      <div className="card">
        {submissions.length === 0 ? (
          <p className="text-center text-gray-400 py-12">You haven't submitted any assignments yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-700">
                  {["Assignment", "Submitted At", "Status", "Grade", "Feedback"].map((h) => (
                    <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-gray-700">
                {submissions.map((s, i) => (
                  <motion.tr
                    key={s.id}
                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                  >
                    <td className="py-3 px-4 font-medium text-gray-800 dark:text-white">{s.assignmentTitle}</td>
                    <td className="py-3 px-4 text-gray-500">{new Date(s.submittedAt).toLocaleString()}</td>
                    <td className="py-3 px-4"><StatusBadge status={s.status} /></td>
                    <td className="py-3 px-4">
                      {s.grade
                        ? <span className="font-bold text-blue-600">{s.grade}</span>
                        : <span className="text-gray-400">—</span>
                      }
                    </td>
                    <td className="py-3 px-4 text-gray-500 max-w-xs truncate">
                      {s.feedback || <span className="text-gray-300">No feedback yet</span>}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
