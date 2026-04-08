import { useMemo, useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import VerifyEmailOtp from "./pages/VerifyEmailOtp";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard";
import Modules from "./pages/Modules";
import Average from "./pages/Average";
import Admin from "./pages/Admin";
import Transcript from "./pages/Transcript";
import Claims from "./pages/Claims";
import Profile from "./pages/Profile";
import StudentManagement from "./pages/actors/StudentManagement";
import ProfessorManagement from "./pages/actors/ProfessorManagement";
import AdminManagement from "./pages/actors/AdminManagement";
import DirectorManagement from "./pages/actors/DirectorManagement";
import StudyDirectorOverview from "./pages/studyDirector/StudyDirectorOverview";
import StudyDirectorValidate from "./pages/studyDirector/StudyDirectorValidate";
import StudentDossiers from "./pages/studyDirector/StudentDossiers";
import AcademicExceptionsPage from "./pages/studyDirector/AcademicExceptionsPage";
import StudyDirectorReports from "./pages/studyDirector/StudyDirectorReports";
import StudyDirectorAnnouncements from "./pages/studyDirector/StudyDirectorAnnouncements";
import ClassAssignments from "./pages/studyDirector/ClassAssignments";
import AdminSettings from "./pages/AdminSettings";
import AdminActivityLogs from "./pages/AdminActivityLogs";
import { Search, Plus, User, BookOpen, Trash2, FileText, TrendingUp, Award } from "lucide-react";
import api from "./services/api";
import Card from "./components/Card";
import Table from "./components/Table";
import Button from "./components/Button";
import Input from "./components/Input";
import Badge from "./components/Badge";

function normalizeUser(rawUser) {
  if (!rawUser) return null;
  const role = String(rawUser.role || "").toLowerCase().trim().replace(/[\s-]+/g, "_");
  if (role === "study_director" || role === "directeur" || role === "directeur_des_etudes") {
    return { ...rawUser, role: "director" };
  }
  return rawUser;
}

// Notes component - inline to avoid path issues
function Notes({ user, onRefresh }) {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(user?.role === "director" ? "saisi" : "all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);

  useEffect(() => {
    loadNotes();
  }, []);

  useEffect(() => {
    if (user?.role !== "director") {
      setStatusFilter("all");
    } else {
      setStatusFilter("saisi");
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

  const getStatusBadge = (status, row) => {
    if (row?.locked_at) return { variant: "default", label: "Verrouille" };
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
      alert(err?.response?.data?.message || "Action impossible");
    }
  };

  const rejectNote = async (id) => {
    const feedback = window.prompt("Motif de la demande de revision (obligatoire) :");
    if (!feedback || feedback.trim().length < 5) {
      alert("Message trop court.");
      return;
    }
    try {
      await api.post(`/notes/${id}/reject`, { feedback: feedback.trim() });
      loadNotes();
    } catch (err) {
      alert(err?.response?.data?.message || "Action impossible");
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
        const s = getStatusBadge(row.status, row);
        return <Badge variant={s.variant}>{s.label}</Badge>;
      },
    },
    {
      header: "Retour direction",
      key: "director_feedback",
      render: (row) => (
        <span style={{ fontSize: "12px", color: "#64748b", maxWidth: "200px", display: "inline-block" }}>
          {row.director_feedback || "—"}
        </span>
      ),
    },
    {
      header: "Actions",
      key: "actions",
      render: (row) => (
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          {user?.role === "director" && !row.locked_at && row.status === "saisi" && (
            <Button size="sm" variant="ghost" onClick={() => updateStatus(row.id, "validate")}>
              Valider
            </Button>
          )}
          {user?.role === "director" && !row.locked_at && row.status === "valide" && (
            <Button size="sm" variant="ghost" onClick={() => updateStatus(row.id, "publish")}>
              Publier
            </Button>
          )}
          {user?.role === "director" && !row.locked_at && (row.status === "saisi" || row.status === "valide") && (
            <Button size="sm" variant="secondary" onClick={() => rejectNote(row.id)}>
              Revision
            </Button>
          )}
          {((user?.role === "director" && !row.locked_at) ||
            user?.role === "professor" ||
            user?.role === "teacher") && (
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
          <p style={subtitleStyles}>Gérez les notes des étudiants</p>
        </div>
        {(user?.role === "admin" || user?.role === "professor" || user?.role === "teacher") && (
          <div style={{ display: "flex", gap: "8px" }}>
            {(user?.role === "professor" || user?.role === "teacher" || user?.role === "admin") && (
              <Button variant="secondary" onClick={() => setShowImportModal(true)}>
                Import CSV
              </Button>
            )}
            <Button onClick={() => setShowAddModal(true)}>
              <Plus size={18} />
              Ajouter une note
            </Button>
          </div>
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
          {user?.role === "director" && (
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
          user={user}
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            setShowAddModal(false);
            loadNotes();
          }}
        />
      )}
      {showImportModal && (
        <ImportNotesCsvModal
          onClose={() => setShowImportModal(false)}
          onSuccess={() => {
            setShowImportModal(false);
            loadNotes();
          }}
        />
      )}
    </div>
  );
}

function ImportNotesCsvModal({ onClose, onSuccess }) {
  const [file, setFile] = useState(null);
  const [moduleId, setModuleId] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!file) return;
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      if (moduleId) fd.append("module_id", moduleId);
      const res = await api.post("/notes/import-csv", fd, { headers: { "Content-Type": "multipart/form-data" } });
      const r = res.data || {};
      alert(`Import termine. Crees: ${r.created || 0}, MAJ: ${r.updated || 0}, erreurs: ${(r.errors || []).length}`);
      onSuccess();
    } catch (err) {
      alert(err?.response?.data?.message || "Echec import CSV");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1200 }} onClick={onClose}>
      <form onSubmit={submit} onClick={(e) => e.stopPropagation()} style={{ background: "#fff", padding: "24px", borderRadius: "12px", width: "100%", maxWidth: "520px", display: "grid", gap: "12px" }}>
        <h3 style={{ margin: 0 }}>Import notes CSV</h3>
        <p style={{ margin: 0, color: "#64748b", fontSize: "13px" }}>Colonnes: student_id,module_id,cc,tp,ds,retake_ds.</p>
        <Input label="Module ID (optionnel)" value={moduleId} onChange={(e) => setModuleId(e.target.value)} />
        <input type="file" accept=".csv,text/csv" onChange={(e) => setFile(e.target.files?.[0] || null)} required />
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
          <Button type="button" variant="secondary" onClick={onClose}>Annuler</Button>
          <Button type="submit" isLoading={loading}>Importer</Button>
        </div>
      </form>
    </div>
  );
}

// Add Note Form Component
function AddNoteForm({ user, onClose, onSuccess }) {
  const [moduleId, setModuleId] = useState("");
  const [semester, setSemester] = useState("S1");
  const [classFilter, setClassFilter] = useState("");
  const [modules, setModules] = useState([]);
  const [students, setStudents] = useState([]);
  const [gradesByStudent, setGradesByStudent] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadModules = async () => {
      try {
        const res = await api.get(`/modules?semester=${semester}`);
        const list = Array.isArray(res.data) ? res.data : [];
        setModules(list);
        if (list.length === 0) {
          setModuleId("");
          return;
        }
        const currentExists = list.some((m) => String(m.id) === String(moduleId));
        const teacherLike = user?.role === "professor" || user?.role === "teacher";
        if (!currentExists || !moduleId || teacherLike) {
          setModuleId(String(list[0].id));
        }
      } catch (err) {
        console.error("Error loading modules for notes:", err);
        setModules([]);
        setModuleId("");
      }
    };
    loadModules();
  }, [semester, user?.role]);

  useEffect(() => {
    if (!moduleId) {
      setStudents([]);
      setGradesByStudent({});
      setClassFilter("");
      return;
    }

    const loadStudents = async () => {
      try {
        const res = await api.get(`/notes/students?module_id=${moduleId}`);
        const list = Array.isArray(res.data) ? res.data : [];
        setStudents(list);
        const classes = [...new Set(list.map((s) => s.group_class).filter(Boolean))];
        setClassFilter(classes[0] || "");
        setGradesByStudent({});
      } catch (err) {
        console.error("Error loading students for notes:", err);
        setStudents([]);
        setGradesByStudent({});
        setClassFilter("");
      }
    };
    loadStudents();
  }, [moduleId]);

  const classes = useMemo(() => {
    return [...new Set(students.map((s) => s.group_class).filter(Boolean))];
  }, [students]);

  const filteredStudents = useMemo(() => {
    if (!classFilter) return students;
    return students.filter((s) => s.group_class === classFilter);
  }, [students, classFilter]);

  const selectedModule = useMemo(
    () => modules.find((m) => String(m.id) === String(moduleId)),
    [modules, moduleId]
  );

  const updateGrade = (studentKey, field, value) => {
    setGradesByStudent((prev) => ({
      ...prev,
      [studentKey]: {
        cc: prev[studentKey]?.cc ?? "",
        tp: prev[studentKey]?.tp ?? "",
        ds: prev[studentKey]?.ds ?? "",
        retake_ds: prev[studentKey]?.retake_ds ?? "",
        [field]: value,
      },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!moduleId) {
      alert("Aucune matiere selectionnee.");
      return;
    }

    const payloads = filteredStudents
      .map((student) => {
        const grade = gradesByStudent[String(student.id)] || {};
        const hasAnyValue = [grade.cc, grade.tp, grade.ds, grade.retake_ds].some(
          (v) => v !== undefined && v !== null && String(v).trim() !== ""
        );
        if (!hasAnyValue) return null;
        return {
          student_id: student.id,
          module_id: Number(moduleId),
          cc: grade.cc !== "" ? grade.cc : null,
          tp: grade.tp !== "" ? grade.tp : null,
          ds: grade.ds !== "" ? grade.ds : null,
          retake_ds: grade.retake_ds !== "" ? grade.retake_ds : null,
        };
      })
      .filter(Boolean);

    if (payloads.length === 0) {
      alert("Veuillez saisir au moins une note avant d'enregistrer.");
      return;
    }

    setLoading(true);
    try {
      await Promise.all(payloads.map((payload) => api.post("/notes", payload)));
      onSuccess();
    } catch (err) {
      console.error("Error creating notes:", err);
      alert(err?.response?.data?.message || "Erreur lors de l'ajout des notes");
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
    maxWidth: "980px",
    maxHeight: "88vh",
    overflowY: "auto",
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
      <div style={modalStyles} onClick={(e) => e.stopPropagation()} data-testid="notes-add-note-modal">
        <div style={headerStyles}>
          <h2 style={titleStyles}>Saisie des notes par matiere</h2>
          <button style={closeButtonStyles} onClick={onClose}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} style={formStyles}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px" }}>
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
                Matiere (auto-selectionnee)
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
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px" }}>
            <div>
              <label style={{ fontSize: "14px", fontWeight: "500", color: "#374151", display: "block", marginBottom: "6px" }}>
                Classe associee
              </label>
              <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                style={{ width: "100%", padding: "12px 14px", borderRadius: "10px", border: "1.5px solid #e5e7eb" }}
              >
                {classes.length === 0 && <option value="">Aucune classe detectee</option>}
                {classes.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div style={{ alignSelf: "end", color: "#64748b", fontSize: "14px" }}>
              {selectedModule ? `Sujet: ${selectedModule.name}` : "Selectionnez une matiere."}
            </div>
          </div>

          <div style={{ border: "1px solid #e5e7eb", borderRadius: "10px", overflow: "hidden" }}>
            <div style={{ padding: "10px 14px", backgroundColor: "#f8fafc", fontWeight: 600, color: "#334155" }}>
              Liste des etudiants inscrits ({filteredStudents.length})
            </div>
            <div style={{ maxHeight: "320px", overflowY: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ backgroundColor: "#f8fafc" }}>
                    <th style={{ textAlign: "left", padding: "10px", borderBottom: "1px solid #e5e7eb" }}>Etudiant</th>
                    <th style={{ textAlign: "left", padding: "10px", borderBottom: "1px solid #e5e7eb" }}>Classe</th>
                    <th style={{ textAlign: "left", padding: "10px", borderBottom: "1px solid #e5e7eb" }}>CC</th>
                    <th style={{ textAlign: "left", padding: "10px", borderBottom: "1px solid #e5e7eb" }}>TP</th>
                    <th style={{ textAlign: "left", padding: "10px", borderBottom: "1px solid #e5e7eb" }}>DS</th>
                    <th style={{ textAlign: "left", padding: "10px", borderBottom: "1px solid #e5e7eb" }}>Rattrapage</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((s) => {
                    const g = gradesByStudent[String(s.id)] || {};
                    return (
                      <tr key={s.id}>
                        <td style={{ padding: "10px", borderBottom: "1px solid #f1f5f9" }}>{s.name}</td>
                        <td style={{ padding: "10px", borderBottom: "1px solid #f1f5f9" }}>{s.group_class || "-"}</td>
                        <td style={{ padding: "10px", borderBottom: "1px solid #f1f5f9" }}>
                          <input type="number" min="0" max="20" step="0.01" value={g.cc ?? ""} onChange={(e) => updateGrade(String(s.id), "cc", e.target.value)} style={{ width: "90px", padding: "8px", borderRadius: "8px", border: "1px solid #dbe3ef" }} />
                        </td>
                        <td style={{ padding: "10px", borderBottom: "1px solid #f1f5f9" }}>
                          <input type="number" min="0" max="20" step="0.01" value={g.tp ?? ""} onChange={(e) => updateGrade(String(s.id), "tp", e.target.value)} style={{ width: "90px", padding: "8px", borderRadius: "8px", border: "1px solid #dbe3ef" }} />
                        </td>
                        <td style={{ padding: "10px", borderBottom: "1px solid #f1f5f9" }}>
                          <input type="number" min="0" max="20" step="0.01" value={g.ds ?? ""} onChange={(e) => updateGrade(String(s.id), "ds", e.target.value)} style={{ width: "90px", padding: "8px", borderRadius: "8px", border: "1px solid #dbe3ef" }} />
                        </td>
                        <td style={{ padding: "10px", borderBottom: "1px solid #f1f5f9" }}>
                          <input type="number" min="0" max="20" step="0.01" value={g.retake_ds ?? ""} onChange={(e) => updateGrade(String(s.id), "retake_ds", e.target.value)} style={{ width: "110px", padding: "8px", borderRadius: "8px", border: "1px solid #dbe3ef" }} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div style={footerStyles}>
            <Button variant="secondary" type="button" onClick={onClose}>
              Annuler
            </Button>
            <Button type="submit" isLoading={loading}>
              Enregistrer les notes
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
      setUser(normalizeUser(JSON.parse(storedUser)));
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
  const studyAccess = user?.role === "director";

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
          path="/verify-email-otp"
          element={user ? <Navigate to="/" replace /> : <VerifyEmailOtp />}
        />
        <Route
          path="/forgot-password"
          element={user ? <Navigate to="/" replace /> : <ForgotPassword />}
        />
        <Route
          path="/reset-password"
          element={user ? <Navigate to="/" replace /> : <ResetPassword />}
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
              {user?.role === "admin" ? (
                <Navigate to="/" replace />
              ) : (
                <Dashboard user={user} onLogout={handleLogout} content={<Modules user={user} />} />
              )}
            </ProtectedRoute>
          }
        />
        <Route
          path="/notes"
          element={
            <ProtectedRoute>
              {user?.role === "admin" ? (
                <Navigate to="/" replace />
              ) : (
                <Dashboard user={user} onLogout={handleLogout} content={<Notes user={user} />} />
              )}
            </ProtectedRoute>
          }
        />
        <Route
          path="/average"
          element={
            <ProtectedRoute>
              {user?.role === "admin" ? (
                <Navigate to="/" replace />
              ) : (
                <Dashboard user={user} onLogout={handleLogout} content={<Average user={user} />} />
              )}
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
          path="/directors"
          element={
            <ProtectedRoute>
              {user?.role === "admin" ? (
                <Dashboard user={user} onLogout={handleLogout} content={<DirectorManagement user={user} />} />
              ) : (
                <Navigate to="/" replace />
              )}
            </ProtectedRoute>
          }
        />
        <Route
          path="/study-director"
          element={
            <ProtectedRoute>
              {studyAccess ? (
                <Dashboard user={user} onLogout={handleLogout} content={<StudyDirectorOverview />} />
              ) : (
                <Navigate to="/" replace />
              )}
            </ProtectedRoute>
          }
        />
        <Route
          path="/study-director/validate"
          element={
            <ProtectedRoute>
              {studyAccess ? (
                <Dashboard user={user} onLogout={handleLogout} content={<StudyDirectorValidate />} />
              ) : (
                <Navigate to="/" replace />
              )}
            </ProtectedRoute>
          }
        />
        <Route
          path="/study-director/dossiers"
          element={
            <ProtectedRoute>
              {studyAccess ? (
                <Dashboard user={user} onLogout={handleLogout} content={<StudentDossiers />} />
              ) : (
                <Navigate to="/" replace />
              )}
            </ProtectedRoute>
          }
        />
        <Route
          path="/study-director/exceptions"
          element={
            <ProtectedRoute>
              {studyAccess ? (
                <Dashboard user={user} onLogout={handleLogout} content={<AcademicExceptionsPage />} />
              ) : (
                <Navigate to="/" replace />
              )}
            </ProtectedRoute>
          }
        />
        <Route
          path="/study-director/reports"
          element={
            <ProtectedRoute>
              {studyAccess ? (
                <Dashboard user={user} onLogout={handleLogout} content={<StudyDirectorReports />} />
              ) : (
                <Navigate to="/" replace />
              )}
            </ProtectedRoute>
          }
        />
        <Route
          path="/study-director/announcements"
          element={
            <ProtectedRoute>
              {studyAccess ? (
                <Dashboard user={user} onLogout={handleLogout} content={<StudyDirectorAnnouncements />} />
              ) : (
                <Navigate to="/" replace />
              )}
            </ProtectedRoute>
          }
        />
        <Route
          path="/study-director/classes"
          element={
            <ProtectedRoute>
              {studyAccess ? (
                <Dashboard user={user} onLogout={handleLogout} content={<ClassAssignments />} />
              ) : (
                <Navigate to="/" replace />
              )}
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/settings"
          element={
            <ProtectedRoute>
              {user?.role === "admin" ? (
                <Dashboard user={user} onLogout={handleLogout} content={<AdminSettings />} />
              ) : (
                <Navigate to="/" replace />
              )}
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/logs"
          element={
            <ProtectedRoute>
              {user?.role === "admin" ? (
                <Dashboard user={user} onLogout={handleLogout} content={<AdminActivityLogs />} />
              ) : (
                <Navigate to="/" replace />
              )}
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Dashboard
                user={user}
                onLogout={handleLogout}
                content={<Profile user={user} />}
              />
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
