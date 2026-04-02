import { useMemo, useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Modules from "./pages/Modules";
import Average from "./pages/Average";
import Admin from "./pages/Admin";
import Transcript from "./pages/Transcript";
import Claims from "./pages/Claims";
import StudentManagement from "./pages/actors/StudentManagement";
import ProfessorManagement from "./pages/actors/ProfessorManagement";
import AdminManagement from "./pages/actors/AdminManagement";
import { Search, Plus, User, BookOpen, Trash2, FileText, TrendingUp, Award } from "lucide-react";
import api from "./services/api";
import Card from "./components/Card";
import Table from "./components/Table";
import Button from "./components/Button";
import Input from "./components/Input";
import Badge from "./components/Badge";

// Notes component - inline to avoid path issues
function Notes({ user, onRefresh }) {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(user?.role === "admin" ? "saisi" : "all");
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    loadNotes();
  }, []);

  useEffect(() => {
    if (user?.role !== "admin") {
      setStatusFilter("all");
    }
  }, [user?.role]);

  const loadNotes = async () => {
    setLoading(true);
    try {
      const res = await api.get("/notes");
      setNotes(res.data || []);
    } catch (err) {
      console.error("Error loading notes:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer cette note ?")) {
      try {
        await api.delete(`/notes/${id}`);
        loadNotes();
      } catch (err) {
        console.error("Error deleting note:", err);
        alert("Erreur lors de la suppression");
      }
    }
  };

  const getNoteBadge = (note) => {
    const value = parseFloat(note);
    if (value >= 16) return { variant: "success", label: "Excellent" };
    if (value >= 14) return { variant: "primary", label: "Bien" };
    if (value >= 12) return { variant: "info", label: "Assez bien" };
    if (value >= 10) return { variant: "warning", label: "Passable" };
    return { variant: "danger", label: "Insuffisant" };
  };

  const getStatusBadge = (status) => {
    if (status === "publie") return { variant: "success", label: "Publie" };
    if (status === "valide") return { variant: "primary", label: "Valide" };
    return { variant: "warning", label: "Saisi" };
  };

  const updateStatus = async (id, action) => {
    try {
      await api.post(`/notes/${id}/${action}`);
      loadNotes();
    } catch (err) {
      console.error(`Error ${action} note:`, err);
      alert("Action impossible");
    }
  };

  const columns = [
    {
      header: "Étudiant",
      key: "student_id",
      render: (row) => (
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "10px",
              backgroundColor: "#ecfdf5",
              color: "#10b981",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <User size={20} />
          </div>
          <div>
            <div style={{ fontWeight: "500", color: "#1e293b" }}>
              {row.student?.name || "Étudiant"}
            </div>
            <div style={{ fontSize: "12px", color: "#94a3b8" }}>
              ID: {row.student_id}
            </div>
          </div>
        </div>
      ),
    },
    {
      header: "Module",
      key: "module_id",
      render: (row) => (
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <BookOpen size={16} style={{ color: "#94a3b8" }} />
          <span style={{ color: "#64748b" }}>{row.module?.name || `Module ${row.module_id}`}</span>
        </div>
      ),
    },
    {
      header: "Note",
      key: "note",
      render: (row) => {
        const badge = getNoteBadge(row.note);
        return (
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <span
              style={{
                fontSize: "20px",
                fontWeight: "700",
                color: "#1e293b",
              }}
            >
              {row.note || "-"}
            </span>
            <Badge variant={badge.variant}>{badge.label}</Badge>
          </div>
        );
      },
    },
    {
      header: "Date",
      key: "created_at",
      render: (row) => (
        <span style={{ color: "#64748b", fontSize: "14px" }}>
          {row.created_at ? new Date(row.created_at).toLocaleDateString("fr-FR") : "-"}
        </span>
      ),
    },
    {
      header: "Workflow",
      key: "status",
      render: (row) => {
        const s = getStatusBadge(row.status);
        return <Badge variant={s.variant}>{s.label}</Badge>;
      },
    },
    {
      header: "Actions",
      key: "actions",
      render: (row) => (
        <div style={{ display: "flex", gap: "8px" }}>
          {user?.role === "admin" && row.status === "saisi" && (
            <Button size="sm" variant="ghost" onClick={() => updateStatus(row.id, "validate")}>
              Valider
            </Button>
          )}
          {user?.role === "admin" && row.status === "valide" && (
            <Button size="sm" variant="ghost" onClick={() => updateStatus(row.id, "publish")}>
              Publier
            </Button>
          )}
          {(user?.role === "admin" || user?.role === "professor") && (
            <Button size="sm" variant="ghost" onClick={() => handleDelete(row.id)}>
              <Trash2 size={16} style={{ color: "#ef4444" }} />
            </Button>
          )}
        </div>
      ),
    },
  ];

  const filteredNotes = notes.filter((n) => {
    const searchLower = search.toLowerCase();
    const matchesStatus = statusFilter === "all" || n.status === statusFilter;
    if (!matchesStatus) return false;
    return (
      String(n.student_id).includes(searchLower) ||
      String(n.module_id).includes(searchLower) ||
      String(n.note).includes(searchLower)
    );
  });

  const headerStyles = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "24px",
    flexWrap: "wrap",
    gap: "16px",
  };

  const titleSectionStyles = {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  };

  const titleStyles = {
    fontSize: "24px",
    fontWeight: "700",
    color: "#1e293b",
    margin: 0,
  };

  const subtitleStyles = {
    fontSize: "14px",
    color: "#64748b",
    margin: 0,
  };

  const statsRowStyles = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "16px",
    marginBottom: "24px",
  };

  const statCardStyles = {
    backgroundColor: "#ffffff",
    borderRadius: "14px",
    padding: "20px",
    border: "1px solid #e2e8f0",
    display: "flex",
    alignItems: "center",
    gap: "16px",
    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
  };

  const statIconStyles = {
    width: "48px",
    height: "48px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fffbeb",
    color: "#f59e0b",
  };

  // Calculate stats
  const averageNote = notes.length > 0
    ? (notes.reduce((acc, n) => acc + parseFloat(n.note || 0), 0) / notes.length).toFixed(2)
    : "0";

  const maxNote = notes.length > 0
    ? Math.max(...notes.map((n) => parseFloat(n.note || 0)))
    : "0";

  return (
    <div style={{ animation: "fadeIn 0.4s ease-out" }}>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Header */}
      <div style={headerStyles}>
        <div style={titleSectionStyles}>
          <h1 style={titleStyles}>Notes</h1>
          <p style={subtitleStyles}>Gérez les notes des étudiants</p>
        </div>
        {(user?.role === "admin" || user?.role === "professor" || user?.role === "teacher") && (
          <Button onClick={() => setShowAddModal(true)}>
            <Plus size={18} />
            Ajouter une note
          </Button>
        )}
      </div>

      {/* Stats */}
      <div style={statsRowStyles}>
        <div style={statCardStyles}>
          <div style={statIconStyles}>
            <FileText size={24} />
          </div>
          <div>
            <div style={{ fontSize: "28px", fontWeight: "700", color: "#1e293b" }}>
              {notes.length}
            </div>
            <div style={{ fontSize: "14px", color: "#64748b" }}>
              Total Notes
            </div>
          </div>
        </div>
        <div style={statCardStyles}>
          <div
            style={{
              ...statIconStyles,
              backgroundColor: "#eef2ff",
              color: "#6366f1",
            }}
          >
            <TrendingUp size={24} />
          </div>
          <div>
            <div style={{ fontSize: "28px", fontWeight: "700", color: "#1e293b" }}>
              {averageNote}
            </div>
            <div style={{ fontSize: "14px", color: "#64748b" }}>
              Moyenne
            </div>
          </div>
        </div>
        <div style={statCardStyles}>
          <div
            style={{
              ...statIconStyles,
              backgroundColor: "#ecfdf5",
              color: "#10b981",
            }}
          >
            <Award size={24} />
          </div>
          <div>
            <div style={{ fontSize: "28px", fontWeight: "700", color: "#1e293b" }}>
              {maxNote}
            </div>
            <div style={{ fontSize: "14px", color: "#64748b" }}>
              Meilleure Note
            </div>
          </div>
        </div>
      </div>

      {/* Search & Table */}
      <Card>
        <div style={{ display: "flex", gap: "12px", marginBottom: "20px", flexWrap: "wrap" }}>
          <div style={{ maxWidth: "320px", flex: 1 }}>
            <Input
              placeholder="Rechercher une note..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              icon={<Search size={18} />}
            />
          </div>
          {user?.role === "admin" && (
            <div style={{ minWidth: "220px" }}>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{ width: "100%", padding: "12px 14px", borderRadius: "10px", border: "1.5px solid #e5e7eb" }}
              >
                <option value="saisi">En attente de validation</option>
                <option value="valide">Validees (a publier)</option>
                <option value="publie">Publiees</option>
                <option value="all">Toutes les notes</option>
              </select>
            </div>
          )}
        </div>
        <Table
          columns={columns}
          data={filteredNotes}
          loading={loading}
          emptyMessage="Aucune note trouvée"
        />
      </Card>

      {/* Add Note Modal */}
      {showAddModal && (
        <AddNoteForm
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            setShowAddModal(false);
            loadNotes();
          }}
        />
      )}
    </div>
  );
}

// Add Note Form Component
function AddNoteForm({ onClose, onSuccess }) {
  const [studentId, setStudentId] = useState("");
  const [moduleId, setModuleId] = useState("");
  const [cc, setCc] = useState("");
  const [tp, setTp] = useState("");
  const [ds, setDs] = useState("");
  const [retakeDs, setRetakeDs] = useState("");
  const [semester, setSemester] = useState("S1");
  const [department, setDepartment] = useState("");
  const [modules, setModules] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadModules = async () => {
      try {
        const res = await api.get(`/modules?semester=${semester}`);
        setModules(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Error loading modules for notes:", err);
        setModules([]);
      }
    };
    loadModules();
    setModuleId("");
    setDepartment("");
  }, [semester]);

  useEffect(() => {
    const loadStudents = async () => {
      try {
        const res = await api.get(`/notes/students?semester=${semester}`);
        setStudents(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Error loading students for notes:", err);
        setStudents([]);
      }
    };
    loadStudents();
    setStudentId("");
  }, [semester]);

  const departments = useMemo(() => {
    return [...new Set(students.map((s) => s.department).filter(Boolean))];
  }, [students]);

  const filteredStudents = useMemo(() => {
    if (!department) return students;
    return students.filter((s) => s.department === department);
  }, [students, department]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/notes", {
        student_id: studentId,
        module_id: moduleId,
        cc: cc || null,
        tp: tp || null,
        ds: ds || null,
        retake_ds: retakeDs || null,
      });
      onSuccess();
    } catch (err) {
      console.error("Error creating note:", err);
      alert("Erreur lors de l'ajout de la note");
    } finally {
      setLoading(false);
    }
  };

  const overlayStyles = {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
    animation: "fadeIn 0.2s ease-out",
  };

  const modalStyles = {
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    padding: "32px",
    width: "100%",
    maxWidth: "480px",
    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
    animation: "fadeIn 0.3s ease-out",
  };

  const headerStyles = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "24px",
  };

  const titleStyles = {
    fontSize: "20px",
    fontWeight: "700",
    margin: 0,
    color: "#1e293b",
  };

  const closeButtonStyles = {
    background: "none",
    border: "none",
    cursor: "pointer",
    color: "#94a3b8",
    padding: "4px",
  };

  const formStyles = {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  };

  const footerStyles = {
    display: "flex",
    justifyContent: "flex-end",
    gap: "12px",
    marginTop: "24px",
  };

  return (
    <div style={overlayStyles} onClick={onClose}>
      <div style={modalStyles} onClick={(e) => e.stopPropagation()}>
        <div style={headerStyles}>
          <h2 style={titleStyles}>Ajouter une Note</h2>
          <button style={closeButtonStyles} onClick={onClose}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} style={formStyles}>
          <div>
            <label style={{ fontSize: "14px", fontWeight: "500", color: "#374151", display: "block", marginBottom: "6px" }}>
              Departement
            </label>
            <select
              value={department}
              onChange={(e) => {
                setDepartment(e.target.value);
                setStudentId("");
              }}
              style={{ width: "100%", padding: "12px 14px", borderRadius: "10px", border: "1.5px solid #e5e7eb" }}
            >
              <option value="">Tous les departements</option>
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ fontSize: "14px", fontWeight: "500", color: "#374151", display: "block", marginBottom: "6px" }}>
              Etudiant
            </label>
            <select
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              style={{ width: "100%", padding: "12px 14px", borderRadius: "10px", border: "1.5px solid #e5e7eb" }}
              required
            >
              <option value="">Selectionner un etudiant</option>
              {filteredStudents.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.department || "N/A"})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ fontSize: "14px", fontWeight: "500", color: "#374151", display: "block", marginBottom: "6px" }}>
              Semestre
            </label>
            <select
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              style={{ width: "100%", padding: "12px 14px", borderRadius: "10px", border: "1.5px solid #e5e7eb" }}
            >
              <option value="S1">Semestre 1</option>
              <option value="S2">Semestre 2</option>
            </select>
          </div>
          <div>
            <label style={{ fontSize: "14px", fontWeight: "500", color: "#374151", display: "block", marginBottom: "6px" }}>
              Matiere
            </label>
            <select
              value={moduleId}
              onChange={(e) => setModuleId(e.target.value)}
              style={{ width: "100%", padding: "12px 14px", borderRadius: "10px", border: "1.5px solid #e5e7eb" }}
              required
            >
              <option value="">Selectionner une matiere</option>
              {modules.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.semester})
                </option>
              ))}
            </select>
          </div>
          <Input
            label="CC"
            type="number"
            min="0"
            max="20"
            step="0.01"
            placeholder="Ex: 14"
            value={cc}
            onChange={(e) => setCc(e.target.value)}
          />
          <Input
            label="TP"
            type="number"
            min="0"
            max="20"
            step="0.01"
            placeholder="Ex: 16"
            value={tp}
            onChange={(e) => setTp(e.target.value)}
          />
          <Input
            label="DS"
            type="number"
            min="0"
            max="20"
            step="0.01"
            placeholder="Ex: 12"
            value={ds}
            onChange={(e) => setDs(e.target.value)}
            required
          />
          <Input
            label="Rattrapage DS (optionnel)"
            type="number"
            min="0"
            max="20"
            step="0.01"
            placeholder="Ex: 13.5"
            value={retakeDs}
            onChange={(e) => setRetakeDs(e.target.value)}
          />

          <div style={footerStyles}>
            <Button variant="secondary" type="button" onClick={onClose}>
              Annuler
            </Button>
            <Button type="submit" isLoading={loading}>
              Ajouter la note
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user exists in localStorage
    const storedUser = localStorage.getItem("user");
    const token = localStorage.getItem("token");
    
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  // Function for logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  // Protected route wrapper
  const ProtectedRoute = ({ children }) => {
    if (loading) {
      return (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "100vh",
            backgroundColor: "#f8fafc",
          }}
        >
          <div style={{ color: "#64748b" }}>
            Chargement...
          </div>
        </div>
      );
    }
    return user ? children : <Navigate to="/login" replace />;
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            user ? (
              <Navigate to="/" replace />
            ) : (
              <Login />
            )
          }
        />
        <Route
          path="/register"
          element={
            user ? (
              <Navigate to="/" replace />
            ) : (
              <Register />
            )
          }
        />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Dashboard user={user} onLogout={handleLogout} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/modules"
          element={
            <ProtectedRoute>
              <Dashboard 
                user={user} 
                onLogout={handleLogout} 
                content={<Modules user={user} />} 
              />
            </ProtectedRoute>
          }
        />
        <Route
          path="/notes"
          element={
            <ProtectedRoute>
              <Dashboard 
                user={user} 
                onLogout={handleLogout} 
                content={<Notes user={user} />} 
              />
            </ProtectedRoute>
          }
        />
        <Route
          path="/average"
          element={
            <ProtectedRoute>
              <Dashboard 
                user={user} 
                onLogout={handleLogout} 
                content={<Average user={user} />} 
              />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              {user?.role === "admin" ? (
                <Dashboard 
                  user={user} 
                  onLogout={handleLogout} 
                  content={<Admin user={user} onLogout={handleLogout} />} 
                />
              ) : (
                <Navigate to="/" replace />
              )}
            </ProtectedRoute>
          }
        />
        <Route
          path="/students"
          element={
            <ProtectedRoute>
              {user?.role === "admin" ? (
                <Dashboard user={user} onLogout={handleLogout} content={<StudentManagement user={user} />} />
              ) : (
                <Navigate to="/" replace />
              )}
            </ProtectedRoute>
          }
        />
        <Route
          path="/professors"
          element={
            <ProtectedRoute>
              {user?.role === "admin" ? (
                <Dashboard user={user} onLogout={handleLogout} content={<ProfessorManagement user={user} />} />
              ) : (
                <Navigate to="/" replace />
              )}
            </ProtectedRoute>
          }
        />
        <Route
          path="/admins"
          element={
            <ProtectedRoute>
              {user?.role === "admin" ? (
                <Dashboard user={user} onLogout={handleLogout} content={<AdminManagement user={user} />} />
              ) : (
                <Navigate to="/" replace />
              )}
            </ProtectedRoute>
          }
        />
        <Route
          path="/claims"
          element={
            <ProtectedRoute>
              <Dashboard
                user={user}
                onLogout={handleLogout}
                content={<Claims user={user} />}
              />
            </ProtectedRoute>
          }
        />
        <Route
          path="/transcript"
          element={
            <ProtectedRoute>
              <Dashboard 
                user={user} 
                onLogout={handleLogout} 
                content={<Transcript user={user} />} 
              />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
