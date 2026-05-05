import { useEffect, useState } from "react";
import { adminService } from "../../services";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Modal from "../../components/ui/Modal";
import Spinner from "../../components/ui/Spinner";
import { toast } from "react-toastify";
import { Plus, Pencil, Trash2, Search } from "lucide-react";

const ROLES = ["STUDENT", "FACULTY", "ADMIN"];

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState({ totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [page, setPage] = useState(0);
  const [modal, setModal] = useState({ open: false, user: null });
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "STUDENT" });

  const load = () => {
    setLoading(true);
    adminService.getUsers({ search, role: roleFilter || undefined, page, size: 10 })
      .then((r) => { setUsers(r.data.content); setMeta(r.data); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [search, roleFilter, page]);

  const openCreate = () => {
    setForm({ name: "", email: "", password: "", role: "STUDENT" });
    setModal({ open: true, user: null });
  };

  const openEdit = (u) => {
    setForm({ name: u.name, email: u.email, password: "", role: u.role });
    setModal({ open: true, user: u });
  };

  const handleSave = async () => {
    try {
      if (modal.user) {
        await adminService.updateUser(modal.user.id, form);
        toast.success("User updated");
      } else {
        await adminService.createUser(form);
        toast.success("User created");
      }
      setModal({ open: false, user: null });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Error saving user");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this user?")) return;
    try {
      await adminService.deleteUser(id);
      toast.success("User deleted");
      load();
    } catch {
      toast.error("Failed to delete user");
    }
  };

  return (
    <DashboardLayout title="User Management">
      <div className="card">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input className="input pl-9" placeholder="Search users..." value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(0); }} />
          </div>
          <select className="input w-40" value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(0); }}>
            <option value="">All Roles</option>
            {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
          <button onClick={openCreate} className="btn-primary flex items-center gap-2 whitespace-nowrap">
            <Plus className="w-4 h-4" /> Add User
          </button>
        </div>

        {/* Table */}
        {loading ? <Spinner /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-700">
                  {["Name", "Email", "Role", "Joined", "Actions"].map((h) => (
                    <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-gray-700">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold">
                          {u.name[0]}
                        </div>
                        <span className="font-medium text-gray-800 dark:text-white">{u.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gray-500">{u.email}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        u.role === "ADMIN" ? "bg-red-100 text-red-700" :
                        u.role === "FACULTY" ? "bg-purple-100 text-purple-700" :
                        "bg-blue-100 text-blue-700"
                      }`}>{u.role}</span>
                    </td>
                    <td className="py-3 px-4 text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td className="py-3 px-4">
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(u)} className="p-1.5 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors">
                          <Pencil className="w-4 h-4 text-blue-600" />
                        </button>
                        <button onClick={() => handleDelete(u.id)} className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
          <p className="text-sm text-gray-500">Page {page + 1} of {meta.totalPages || 1}</p>
          <div className="flex gap-2">
            <button disabled={page === 0} onClick={() => setPage(p => p - 1)} className="btn-secondary text-sm py-1.5 disabled:opacity-40">Prev</button>
            <button disabled={page + 1 >= meta.totalPages} onClick={() => setPage(p => p + 1)} className="btn-secondary text-sm py-1.5 disabled:opacity-40">Next</button>
          </div>
        </div>
      </div>

      {/* Modal */}
      <Modal open={modal.open} onClose={() => setModal({ open: false, user: null })}
        title={modal.user ? "Edit User" : "Create User"}>
        <div className="space-y-4">
          {[
            { label: "Name", key: "name", type: "text" },
            { label: "Email", key: "email", type: "email" },
            { label: "Password", key: "password", type: "password" },
          ].map(({ label, key, type }) => (
            <div key={key}>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
              <input type={type} className="input" value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
            </div>
          ))}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Role</label>
            <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={handleSave} className="btn-primary flex-1">Save</button>
            <button onClick={() => setModal({ open: false, user: null })} className="btn-secondary flex-1">Cancel</button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
