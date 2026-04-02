import { useEffect, useState } from "react";
import { Calculator, TrendingUp, Award, BookOpen } from "lucide-react";
import api from "../services/api";
import Card from "../components/Card";
import Badge from "../components/Badge";

function Average({ user }) {
  const [modules, setModules] = useState([]);
  const [notes, setNotes] = useState([]);
  const [summary, setSummary] = useState(null);
  const [semester, setSemester] = useState("S1");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [semester]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (user?.role === "student") {
        const res = await api.get(`/results/students/${user.id}/semesters/${semester}`);
        setSummary(res.data);
        setModules([]);
        setNotes([]);
        return;
      }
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

  // Calculate average per module
  const moduleAverages = modules.map((module) => {
    const moduleNotes = notes.filter((n) => n.module_id === module.id);
    const average = moduleNotes.length > 0
      ? moduleNotes.reduce((acc, n) => acc + parseFloat(n.note || 0), 0) / moduleNotes.length
      : 0;
    return {
      ...module,
      noteCount: moduleNotes.length,
      average: average.toFixed(2),
    };
  });

  // Overall average
  const overallAverage = notes.length > 0
    ? (notes.reduce((acc, n) => acc + parseFloat(n.note || 0), 0) / notes.length).toFixed(2)
    : "0";

  const getAverageColor = (avg) => {
    const value = parseFloat(avg);
    if (value >= 16) return "#14b8a6";
    if (value >= 14) return "#4f46e5";
    if (value >= 12) return "#f97316";
    if (value >= 10) return "#f97316";
    return "#ef4444";
  };

  const getAverageBadge = (avg) => {
    const value = parseFloat(avg);
    if (value >= 16) return { variant: "success", label: "Excellent" };
    if (value >= 14) return { variant: "primary", label: "Bien" };
    if (value >= 12) return { variant: "info", label: "Assez bien" };
    if (value >= 10) return { variant: "warning", label: "Passable" };
    return { variant: "danger", label: "Insuffisant" };
  };

  const stats = [
    {
      label: "Moyenne Générale",
      value: overallAverage,
      icon: TrendingUp,
      color: "#4f46e5",
      bgColor: "#eef2ff",
    },
    {
      label: "Modules Notés",
      value: moduleAverages.filter((m) => m.noteCount > 0).length,
      icon: BookOpen,
      color: "#14b8a6",
      bgColor: "#ecfdf5",
    },
    {
      label: "Total Notes",
      value: notes.length,
      icon: Calculator,
      color: "#f97316",
      bgColor: "#fffbeb",
    },
  ];

  return (
    <div style={{ animation: "fadeIn 0.4s ease-out" }}>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Header */}
      <div style={{ marginBottom: "24px" }}>
        <h1 style={{ fontSize: "24px", fontWeight: "700", color: "#1e293b", marginBottom: "8px" }}>
          Calcul des Moyennes
        </h1>
        <p style={{ fontSize: "14px", color: "#64748b" }}>
          Consultez les moyennes par module et la moyenne générale
        </p>
        <div style={{ marginTop: "8px" }}>
          <select value={semester} onChange={(e) => setSemester(e.target.value)} style={{ padding: "10px 12px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
            <option value="S1">Semestre 1</option>
            <option value="S2">Semestre 2</option>
          </select>
        </div>
      </div>

      {/* Stats */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: "16px",
        marginBottom: "32px",
      }}>
        {stats.map((stat, index) => (
          <Card key={index} style={{ animation: `fadeIn 0.4s ease-out ${index * 0.1}s both` }}>
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <div style={{
                width: "56px",
                height: "56px",
                borderRadius: "14px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: stat.bgColor,
                color: stat.color,
              }}>
                <stat.icon size={28} />
              </div>
              <div>
                <div style={{ fontSize: "32px", fontWeight: "700", color: "#1e293b" }}>
                  {stat.value}
                </div>
                <div style={{ fontSize: "14px", color: "#64748b" }}>
                  {stat.label}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Module Averages Table */}
      <Card title="Moyennes par Module">
        {loading ? (
          <div style={{ textAlign: "center", padding: "48px", color: "#64748b" }}>
            Chargement...
          </div>
        ) : user?.role === "student" && summary ? (
          <div style={{ display: "grid", gap: "10px" }}>
            <div>Moyenne générale: <b>{summary.general_average}</b></div>
            <div>ECTS: <b>{summary.ects}</b></div>
            <div>Rachat: <b>{summary.rachat}</b></div>
            {summary.basket_results?.map((b) => (
              <div key={b.basket_id}>{b.basket_name}: {b.average} ({b.status})</div>
            ))}
          </div>
        ) : moduleAverages.length === 0 ? (
          <div style={{ textAlign: "center", padding: "48px", color: "#64748b" }}>
            Aucun module disponible
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {moduleAverages.map((module, index) => {
              const badge = getAverageBadge(module.average);
              return (
                <div
                  key={module.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "16px 20px",
                    backgroundColor: "#f8fafc",
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    transition: "all 0.2s ease",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <div style={{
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
                    }}>
                      {module.name?.charAt(0).toUpperCase() || "M"}
                    </div>
                    <div>
                      <div style={{ fontWeight: "600", color: "#1e293b", marginBottom: "2px" }}>
                        {module.name}
                      </div>
                      <div style={{ fontSize: "13px", color: "#64748b" }}>
                        {module.noteCount} note{module.noteCount !== 1 ? "s" : ""} enregistrée{module.noteCount !== 1 ? "s" : ""}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <div style={{
                      fontSize: "28px",
                      fontWeight: "700",
                      color: getAverageColor(module.average),
                    }}>
                      {module.average}
                    </div>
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

export default Average;
