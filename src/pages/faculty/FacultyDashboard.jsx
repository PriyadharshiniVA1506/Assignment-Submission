import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { assignmentService, submissionService } from "../../services";
import DashboardLayout from "../../components/layout/DashboardLayout";
import StatCard from "../../components/ui/StatCard";
import Spinner from "../../components/ui/Spinner";
import { BookOpen, FileText, CheckCircle, Clock, PlusCircle, Eye, TrendingUp, Users } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from "recharts";
import { motion } from "framer-motion";
import { useAuth } from "../../context/AuthContext";

export default function FacultyDashboard() {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      assignmentService.getAll({ page: 0, size: 100 }),
      assignments.length > 0
        ? submissionService.getByAssignment(assignments[0]?.id)
        : Promise.resolve({ data: [] })
    ])
      .then(([aRes]) => setAssignments(aRes.data.content || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardLayout title="Faculty Dashboard"><Spinner /></DashboardLayout>;

  const now = new Date();
  const active = assignments.filter(a => new Date(a.deadline) > now);
  const expired = assignments.filter(a => new Date(a.deadline) <= now);

  const chartData = assignments.slice(0, 6).map(a => ({
    name: a.title.length > 12 ? a.title.slice(0, 12) + "…" : a.title,
    deadline: new Date(a.deadline) > now ? 1 : 0,
    label: new Date(a.deadline) > now ? "Active" : "Expired",
  }));

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good Morning";
    if (h < 17) return "Good Afternoon";
    return "Good Evening";
  };

  return (
    <DashboardLayout title="Faculty Dashboard">
      <div className="space-y-6">

        {/* Greeting */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl p-6 text-white">
          <h2 className="text-xl font-bold">{greeting()}, {user?.name} 👋</h2>
          <p className="text-blue-200 text-sm mt-1">You have {active.length} active assignment{active.length !== 1 ? "s" : ""} running</p>
          <div className="flex gap-3 mt-4">
            <Link to="/faculty/assignments"
              className="flex items-center gap-2 bg-white text-blue-700 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-50 transition-colors">
              <PlusCircle className="w-4 h-4" /> New Assignment
            </Link>
            <Link to="/faculty/submissions"
              className="flex items-center gap-2 bg-white/20 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-white/30 transition-colors">
              <Eye className="w-4 h-4" /> View Submissions
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <StatCard title="Total Assignments" value={assignments.length} icon={BookOpen} gradient="bg-gradient-to-br from-blue-500 to-blue-700" />
          <StatCard title="Active" value={active.length} icon={Clock} gradient="bg-gradient-to-br from-emerald-500 to-emerald-700" />
          <StatCard title="Expired" value={expired.length} icon={CheckCircle} gradient="bg-gradient-to-br from-orange-500 to-orange-700" />
          <StatCard title="This Month" value={assignments.filter(a => new Date(a.createdAt).getMonth() === now.getMonth()).length} icon={TrendingUp} gradient="bg-gradient-to-br from-purple-500 to-purple-700" />
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Chart */}
          <div className="card">
            <h3 className="text-base font-semibold text-gray-800 dark:text-white mb-4">Assignment Status</h3>
            {assignments.length === 0 ? (
              <p className="text-center text-gray-400 py-8">No assignments yet</p>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis hide />
                  <Tooltip formatter={(v, n, p) => [p.payload.label, "Status"]} />
                  <Bar dataKey="deadline" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, i) => (
                      <Cell key={i} fill={entry.deadline ? "#10b981" : "#f59e0b"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Quick Actions */}
          <div className="card">
            <h3 className="text-base font-semibold text-gray-800 dark:text-white mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { to: "/faculty/assignments", icon: PlusCircle, label: "Create Assignment", color: "bg-blue-50 text-blue-600 hover:bg-blue-100" },
                { to: "/faculty/submissions", icon: FileText, label: "Grade Submissions", color: "bg-green-50 text-green-600 hover:bg-green-100" },
                { to: "/faculty/assignments", icon: BookOpen, label: "My Assignments", color: "bg-purple-50 text-purple-600 hover:bg-purple-100" },
                { to: "/faculty/submissions", icon: Users, label: "Student Work", color: "bg-orange-50 text-orange-600 hover:bg-orange-100" },
              ].map(({ to, icon: Icon, label, color }) => (
                <Link key={label} to={to}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl transition-colors ${color}`}>
                  <Icon className="w-6 h-6" />
                  <span className="text-xs font-medium text-center">{label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Assignments */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-gray-800 dark:text-white">Recent Assignments</h3>
            <Link to="/faculty/assignments" className="text-sm text-blue-600 hover:underline">View all</Link>
          </div>
          {assignments.length === 0 ? (
            <div className="text-center py-10">
              <BookOpen className="w-10 h-10 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-400 text-sm">No assignments yet. Create your first one!</p>
              <Link to="/faculty/assignments" className="mt-3 inline-flex items-center gap-1 text-blue-600 text-sm font-medium hover:underline">
                <PlusCircle className="w-4 h-4" /> Create Assignment
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {assignments.slice(0, 6).map((a, i) => (
                <motion.div key={a.id}
                  initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl hover:bg-gray-100 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center shrink-0">
                      <BookOpen className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-800 dark:text-white text-sm">{a.title}</p>
                      <p className="text-xs text-gray-500">Due: {new Date(a.deadline).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                    new Date(a.deadline) > now ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                  }`}>
                    {new Date(a.deadline) > now ? "Active" : "Expired"}
                  </span>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
