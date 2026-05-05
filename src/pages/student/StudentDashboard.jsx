import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { submissionService, assignmentService } from "../../services";
import DashboardLayout from "../../components/layout/DashboardLayout";
import StatCard from "../../components/ui/StatCard";
import StatusBadge from "../../components/ui/StatusBadge";
import Spinner from "../../components/ui/Spinner";
import { FileText, CheckCircle, Clock, Award, BookOpen, Upload, TrendingUp, AlertCircle } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { motion } from "framer-motion";
import { useAuth } from "../../context/AuthContext";

export default function StudentDashboard() {
  const { user } = useAuth();
  const [submissions, setSubmissions] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      submissionService.mySubmissions(),
      assignmentService.getAll({ page: 0, size: 100 }),
    ])
      .then(([sRes, aRes]) => {
        setSubmissions(sRes.data || []);
        setAssignments(aRes.data.content || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardLayout title="My Dashboard"><Spinner /></DashboardLayout>;

  const now = new Date();
  const reviewed = submissions.filter(s => s.status === "REVIEWED").length;
  const pending = submissions.filter(s => s.status === "SUBMITTED").length;
  const graded = submissions.filter(s => s.grade).length;
  const activeAssignments = assignments.filter(a => new Date(a.deadline) > now);
  const submittedIds = new Set(submissions.map(s => s.assignmentId));
  const notSubmitted = activeAssignments.filter(a => !submittedIds.has(a.id));

  const pieData = [
    { name: "Reviewed", value: reviewed },
    { name: "Pending", value: pending },
    { name: "Not Submitted", value: notSubmitted.length },
  ];
  const COLORS = ["#10b981", "#3b82f6", "#f59e0b"];

  const grades = submissions.filter(s => s.grade).map(s => s.grade);
  const gradeCount = grades.reduce((acc, g) => { acc[g] = (acc[g] || 0) + 1; return acc; }, {});

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good Morning";
    if (h < 17) return "Good Afternoon";
    return "Good Evening";
  };

  return (
    <DashboardLayout title="My Dashboard">
      <div className="space-y-6">

        {/* Greeting Banner */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl p-6 text-white">
          <h2 className="text-xl font-bold">{greeting()}, {user?.name} 👋</h2>
          <p className="text-blue-200 text-sm mt-1">
            {notSubmitted.length > 0
              ? `You have ${notSubmitted.length} pending assignment${notSubmitted.length > 1 ? "s" : ""} to submit`
              : "You're all caught up! Great work 🎉"}
          </p>
          <div className="flex gap-3 mt-4">
            <Link to="/student/assignments"
              className="flex items-center gap-2 bg-white text-blue-700 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-50 transition-colors">
              <BookOpen className="w-4 h-4" /> View Assignments
            </Link>
            <Link to="/student/submissions"
              className="flex items-center gap-2 bg-white/20 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-white/30 transition-colors">
              <FileText className="w-4 h-4" /> My Submissions
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <StatCard title="Submissions" value={submissions.length} icon={FileText} gradient="bg-gradient-to-br from-blue-500 to-blue-700" />
          <StatCard title="Reviewed" value={reviewed} icon={CheckCircle} gradient="bg-gradient-to-br from-emerald-500 to-emerald-700" />
          <StatCard title="Graded" value={graded} icon={Award} gradient="bg-gradient-to-br from-purple-500 to-purple-700" />
          <StatCard title="Pending" value={notSubmitted.length} icon={Clock} gradient="bg-gradient-to-br from-orange-500 to-orange-700" />
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Submission Status Pie */}
          <div className="card">
            <h3 className="text-base font-semibold text-gray-800 dark:text-white mb-4">Submission Overview</h3>
            {submissions.length === 0 && notSubmitted.length === 0 ? (
              <p className="text-center text-gray-400 py-8">No data yet</p>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, value }) => value > 0 ? `${name}: ${value}` : ""}>
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                  </Pie>
                  <Tooltip />
                  <Legend iconSize={10} wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Pending Assignments */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-gray-800 dark:text-white">Pending Submissions</h3>
              <span className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded-full font-medium">{notSubmitted.length} pending</span>
            </div>
            {notSubmitted.length === 0 ? (
              <div className="text-center py-6">
                <CheckCircle className="w-10 h-10 text-green-400 mx-auto mb-2" />
                <p className="text-gray-400 text-sm">All assignments submitted!</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {notSubmitted.map((a, i) => (
                  <motion.div key={a.id}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
                    className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-100">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-orange-500 shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-gray-800">{a.title}</p>
                        <p className="text-xs text-gray-500">Due: {new Date(a.deadline).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <Link to="/student/assignments"
                      className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-1">
                      <Upload className="w-3 h-3" /> Submit
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Grades Summary */}
        {graded > 0 && (
          <div className="card">
            <h3 className="text-base font-semibold text-gray-800 dark:text-white mb-4">My Grades</h3>
            <div className="flex flex-wrap gap-3">
              {Object.entries(gradeCount).map(([grade, count]) => (
                <div key={grade} className="flex flex-col items-center bg-blue-50 rounded-xl p-4 min-w-[80px]">
                  <span className="text-2xl font-bold text-blue-600">{grade}</span>
                  <span className="text-xs text-gray-500 mt-1">{count} time{count > 1 ? "s" : ""}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Submission History */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-gray-800 dark:text-white">Recent Submissions</h3>
            <Link to="/student/submissions" className="text-sm text-blue-600 hover:underline">View all</Link>
          </div>
          {submissions.length === 0 ? (
            <div className="text-center py-10">
              <Upload className="w-10 h-10 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-400 text-sm">No submissions yet</p>
              <Link to="/student/assignments" className="mt-2 inline-flex items-center gap-1 text-blue-600 text-sm font-medium hover:underline">
                <BookOpen className="w-4 h-4" /> Browse Assignments
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {submissions.slice(0, 5).map((s, i) => (
                <motion.div key={s.id}
                  initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-800 dark:text-white text-sm">{s.assignmentTitle}</p>
                      <p className="text-xs text-gray-500">{new Date(s.submittedAt).toLocaleString()}</p>
                      {s.feedback && <p className="text-xs text-gray-400 italic mt-0.5">"{s.feedback}"</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    {s.grade && <span className="text-lg font-bold text-blue-600">{s.grade}</span>}
                    <StatusBadge status={s.status} />
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

      </div>
    </DashboardLayout>
  );
}
