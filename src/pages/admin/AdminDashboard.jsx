import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminService } from "../../services";
import DashboardLayout from "../../components/layout/DashboardLayout";
import StatCard from "../../components/ui/StatCard";
import Spinner from "../../components/ui/Spinner";
import { Users, BookOpen, FileText, CheckCircle, Clock, UserCheck, GraduationCap, TrendingUp, PlusCircle, Eye } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import { motion } from "framer-motion";

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444"];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.getDashboard()
      .then((r) => setData(r.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardLayout title="Dashboard"><Spinner /></DashboardLayout>;

  const barData = [
    { name: "Students", value: data.totalStudents },
    { name: "Faculty", value: data.totalFaculty },
    { name: "Assignments", value: data.totalAssignments },
    { name: "Submissions", value: data.totalSubmissions },
    { name: "Reviewed", value: data.reviewedSubmissions },
  ];

  const pieData = [
    { name: "Students", value: data.totalStudents || 0 },
    { name: "Faculty", value: data.totalFaculty || 0 },
  ];

  const submissionPie = [
    { name: "Reviewed", value: data.reviewedSubmissions || 0 },
    { name: "Pending", value: (data.totalSubmissions - data.reviewedSubmissions) || 0 },
  ];

  const pendingRate = data.totalSubmissions > 0
    ? Math.round(((data.totalSubmissions - data.reviewedSubmissions) / data.totalSubmissions) * 100)
    : 0;

  return (
    <DashboardLayout title="Admin Dashboard">
      <div className="space-y-6">

        {/* Stats Row 1 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard title="Total Users" value={data.totalUsers} icon={Users} gradient="bg-gradient-to-br from-blue-500 to-blue-700" />
          <StatCard title="Students" value={data.totalStudents} icon={GraduationCap} gradient="bg-gradient-to-br from-green-500 to-green-700" />
          <StatCard title="Faculty" value={data.totalFaculty} icon={UserCheck} gradient="bg-gradient-to-br from-purple-500 to-purple-700" />
          <StatCard title="Assignments" value={data.totalAssignments} icon={BookOpen} gradient="bg-gradient-to-br from-orange-500 to-orange-700" />
        </div>

        {/* Stats Row 2 */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard title="Total Submissions" value={data.totalSubmissions} icon={FileText} gradient="bg-gradient-to-br from-cyan-500 to-cyan-700" />
          <StatCard title="Reviewed" value={data.reviewedSubmissions} icon={CheckCircle} gradient="bg-gradient-to-br from-emerald-500 to-emerald-700" />
          <div className="card flex items-center gap-4">
            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Pending Rate</p>
              <p className="text-2xl font-bold text-gray-800 dark:text-white">{pendingRate}%</p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card">
          <h3 className="text-base font-semibold text-gray-800 dark:text-white mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Link to="/admin/users" className="flex flex-col items-center gap-2 p-4 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors">
              <PlusCircle className="w-6 h-6 text-blue-600" />
              <span className="text-xs font-medium text-blue-700">Add User</span>
            </Link>
            <Link to="/admin/users" className="flex flex-col items-center gap-2 p-4 bg-purple-50 hover:bg-purple-100 rounded-xl transition-colors">
              <Users className="w-6 h-6 text-purple-600" />
              <span className="text-xs font-medium text-purple-700">Manage Users</span>
            </Link>
            <Link to="/admin/assignments" className="flex flex-col items-center gap-2 p-4 bg-orange-50 hover:bg-orange-100 rounded-xl transition-colors">
              <BookOpen className="w-6 h-6 text-orange-600" />
              <span className="text-xs font-medium text-orange-700">Assignments</span>
            </Link>
            <Link to="/admin/submissions" className="flex flex-col items-center gap-2 p-4 bg-green-50 hover:bg-green-100 rounded-xl transition-colors">
              <Eye className="w-6 h-6 text-green-600" />
              <span className="text-xs font-medium text-green-700">Submissions</span>
            </Link>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Bar Chart */}
          <div className="card lg:col-span-2">
            <h3 className="text-base font-semibold text-gray-800 dark:text-white mb-4">System Overview</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {barData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Pie Charts */}
          <div className="space-y-4">
            <div className="card">
              <h3 className="text-sm font-semibold text-gray-800 dark:text-white mb-2">User Distribution</h3>
              <ResponsiveContainer width="100%" height={120}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={30} outerRadius={50} dataKey="value">
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                  </Pie>
                  <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="card">
              <h3 className="text-sm font-semibold text-gray-800 dark:text-white mb-2">Submission Status</h3>
              <ResponsiveContainer width="100%" height={120}>
                <PieChart>
                  <Pie data={submissionPie} cx="50%" cy="50%" innerRadius={30} outerRadius={50} dataKey="value">
                    {submissionPie.map((_, i) => <Cell key={i} fill={i === 0 ? "#10b981" : "#f59e0b"} />)}
                  </Pie>
                  <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card">
          <h3 className="text-base font-semibold text-gray-800 dark:text-white mb-4">Recent Activity</h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {data.recentActivity?.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-4">No recent activity</p>
            )}
            {data.recentActivity?.map((log) => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
              >
                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/40 rounded-full flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 dark:text-white truncate">{log.userName}</p>
                  <p className="text-xs text-gray-500 truncate">{log.action}</p>
                </div>
                <p className="text-xs text-gray-400 shrink-0">{new Date(log.createdAt).toLocaleString()}</p>
              </motion.div>
            ))}
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
