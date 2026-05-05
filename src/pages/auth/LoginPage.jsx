import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { toast } from "react-toastify";
import { Eye, EyeOff, Loader2, ShieldCheck, BookOpen, GraduationCap, CheckCircle, FileText, Users, Award, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const roles = [
  { key: "ADMIN",   label: "Admin",   icon: ShieldCheck,   desc: "Manage users & system settings" },
  { key: "FACULTY", label: "Faculty", icon: BookOpen,      desc: "Create assignments & grade submissions" },
  { key: "STUDENT", label: "Student", icon: GraduationCap, desc: "Submit assignments & view grades" },
];

const features = [
  { icon: FileText,     text: "Submit assignments with file upload" },
  { icon: CheckCircle,  text: "Real-time grading & feedback" },
  { icon: Users,        text: "Role-based access control" },
  { icon: Award,        text: "Track academic progress" },
];

const illustrations = {
  ADMIN: (
    <svg viewBox="0 0 400 300" className="w-full max-w-xs" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="200" cy="120" r="80" fill="white" fillOpacity="0.1"/>
      <rect x="140" y="80" width="120" height="90" rx="10" fill="white" fillOpacity="0.2"/>
      <rect x="155" y="95" width="90" height="8" rx="4" fill="white" fillOpacity="0.6"/>
      <rect x="155" y="110" width="70" height="8" rx="4" fill="white" fillOpacity="0.4"/>
      <rect x="155" y="125" width="80" height="8" rx="4" fill="white" fillOpacity="0.4"/>
      <rect x="155" y="140" width="50" height="8" rx="4" fill="white" fillOpacity="0.3"/>
      <circle cx="200" cy="55" r="25" fill="white" fillOpacity="0.2"/>
      <circle cx="200" cy="50" r="12" fill="white" fillOpacity="0.5"/>
      <path d="M185 75 Q200 65 215 75" stroke="white" strokeWidth="2" strokeOpacity="0.5" fill="none"/>
      <circle cx="130" cy="180" r="15" fill="white" fillOpacity="0.15"/>
      <circle cx="270" cy="170" r="20" fill="white" fillOpacity="0.15"/>
      <circle cx="160" cy="220" r="10" fill="white" fillOpacity="0.1"/>
      <path d="M120 200 L280 200" stroke="white" strokeWidth="1" strokeOpacity="0.2" strokeDasharray="5 5"/>
    </svg>
  ),
  FACULTY: (
    <svg viewBox="0 0 400 300" className="w-full max-w-xs" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="80" y="60" width="240" height="160" rx="12" fill="white" fillOpacity="0.1"/>
      <rect x="80" y="60" width="240" height="30" rx="12" fill="white" fillOpacity="0.2"/>
      <circle cx="100" cy="75" r="6" fill="white" fillOpacity="0.5"/>
      <circle cx="120" cy="75" r="6" fill="white" fillOpacity="0.3"/>
      <circle cx="140" cy="75" r="6" fill="white" fillOpacity="0.2"/>
      <rect x="100" y="110" width="80" height="8" rx="4" fill="white" fillOpacity="0.5"/>
      <rect x="100" y="125" width="60" height="6" rx="3" fill="white" fillOpacity="0.3"/>
      <rect x="100" y="145" width="180" height="6" rx="3" fill="white" fillOpacity="0.3"/>
      <rect x="100" y="158" width="150" height="6" rx="3" fill="white" fillOpacity="0.3"/>
      <rect x="100" y="171" width="170" height="6" rx="3" fill="white" fillOpacity="0.3"/>
      <rect x="100" y="190" width="60" height="20" rx="6" fill="white" fillOpacity="0.4"/>
      <circle cx="320" cy="100" r="30" fill="white" fillOpacity="0.1"/>
      <path d="M305 100 L315 110 L335 90" stroke="white" strokeWidth="3" strokeOpacity="0.6" strokeLinecap="round"/>
    </svg>
  ),
  STUDENT: (
    <svg viewBox="0 0 400 300" className="w-full max-w-xs" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="200" cy="100" r="40" fill="white" fillOpacity="0.15"/>
      <circle cx="200" cy="90" r="20" fill="white" fillOpacity="0.4"/>
      <path d="M170 130 Q200 115 230 130 L235 180 H165 Z" fill="white" fillOpacity="0.2"/>
      <rect x="120" y="160" width="160" height="100" rx="10" fill="white" fillOpacity="0.1"/>
      <rect x="135" y="175" width="130" height="8" rx="4" fill="white" fillOpacity="0.5"/>
      <rect x="135" y="190" width="100" height="6" rx="3" fill="white" fillOpacity="0.3"/>
      <rect x="135" y="203" width="115" height="6" rx="3" fill="white" fillOpacity="0.3"/>
      <rect x="135" y="216" width="90" height="6" rx="3" fill="white" fillOpacity="0.3"/>
      <path d="M160 50 L200 30 L240 50 L200 70 Z" fill="white" fillOpacity="0.3"/>
      <circle cx="310" cy="80" r="20" fill="white" fillOpacity="0.1"/>
      <circle cx="90" cy="150" r="15" fill="white" fillOpacity="0.1"/>
    </svg>
  ),
};

export default function LoginPage() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState("STUDENT");
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPw, setShowPw] = useState(false);

  const active = roles.find(r => r.key === selectedRole);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const user = await login(form);
      if (user.role !== selectedRole) {
        toast.error(`This account is not a ${selectedRole.toLowerCase()} account`);
        return;
      }
      toast.success(`Welcome back, ${user.name}!`);
      navigate({ ADMIN: "/admin", FACULTY: "/faculty", STUDENT: "/student" }[user.role] || "/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid email or password");
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-gradient-to-br from-blue-900 via-blue-800 to-blue-600 p-12 text-white">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-bold">EduSubmit</span>
        </div>

        {/* Illustration + Title */}
        <motion.div
          key={selectedRole}
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center text-center"
        >
          <div className="w-72 h-56 flex items-center justify-center mb-6">
            {illustrations[selectedRole]}
          </div>
          <h2 className="text-3xl font-bold mb-2">{active.label} Portal</h2>
          <p className="text-blue-200 text-base max-w-xs">{active.desc}</p>
        </motion.div>

        {/* Features */}
        <div className="space-y-3">
          <p className="text-blue-300 text-xs font-semibold uppercase tracking-wider mb-2">Platform Features</p>
          {features.map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-3">
              <div className="w-8 h-8 bg-white/15 rounded-lg flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4 text-blue-200" />
              </div>
              <span className="text-blue-100 text-sm">{text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-6 bg-gray-50">
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          {/* Mobile Logo */}
          <div className="flex items-center justify-center gap-2 mb-8 lg:hidden">
            <GraduationCap className="w-8 h-8 text-blue-600" />
            <span className="text-2xl font-bold text-gray-900">EduSubmit</span>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Welcome back 👋</h2>
                <p className="text-gray-500 text-sm">Select your role and sign in to continue</p>
              </div>
              <Link to="/" className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-medium bg-blue-50 hover:bg-blue-100 px-3 py-2 rounded-lg transition-colors">
                <ArrowLeft className="w-4 h-4" />
                Home
              </Link>
            </div>

            {/* Role Tabs */}
            <div className="flex gap-2 mb-5 p-1 bg-blue-50 rounded-xl">
              {roles.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setSelectedRole(key)}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-lg text-sm font-medium transition-all ${
                    selectedRole === key
                      ? "bg-blue-600 text-white shadow"
                      : "text-blue-600 hover:bg-blue-100"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{label}</span>
                </button>
              ))}
            </div>

            {/* Role badge */}
            <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-100 rounded-lg mb-5">
              <active.icon className="w-4 h-4 text-blue-600 shrink-0" />
              <span className="text-xs text-blue-700 font-medium">{active.desc}</span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                <input
                  type="email" required className="input"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <div className="relative">
                  <input
                    type={showPw ? "text" : "password"} required className="input pr-10"
                    placeholder="••••••••"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                  />
                  <button type="button" onClick={() => setShowPw(!showPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors disabled:opacity-50">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <active.icon className="w-4 h-4" />}
                Sign In as {active.label}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-gray-100 text-center">
              <p className="text-xs text-gray-400">
                🔒 Secure login · Contact your administrator for account access
              </p>
            </div>
          </div>

          <p className="text-center text-xs text-gray-400 mt-4">
            © {new Date().getFullYear()} EduSubmit · Assignment Submission & Review System
          </p>
        </motion.div>
      </div>
    </div>
  );
}
