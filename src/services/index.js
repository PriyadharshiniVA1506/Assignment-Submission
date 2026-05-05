import api from "./api";

export const authService = {
  register: (data) => api.post("/api/auth/register", data),
  login: (data) => api.post("/api/auth/login", data),
  logout: () => api.post("/api/auth/logout"),
};

export const adminService = {
  getDashboard: () => api.get("/api/admin/dashboard"),
  getUsers: (params) => api.get("/api/admin/users", { params }),
  createUser: (data) => api.post("/api/admin/users", data),
  updateUser: (id, data) => api.put(`/api/admin/users/${id}`, data),
  deleteUser: (id) => api.delete(`/api/admin/users/${id}`),
};

export const assignmentService = {
  getAll: (params) => api.get("/api/assignments", { params }),
  getById: (id) => api.get(`/api/assignments/${id}`),
  create: (data) => api.post("/api/assignments", data),
  update: (id, data) => api.put(`/api/assignments/${id}`, data),
  delete: (id) => api.delete(`/api/assignments/${id}`),
};

export const submissionService = {
  submit: (assignmentId, file) => {
    const form = new FormData();
    form.append("assignmentId", assignmentId);
    form.append("file", file);
    return api.post("/api/submissions", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  mySubmissions: () => api.get("/api/submissions/my"),
  byAssignment: (id, params) => api.get(`/api/submissions/assignment/${id}`, { params }),
  grade: (id, data) => api.put(`/api/submissions/grade/${id}`, data),
};
