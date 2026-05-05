import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { submissionService, assignmentService } from "../../services";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Modal from "../../components/ui/Modal";
import StatusBadge from "../../components/ui/StatusBadge";
import Spinner from "../../components/ui/Spinner";
import { toast } from "react-toastify";
import { Download } from "lucide-react";

export default function FacultySubmissions() {
  const [searchParams] = useSearchParams();
  const assignmentId = searchParams.get("assignmentId");
  const [assignments, setAssignments] = useState([]);
  const [selectedId, setSelectedId] = useState(assignmentId || "");
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [gradeModal, setGradeModal] = useState({ open: false, sub: null });
  const [gradeForm, setGradeForm] = useState({ grade: "", feedback: "" });

  useEffect(() => {
    assignmentService.getAll({ page: 0, size: 100 })
      .then((r) => setAssignments(r.data.content || []));
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    setLoading(true);
    submissionService.byAssignment(selectedId, { page: 0, size: 50 })
      .then((r) => setSubmissions(r.data.content || []))
      .finally(() => setLoading(false));
  }, [selectedId]);

  const openGrade = (sub) => {
    setGradeForm({ grade: sub.grade || "", feedback: sub.feedback || "" });
    setGradeModal({ open: true, sub });
  };

  const handleGrade = async () => {
    try {
      await submissionService.grade(gradeModal.sub.id, gradeForm);
      toast.success("Graded successfully");
      setGradeModal({ open: false, sub: null });
      setSelectedId((id) => { const v = id; setSelectedId(""); setTimeout(() => setSelectedId(v), 0); return ""; });
    } catch { toast.error("Failed to grade"); }
  };

  return (
    <DashboardLayout title="Submissions">
      <div className="card">
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Select Assignment</label>
          <select className="input max-w-sm" value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
            <option value="">-- Choose --</option>
            {assignments.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
          </select>
        </div>

        {loading ? <Spinner /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-700">
                  {["Student", "Submitted", "Status", "Grade", "Actions"].map((h) => (
                    <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-gray-700">
                {submissions.map((s) => (
                  <tr key={s.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="py-3 px-4 font-medium text-gray-800 dark:text-white">{s.student?.name}</td>
                    <td className="py-3 px-4 text-gray-500">{new Date(s.submittedAt).toLocaleString()}</td>
                    <td className="py-3 px-4"><StatusBadge status={s.status} /></td>
                    <td className="py-3 px-4 font-semibold text-gray-800 dark:text-white">{s.grade || "—"}</td>
                    <td className="py-3 px-4">
                      <div className="flex gap-2">
                        <a href={`http://localhost:8080/${s.fileUrl}`} target="_blank" rel="noreferrer"
                          className="p-1.5 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg">
                          <Download className="w-4 h-4 text-blue-600" />
                        </a>
                        <button onClick={() => openGrade(s)}
                          className="text-xs px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                          Grade
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!submissions.length && selectedId && (
                  <tr><td colSpan={5} className="py-8 text-center text-gray-400">No submissions yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={gradeModal.open} onClose={() => setGradeModal({ open: false, sub: null })} title="Grade Submission">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Grade</label>
            <input className="input" placeholder="e.g. A, B+, 85" value={gradeForm.grade}
              onChange={(e) => setGradeForm({ ...gradeForm, grade: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Feedback</label>
            <textarea className="input h-28 resize-none" placeholder="Write feedback..."
              value={gradeForm.feedback}
              onChange={(e) => setGradeForm({ ...gradeForm, feedback: e.target.value })} />
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={handleGrade} className="btn-primary flex-1">Submit Grade</button>
            <button onClick={() => setGradeModal({ open: false, sub: null })} className="btn-secondary flex-1">Cancel</button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
