import { useEffect, useState } from "react";
import { assignmentService } from "../../services";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Modal from "../../components/ui/Modal";
import Spinner from "../../components/ui/Spinner";
import { toast } from "react-toastify";
import { Plus, Pencil, Trash2, Calendar, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

export default function FacultyAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, item: null });
  const [form, setForm] = useState({ title: "", description: "", deadline: "" });
  const navigate = useNavigate();

  const load = () => {
    setLoading(true);
    assignmentService.getAll({ page: 0, size: 50 })
      .then((r) => setAssignments(r.data.content || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setForm({ title: "", description: "", deadline: "" });
    setModal({ open: true, item: null });
  };

  const openEdit = (a) => {
    setForm({ title: a.title, description: a.description || "", deadline: a.deadline?.slice(0, 16) });
    setModal({ open: true, item: a });
  };

  const handleSave = async () => {
    try {
      const payload = { ...form, deadline: new Date(form.deadline).toISOString() };
      if (modal.item) {
        await assignmentService.update(modal.item.id, payload);
        toast.success("Assignment updated");
      } else {
        await assignmentService.create(payload);
        toast.success("Assignment created");
      }
      setModal({ open: false, item: null });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Error saving assignment");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this assignment?")) return;
    try {
      await assignmentService.delete(id);
      toast.success("Deleted");
      load();
    } catch { toast.error("Failed to delete"); }
  };

  return (
    <DashboardLayout title="Assignments">
      <div className="flex justify-end mb-4">
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> New Assignment
        </button>
      </div>

      {loading ? <Spinner /> : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {assignments.map((a, i) => (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="card hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold text-gray-800 dark:text-white line-clamp-2">{a.title}</h3>
                <div className="flex gap-1 shrink-0 ml-2">
                  <button onClick={() => openEdit(a)} className="p-1.5 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg">
                    <Pencil className="w-3.5 h-3.5 text-blue-600" />
                  </button>
                  <button onClick={() => handleDelete(a.id)} className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg">
                    <Trash2 className="w-3.5 h-3.5 text-red-500" />
                  </button>
                </div>
              </div>
              <p className="text-sm text-gray-500 line-clamp-2 mb-4">{a.description || "No description"}</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                  <Calendar className="w-3.5 h-3.5" />
                  {new Date(a.deadline).toLocaleDateString()}
                </div>
                <button
                  onClick={() => navigate(`/faculty/submissions?assignmentId=${a.id}`)}
                  className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium"
                >
                  View Submissions <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <Modal open={modal.open} onClose={() => setModal({ open: false, item: null })}
        title={modal.item ? "Edit Assignment" : "New Assignment"}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title</label>
            <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
            <textarea className="input h-24 resize-none" value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Deadline</label>
            <input type="datetime-local" className="input" value={form.deadline}
              onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={handleSave} className="btn-primary flex-1">Save</button>
            <button onClick={() => setModal({ open: false, item: null })} className="btn-secondary flex-1">Cancel</button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
