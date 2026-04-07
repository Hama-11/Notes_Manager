import { useEffect, useState } from "react";
import api from "../../services/api";
import Card from "../../components/Card";
import Button from "../../components/Button";
import { useNavigate } from "react-router-dom";
import { BarChart3, Users, AlertCircle, BookOpen, TrendingUp } from "lucide-react";

export default function StudyDirectorOverview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.get("/study-director/overview");
        if (!cancelled) setData(res.data);
      } catch (e) {
        console.error(e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <p style={{ color: "#64748b" }}>Chargement du pilotage...</p>;

  const k = data?.kpis || {};
  const statStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
    gap: "12px",
    marginBottom: "20px",
  };
  const box = {
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    padding: "16px",
  };

  return (
    <div>
      <p style={{ color: "#64748b", marginTop: 0, marginBottom: "24px" }}>
        Vue agrégée des performances, indicateurs et validations de résultats.
      </p>

      <div style={statStyle}>
        <div style={box}>
          <Users size={20} style={{ color: "#14b8a6", marginBottom: "8px" }} />
          <div style={{ fontSize: "24px", fontWeight: 700 }}>{k.total_students ?? 0}</div>
          <div style={{ fontSize: "13px", color: "#64748b" }}>Étudiants</div>
        </div>
        <div style={box}>
          <BookOpen size={20} style={{ color: "#4f46e5", marginBottom: "8px" }} />
          <div style={{ fontSize: "24px", fontWeight: 700 }}>{k.published_notes ?? 0}</div>
          <div style={{ fontSize: "13px", color: "#64748b" }}>Notes publiées</div>
        </div>
        <div style={box}>
          <TrendingUp size={20} style={{ color: "#f97316", marginBottom: "8px" }} />
          <div style={{ fontSize: "24px", fontWeight: 700 }}>{k.global_average ?? 0}</div>
          <div style={{ fontSize: "13px", color: "#64748b" }}>Moyenne globale</div>
        </div>
        <div style={box}>
          <AlertCircle size={20} style={{ color: "#ef4444", marginBottom: "8px" }} />
          <div style={{ fontSize: "24px", fontWeight: 700 }}>{k.open_claims ?? 0}</div>
          <div style={{ fontSize: "13px", color: "#64748b" }}>Réclamations ouvertes</div>
        </div>
        <div style={box}>
          <BarChart3 size={20} style={{ color: "#8b5cf6", marginBottom: "8px" }} />
          <div style={{ fontSize: "24px", fontWeight: 700 }}>{k.students_in_difficulty ?? 0}</div>
          <div style={{ fontSize: "13px", color: "#64748b" }}>Étudiants en difficulté</div>
        </div>
        <div style={box}>
          <AlertCircle size={20} style={{ color: "#ca8a04", marginBottom: "8px" }} />
          <div style={{ fontSize: "24px", fontWeight: 700 }}>{k.pending_exceptions ?? 0}</div>
          <div style={{ fontSize: "13px", color: "#64748b" }}>Exceptions en attente</div>
        </div>
      </div>

      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "20px" }}>
        <Button onClick={() => navigate("/study-director/validate")}>Valider un semestre</Button>
        <Button variant="secondary" onClick={() => navigate("/study-director/dossiers")}>
          Dossiers étudiants
        </Button>
        <Button variant="secondary" onClick={() => navigate("/study-director/classes")}>
          Affectation classes
        </Button>
        <Button variant="secondary" onClick={() => navigate("/study-director/exceptions")}>
          Exceptions
        </Button>
        <Button variant="secondary" onClick={() => navigate("/study-director/reports")}>
          Rapports analytiques
        </Button>
        <Button variant="secondary" onClick={() => navigate("/study-director/announcements")}>
          Annonces
        </Button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "16px" }}>
        <Card title="Répartition des notes (publiées)">
          {data?.grade_distribution ? (
            <ul style={{ margin: 0, paddingLeft: "18px", color: "#475569" }}>
              <li>Insuffisant : {data.grade_distribution.insuffisant}</li>
              <li>Passable : {data.grade_distribution.passable}</li>
              <li>Assez bien : {data.grade_distribution.assez_bien}</li>
              <li>Bien : {data.grade_distribution.bien}</li>
              <li>Excellent : {data.grade_distribution.excellent}</li>
            </ul>
          ) : (
            <span style={{ color: "#94a3b8" }}>Aucune donnée</span>
          )}
        </Card>

        <Card title="Cours à faible performance">
          <div style={{ maxHeight: "220px", overflowY: "auto" }}>
            {(data?.low_performing_modules || []).length === 0 ? (
              <span style={{ color: "#94a3b8" }}>Aucun module identifié</span>
            ) : (
              <table style={{ width: "100%", fontSize: "13px", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ textAlign: "left", borderBottom: "1px solid #e5e7eb" }}>
                    <th style={{ padding: "6px 0" }}>Module</th>
                    <th>Moy.</th>
                    <th>N</th>
                  </tr>
                </thead>
                <tbody>
                  {data.low_performing_modules.map((m) => (
                    <tr key={m.module_id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "6px 0" }}>{m.name || m.module_id}</td>
                      <td>{m.avg_note}</td>
                      <td>{m.enrollments}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </Card>
      </div>

      <Card title="Validations récentes des résultats" style={{ marginTop: "16px" }}>
        {(data?.recent_semester_validations || []).length === 0 ? (
          <span style={{ color: "#94a3b8" }}>Aucune validation enregistrée</span>
        ) : (
          <ul style={{ margin: 0, paddingLeft: "18px" }}>
            {data.recent_semester_validations.map((v) => (
              <li key={v.id} style={{ marginBottom: "8px", color: "#475569" }}>
                <strong>{v.semester}</strong>
                {v.academic_year ? ` · ${v.academic_year}` : ""}
                {v.department ? ` · ${v.department}` : ""}
                {v.field_of_study ? ` · ${v.field_of_study}` : ""}
                {" — "}
                {v.validator?.name || "—"}
                {v.comment ? ` — ${v.comment}` : ""}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
