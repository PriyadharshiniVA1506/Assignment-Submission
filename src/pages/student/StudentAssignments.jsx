import { useEffect, useState } from "react";
import { assignmentService, submissionService } from "../../services";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Modal from "../../components/ui/Modal";
import FileUpload from "../../components/ui/FileUpload";
import StatusBadge from "../../components/ui/StatusBadge";
import Spinner from "../../components/ui/Spinner";
import { toast } from "react-toastify";
import { Calendar, Upload, Filter } from "lucide-react";
import { motion } from "framer-motion";

export default function StudentAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [modal, setModal] = useState({ open: false, assignment: null });
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      assignmentService.getAll({ page: 0, size: 100 }),
      submissionService.mySubmissions(),
    ]).then(([aRes, sRes]) => {
      setAssignments(aRes.data.content || []);
      setSubmissions(sRes.data || []);
    }).finally(() => setLoading(false));
  }, []);

  const submittedIds = new Set(submissions.map((s) => s.assignmentId));

  const filtered = assignments.filter((a) => {
    if (filter === "SUBMITTED") return submittedIds.has(a.id);
    if (filter === "PENDING") return !submittedIds.has(a.id);
    return true;
  });

  const handleSubmit = async () => {
    if (!file) return toast.error("Please select a file");
    setSubmitting(true);
    try {
      await submissionService.submit(modal.assignment.id, file);
      toast.success("Assignment submitted!");
      setModal({ open: false, assignment: null });
      setFile(null);
      const [aRes, sRes] = await Promise.all([
        assignmentService.getAll({ page: 0, size: 100 }),
        submissionService.mySubmissions(),
      ]);
      setAssignments(aRes.data.content || []);
      setSubmissions(sRes.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <DashboardLayout title="Assignments"><Spinner /></DashboardLayout>;

  return (
    <DashboardLayout title="Assignments">
      {/* Filter */}
      <div className="flex items-center gap-2 mb-6">
        <Filter className="w-4 h-4 text-gray-400" />
        {["ALL", "PENDING", "SUBMITTED"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              filter === f
                ? "bg-blue-600 text-white"
                : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Cards */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((a, i) => {
          const isSubmitted = submittedIds.has(a.id);
          const isPast = new Date(a.deadline) < new Date();
          const sub = submissions.find((s) => s.assignmentId === a.id);

          return (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="card hover:shadow-md transition-shadow flex flex-col"
            >
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold text-gray-800 dark:text-white line-clamp-2 flex-1">{a.title}</h3>
                {isSubmitted
                  ? <StatusBadge status={sub?.status || "SUBMITTED"} />
                  : <span className="badge-pending ml-2 shrink-0">PENDING</span>
                }
              </div>

              <p className="text-sm text-gray-500 line-clamp-2 mb-4 flex-1">
                {a.description || "No description provided."}
              </p>

              <div className="flex items-center justify-between mt-auto">
                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                  <Calendar className="w-3.5 h-3.5" />
                  <span className={isPast ? "text-red-500 font-medium" : ""}>
                    {new Date(a.deadline).toLocaleDateString()}
                  </span>
                </div>

                {isSubmitted ? (
                  <div className="text-xs text-gray-500">
                    {sub?.grade ? (
                      <span className="font-bold text-blue-600 text-sm">Grade: {sub.grade}</span>
                    ) : (
                      "Awaiting review"
                    )}
                  </div>
                ) : (
                  <button
                    disabled={isPast}
                    onClick={() => { setFile(null); setModal({ open: true, assignment: a }); }}
                    className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {isPast ? "Expired" : "Submit"}
                  </button>
                )}
              </div>
            </motion.div>
          );
        })}

        {filtered.length === 0 && (
          <div className="col-span-3 text-center py-16 text-gray-400">
            No assignments found.
          </div>
        )}
      </div>

      {/* Submit Modal */}
      <Modal
        open={modal.open}
        onClose={() => setModal({ open: false, assignment: null })}
        title={`Submit: ${modal.assignment?.title}`}
      >
        <div className="space-y-4">
          <FileUpload onFileSelect={setFile} label="Upload your submission" />
          <div className="flex gap-3 pt-2">
            <button
              onClick={handleSubmit}
              disabled={submitting || !file}
              className="btn-primary flex-1 flex items-center justify-center gap-2"
            >
              {submitting && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              Submit Assignment
            </button>
            <button onClick={() => setModal({ open: false, assignment: null })} className="btn-secondary flex-1">
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
