import { useEffect, useState, useMemo } from "react";
import { Navigate } from "react-router-dom";
import { FileText, Award, TrendingUp, BookOpen } from "lucide-react";
import api from "../services/api";
import Card from "../components/Card";
import Badge from "../components/Badge";

function Transcript({ user }) {
  const [semester, setSemester] = useState("S1");
  const [summary, setSummary] = useState(null);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (user?.role !== "student") {
      setLoading(false);
      return;
    }

    const load = async () => {
      setLoading(true);
      setErrorMsg("");
      try {
        const [sumRes, notesRes] = await Promise.all([
          api.get(`/results/students/${user.id}/semesters/${semester}`),
          api.get("/notes"),
        ]);
        setSummary(sumRes.data || null);
        const list = Array.isArray(notesRes.data) ? notesRes.data : [];
        setNotes(
          list.filter((n) => {
            const s = (n.module?.semester || "").toString().toUpperCase();
            return s === semester.toUpperCase();
          })
        );
      } catch (err) {
        const msg = err?.response?.data?.message || "Impossible de charger le releve.";
        setErrorMsg(msg);
        setSummary(null);
        setNotes([]);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [user?.id, user?.role, semester]);

  const notesSorted = useMemo(() => {
    if (user?.role !== "student") return [];
    return [...notes].sort((a, b) => (a.module?.name || "").localeCompare(b.module?.name || ""));
  }, [notes, user?.role]);

  if (user?.role !== "student") {
    return <Navigate to="/" replace />;
  }

  const getAverageBadge = (note) => {
    if (note === null || note === undefined) return { variant: "default", label: "—" };
    const value = parseFloat(note);
    if (Number.isNaN(value)) return { variant: "default", label: "—" };
    if (value >= 16) return { variant: "success", label: "Excellent" };
    if (value >= 14) return { variant: "primary", label: "Bien" };
    if (value >= 12) return { variant: "info", label: "Assez bien" };
    if (value >= 10) return { variant: "warning", label: "Passable" };
    return { variant: "danger", label: "Insuffisant" };
  };

  const getAverageColor = (note) => {
    const value = parseFloat(note);
    if (Number.isNaN(value)) return "#94a3b8";
    if (value >= 16) return "#14b8a6";
    if (value >= 14) return "#4f46e5";
    if (value >= 12) return "#f97316";
    if (value >= 10) return "#f97316";
    return "#ef4444";
  };

  const generalAverage = summary?.general_average != null ? Number(summary.general_average).toFixed(2) : "—";
  const ectsDisplay = summary?.ects != null ? String(summary.ects) : "—";

  return (
    <div style={{ animation: "fadeIn 0.4s ease-out" }}>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @media print {
          header, nav, aside, button { display: none !important; }
        }
      `}</style>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: "24px",
          flexWrap: "wrap",
          gap: "16px",
        }}
      >
        <div>
          <p style={{ fontSize: "14px", color: "#64748b" }}>
            Resultats publies pour le semestre selectionne (donnees serveur).
          </p>
          <div style={{ marginTop: "8px" }}>
            <select
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              style={{ padding: "10px 12px", borderRadius: "8px", border: "1px solid #e2e8f0" }}
            >
              <option value="S1">Semestre 1</option>
              <option value="S2">Semestre 2</option>
            </select>
          </div>
        </div>
        <button
          type="button"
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
          }}
          onClick={() => window.print()}
        >
          <FileText size={18} />
          Imprimer / PDF
        </button>
      </div>

      {errorMsg && (
        <Card style={{ marginBottom: "16px", borderColor: "#fecaca", backgroundColor: "#fef2f2" }}>
          <p style={{ margin: 0, color: "#b91c1c" }}>{errorMsg}</p>
        </Card>
      )}

      <Card style={{ marginBottom: "24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <div
            style={{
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
            }}
          >
            {user?.name?.charAt(0).toUpperCase() || "?"}
          </div>
          <div>
            <h2 style={{ fontSize: "20px", fontWeight: "700", color: "#1e293b", marginBottom: "4px" }}>
              {user?.name}
            </h2>
            <p style={{ fontSize: "14px", color: "#64748b", marginBottom: "4px" }}>{user?.email}</p>
            {user?.student_id && (
              <p style={{ fontSize: "13px", color: "#94a3b8" }}>Numero etudiant : {user.student_id}</p>
            )}
            <div style={{ marginTop: "6px" }}>
              <Badge variant="success">Etudiant</Badge>
            </div>
          </div>
        </div>
      </Card>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "16px",
          marginBottom: "24px",
        }}
      >
        <Card>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#eef2ff",
                color: "#4f46e5",
              }}
            >
              <TrendingUp size={24} />
            </div>
            <div>
              <div style={{ fontSize: "28px", fontWeight: "700", color: "#1e293b" }}>{generalAverage}</div>
              <div style={{ fontSize: "14px", color: "#64748b" }}>Moyenne generale (semestre)</div>
            </div>
          </div>
        </Card>
        <Card>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#ecfdf5",
                color: "#14b8a6",
              }}
            >
              <Award size={24} />
            </div>
            <div>
              <div style={{ fontSize: "28px", fontWeight: "700", color: "#1e293b" }}>{ectsDisplay}</div>
              <div style={{ fontSize: "14px", color: "#64748b" }}>ECTS (synthese)</div>
            </div>
          </div>
        </Card>
        <Card>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#fffbeb",
                color: "#f97316",
              }}
            >
              <BookOpen size={24} />
            </div>
            <div>
              <div style={{ fontSize: "28px", fontWeight: "700", color: "#1e293b" }}>{notesSorted.length}</div>
              <div style={{ fontSize: "14px", color: "#64748b" }}>Notes publiees (matieres)</div>
            </div>
          </div>
        </Card>
      </div>

      {summary?.basket_results?.length > 0 && (
        <Card title="Synthese par panier / UE" style={{ marginBottom: "24px" }}>
          <table style={{ width: "100%", fontSize: "14px", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid #e5e7eb" }}>
                <th style={{ padding: "8px" }}>Libelle</th>
                <th>Moyenne</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {summary.basket_results.map((b, i) => (
                <tr key={i} style={{ borderBottom: "1px solid #f1f5f9" }}>
                  <td style={{ padding: "8px" }}>{b.basket_name}</td>
                  <td>{b.average}</td>
                  <td>
                    <Badge variant={b.status === "V" ? "success" : "warning"}>{b.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {summary.year_validated !== undefined && (
            <p style={{ marginTop: "12px", fontSize: "14px", color: "#64748b" }}>
              Validation annee :{" "}
              <strong>{summary.year_validated ? "Validee" : "Non validee"}</strong>
            </p>
          )}
        </Card>
      )}

      <Card title="Detail par matiere (notes publiees)">
        {loading ? (
          <div style={{ textAlign: "center", padding: "48px", color: "#64748b" }}>Chargement...</div>
        ) : notesSorted.length === 0 ? (
          <p style={{ color: "#64748b", margin: 0 }}>
            Aucune note publiee pour ce semestre, ou les resultats ne sont pas encore accessibles.
          </p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {notesSorted.map((n) => {
              const badge = getAverageBadge(n.note);
              return (
                <div
                  key={n.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "16px 20px",
                    backgroundColor: "#f8fafc",
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <div
                      style={{
                        width: "44px",
                        height: "44px",
                        borderRadius: "10px",
                        backgroundColor: "#eef2ff",
                        color: "#4f46e5",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: "600",
                        fontSize: "16px",
                      }}
                    >
                      {(n.module?.name || "?").charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontWeight: "600", color: "#1e293b" }}>{n.module?.name || `Module #${n.module_id}`}</div>
                      <div style={{ fontSize: "13px", color: "#64748b" }}>Publiee le {n.published_at ? new Date(n.published_at).toLocaleDateString("fr-FR") : "—"}</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <div style={{ fontSize: "28px", fontWeight: "700", color: getAverageColor(n.note) }}>{n.note}</div>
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
