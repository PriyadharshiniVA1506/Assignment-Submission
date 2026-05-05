import { useCallback, useEffect, useState } from "react";
import { assignmentService } from "../../services";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Spinner from "../../components/ui/Spinner";
import { Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { motion } from "framer-motion";

export default function AdminAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    assignmentService.getAll({ page: 0, size: 100 })
      .then((r) => setAssignments(r.data.content || []))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id) => {
    if (!confirm("Delete this assignment?")) return;
    try {
      await assignmentService.delete(id);
      toast.success("Deleted");
      load();
    } catch { toast.error("Failed to delete"); }
  };

  return (
    <DashboardLayout title="All Assignments">
      {loading ? <Spinner /> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-700">
                {["Title", "Faculty", "Deadline", "Created", "Actions"].map((h) => (
                  <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-700">
              {assignments.map((a, i) => (
                <motion.tr
                  key={a.id}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                  className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                >
                  <td className="py-3 px-4 font-medium text-gray-800 dark:text-white">{a.title}</td>
                  <td className="py-3 px-4 text-gray-500">{a.faculty?.name}</td>
                  <td className="py-3 px-4 text-gray-500">{new Date(a.deadline).toLocaleDateString()}</td>
                  <td className="py-3 px-4 text-gray-500">{new Date(a.createdAt).toLocaleDateString()}</td>
                  <td className="py-3 px-4">
                    <button onClick={() => handleDelete(a.id)}
                      className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg">
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          {assignments.length === 0 && (
            <p className="text-center text-gray-400 py-10">No assignments found.</p>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
