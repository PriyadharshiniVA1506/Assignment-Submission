import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import ProtectedRoute from "./components/ui/ProtectedRoute";

import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";

import AdminDashboard from "./pages/admin/AdminDashboard";
import UserManagement from "./pages/admin/UserManagement";
import AdminAssignments from "./pages/admin/AdminAssignments";
import AdminSubmissions from "./pages/admin/AdminSubmissions";

import FacultyDashboard from "./pages/faculty/FacultyDashboard";
import FacultyAssignments from "./pages/faculty/FacultyAssignments";
import FacultySubmissions from "./pages/faculty/FacultySubmissions";

import StudentDashboard from "./pages/student/StudentDashboard";
import StudentAssignments from "./pages/student/StudentAssignments";
import StudentSubmissions from "./pages/student/StudentSubmissions";

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<Navigate to="/login" replace />} />

            {/* Admin */}
            <Route path="/admin" element={<ProtectedRoute roles={["ADMIN"]}><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute roles={["ADMIN"]}><UserManagement /></ProtectedRoute>} />
            <Route path="/admin/assignments" element={<ProtectedRoute roles={["ADMIN"]}><AdminAssignments /></ProtectedRoute>} />
            <Route path="/admin/submissions" element={<ProtectedRoute roles={["ADMIN"]}><AdminSubmissions /></ProtectedRoute>} />

            {/* Faculty */}
            <Route path="/faculty" element={<ProtectedRoute roles={["FACULTY"]}><FacultyDashboard /></ProtectedRoute>} />
            <Route path="/faculty/assignments" element={<ProtectedRoute roles={["FACULTY"]}><FacultyAssignments /></ProtectedRoute>} />
            <Route path="/faculty/submissions" element={<ProtectedRoute roles={["FACULTY"]}><FacultySubmissions /></ProtectedRoute>} />

            {/* Student */}
            <Route path="/student" element={<ProtectedRoute roles={["STUDENT"]}><StudentDashboard /></ProtectedRoute>} />
            <Route path="/student/assignments" element={<ProtectedRoute roles={["STUDENT"]}><StudentAssignments /></ProtectedRoute>} />
            <Route path="/student/submissions" element={<ProtectedRoute roles={["STUDENT"]}><StudentSubmissions /></ProtectedRoute>} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>

        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnHover
          theme="colored"
        />
      </AuthProvider>
    </ThemeProvider>
  );
}
