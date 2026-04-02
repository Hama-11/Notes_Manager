import { useEffect, useState } from "react";
import { FileText, Download, Award, TrendingUp, BookOpen } from "lucide-react";
import api from "../services/api";
import Card from "../components/Card";
import Badge from "../components/Badge";

function Transcript({ user }) {
  const [modules, setModules] = useState([]);
  const [notes, setNotes] = useState([]);
  const [semester, setSemester] = useState("S1");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [semester]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [modulesRes, notesRes] = await Promise.all([
        api.get(`/modules?semester=${semester}`),
        api.get("/notes"),
      ]);
      setModules(modulesRes.data || []);
      setNotes(notesRes.data || []);
    } catch (err) {
      console.error("Error loading data:", err);
    } finally {
      setLoading(false);
    }
  };

  // Get student notes (filter by student_id if user is a student)
  const studentNotes = user?.role === "student" 
    ? notes.filter((n) => n.student_id === user.id)
    : notes;

  // Calculate module averages with notes
  const transcriptData = modules.map((module) => {
    const moduleNotes = studentNotes.filter((n) => n.module_id === module.id);
    const noteValue = moduleNotes.length > 0 ? moduleNotes[0].note : null;
    return {
      ...module,
      note: noteValue,
      hasNote: noteValue !== null,
    };
  });

  // Calculate overall average
  const validNotes = studentNotes.filter((n) => n.note);
  const overallAverage = validNotes.length > 0
    ? (validNotes.reduce((acc, n) => acc + parseFloat(n.note || 0), 0) / validNotes.length).toFixed(2)
    : "0";

  const getAverageBadge = (note) => {
    if (note === null) return { variant: "default", label: "Non noté" };
    const value = parseFloat(note);
    if (value >= 16) return { variant: "success", label: "Excellent" };
    if (value >= 14) return { variant: "primary", label: "Bien" };
    if (value >= 12) return { variant: "info", label: "Assez bien" };
    if (value >= 10) return { variant: "warning", label: "Passable" };
    return { variant: "danger", label: "Insuffisant" };
  };

  const getAverageColor = (note) => {
    if (note === null) return "#94a3b8";
    const value = parseFloat(note);
  if (value >= 16) return "#14b8a6";
  if (value >= 14) return "#4f46e5";
  if (value >= 12) return "#f97316";
    if (value >= 10) return "#f97316";
    return "#ef4444";
  };

  return (
    <div style={{ animation: "fadeIn 0.4s ease-out" }}>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Header */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: "24px",
        flexWrap: "wrap",
        gap: "16px",
      }}>
        <div>
          <h1 style={{ fontSize: "24px", fontWeight: "700", color: "#1e293b", marginBottom: "8px" }}>
            Relevé de Notes
          </h1>
          <p style={{ fontSize: "14px", color: "#64748b" }}>
            Votre historique de notes et moyennes
          </p>
          <div style={{ marginTop: "8px" }}>
            <select value={semester} onChange={(e) => setSemester(e.target.value)} style={{ padding: "10px 12px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
              <option value="S1">Semestre 1</option>
              <option value="S2">Semestre 2</option>
            </select>
          </div>
        </div>
        <button
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "10px 16px",
            backgroundColor: "#4f46e5",
            color: "white",
            border: "none",
            borderRadius: "10px",
            fontSize: "14px",
            fontWeight: "500",
            cursor: "pointer",
            transition: "all 0.2s ease",
          }}
          onMouseOver={(e) => e.currentTarget.style.opacity = "0.9"}
          onMouseOut={(e) => e.currentTarget.style.opacity = "1"}
        >
          <Download size={18} />
          Télécharger PDF
        </button>
      </div>

      {/* Student Info Card */}
      <Card style={{ marginBottom: "24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <div style={{
            width: "64px",
            height: "64px",
            borderRadius: "16px",
            backgroundColor: "#eef2ff",
            color: "#4f46e5",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: "700",
            fontSize: "24px",
          }}>
            {user?.name?.charAt(0).toUpperCase() || "E"}
          </div>
          <div>
            <h2 style={{ fontSize: "20px", fontWeight: "700", color: "#1e293b", marginBottom: "4px" }}>
              {user?.name || "Étudiant"}
            </h2>
            <p style={{ fontSize: "14px", color: "#64748b", marginBottom: "4px" }}>
              {user?.email}
            </p>
            <Badge variant="success">Étudiant</Badge>
          </div>
        </div>
      </Card>

      {/* Stats */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: "16px",
        marginBottom: "24px",
      }}>
        <Card>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div style={{
              width: "48px",
              height: "48px",
              borderRadius: "12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#eef2ff",
              color: "#4f46e5",
            }}>
              <TrendingUp size={24} />
            </div>
            <div>
              <div style={{ fontSize: "28px", fontWeight: "700", color: "#1e293b" }}>
                {overallAverage}
              </div>
              <div style={{ fontSize: "14px", color: "#64748b" }}>
                Moyenne Générale
              </div>
            </div>
          </div>
        </Card>
        <Card>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div style={{
              width: "48px",
              height: "48px",
              borderRadius: "12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#ecfdf5",
              color: "#14b8a6",
            }}>
              <Award size={24} />
            </div>
            <div>
              <div style={{ fontSize: "28px", fontWeight: "700", color: "#1e293b" }}>
                {validNotes.length}
              </div>
              <div style={{ fontSize: "14px", color: "#64748b" }}>
                Modules Notés
              </div>
            </div>
          </div>
        </Card>
        <Card>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div style={{
              width: "48px",
              height: "48px",
              borderRadius: "12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#fffbeb",
              color: "#f97316",
            }}>
              <BookOpen size={24} />
            </div>
            <div>
              <div style={{ fontSize: "28px", fontWeight: "700", color: "#1e293b" }}>
                {modules.length}
              </div>
              <div style={{ fontSize: "14px", color: "#64748b" }}>
                Total Modules
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Transcript Table */}
      <Card title="Détails des Notes">
        {loading ? (
          <div style={{ textAlign: "center", padding: "48px", color: "#64748b" }}>
            Chargement...
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {transcriptData.map((module) => {
              const badge = getAverageBadge(module.note);
              return (
                <div
                  key={module.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "16px 20px",
                    backgroundColor: module.hasNote ? "#f8fafc" : "#fefefe",
                    borderRadius: "12px",
                    border: `1px solid ${module.hasNote ? "#e2e8f0" : "#f1f5f9"}`,
                    transition: "all 0.2s ease",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <div style={{
                      width: "44px",
                      height: "44px",
                      borderRadius: "10px",
                      backgroundColor: module.hasNote ? "#eef2ff" : "#f1f5f9",
                      color: module.hasNote ? "#4f46e5" : "#94a3b8",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: "600",
                      fontSize: "16px",
                    }}>
                      {module.name?.charAt(0).toUpperCase() || "M"}
                    </div>
                    <div>
                      <div style={{ fontWeight: "600", color: "#1e293b", marginBottom: "2px" }}>
                        {module.name}
                      </div>
                      <div style={{ fontSize: "13px", color: "#64748b" }}>
                        {module.hasNote ? "Note enregistrée" : "En attente de notation"}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    {module.hasNote && (
                      <div style={{
                        fontSize: "28px",
                        fontWeight: "700",
                        color: getAverageColor(module.note),
                      }}>
                        {module.note}
                      </div>
                    )}
                    <Badge variant={badge.variant}>{badge.label}</Badge>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}

export default Transcript;
