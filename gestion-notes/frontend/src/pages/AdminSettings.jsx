import { useEffect, useState } from "react";
import api from "../services/api";
import Card from "../components/Card";
import Button from "../components/Button";
import Input from "../components/Input";

function AdminSettings() {
  const [data, setData] = useState({});
  const [matrix, setMatrix] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [s, m] = await Promise.all([api.get("/admin/settings"), api.get("/admin/roles-matrix")]);
        setData(s.data || {});
        setMatrix(m.data || null);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        platform_name: data.platform_name,
        academic_year: data.academic_year,
        active_semesters: Array.isArray(data.active_semesters) ? data.active_semesters : ["S1", "S2"],
        student_results_visible: Boolean(data.student_results_visible),
        lock_grades_on_publish: Boolean(data.lock_grades_on_publish),
        locked_semesters: Array.isArray(data.locked_semesters) ? data.locked_semesters : [],
      };
      const res = await api.put("/admin/settings", payload);
      setData(res.data || {});
      alert("Configuration enregistree.");
    } catch (err) {
      alert(err?.response?.data?.message || "Erreur");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p style={{ color: "#64748b" }}>Chargement...</p>;

  const sem = Array.isArray(data.active_semesters) ? data.active_semesters.join(", ") : "S1, S2";
  const locked = Array.isArray(data.locked_semesters) ? data.locked_semesters : [];
  const toggleLocked = (s) => {
    setData((d) => {
      const current = Array.isArray(d.locked_semesters) ? d.locked_semesters : [];
      return current.includes(s)
        ? { ...d, locked_semesters: current.filter((x) => x !== s) }
        : { ...d, locked_semesters: [...current, s] };
    });
  };

  return (
    <div>
      <p style={{ color: "#64748b", maxWidth: "720px", marginTop: 0 }}>
        Parametres globaux : annee universitaire, semestres actifs, visibilite des resultats, verrouillage des notes apres publication.
      </p>

      <Card style={{ marginBottom: "20px" }}>
        <form onSubmit={save} style={{ display: "grid", gap: "14px", maxWidth: "520px" }}>
          <Input
            label="Nom de la plateforme"
            value={data.platform_name ?? ""}
            onChange={(e) => setData((d) => ({ ...d, platform_name: e.target.value }))}
          />
          <Input
            label="Annee academique"
            value={data.academic_year ?? ""}
            onChange={(e) => setData((d) => ({ ...d, academic_year: e.target.value }))}
            placeholder="ex. 2025-2026"
          />
          <Input
            label="Semestres actifs (codes separes par des virgules)"
            value={sem}
            onChange={(e) =>
              setData((d) => ({
                ...d,
                active_semesters: e.target.value.split(",").map((x) => x.trim().toUpperCase()).filter(Boolean),
              }))
            }
            placeholder="S1, S2"
          />
          <label style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "14px" }}>
            <input
              type="checkbox"
              checked={Boolean(data.student_results_visible)}
              onChange={(e) => setData((d) => ({ ...d, student_results_visible: e.target.checked }))}
            />
            Les etudiants peuvent consulter leurs resultats publies
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "14px" }}>
            <input
              type="checkbox"
              checked={Boolean(data.lock_grades_on_publish)}
              onChange={(e) => setData((d) => ({ ...d, lock_grades_on_publish: e.target.checked }))}
            />
            Verrouiller les notes apres publication
          </label>
          <div style={{ display: "grid", gap: "8px" }}>
            <div style={{ fontSize: "14px", fontWeight: 600, color: "#334155" }}>Verrouillage fin de semestre</div>
            <div style={{ fontSize: "13px", color: "#64748b" }}>
              Les semestres verrouilles bloquent la saisie/import/modification/validation/publication des notes et le traitement des reclamations associees.
            </div>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              {["S1", "S2", "S3", "S4", "S5", "S6"].map((s) => (
                <label key={s} style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px" }}>
                  <input type="checkbox" checked={locked.includes(s)} onChange={() => toggleLocked(s)} />
                  {s}
                </label>
              ))}
            </div>
          </div>
          <Button type="submit" isLoading={saving}>
            Enregistrer
          </Button>
        </form>
      </Card>

      <Card title="Roles et responsabilites (apercu)">
        {matrix?.description ? (
          <ul style={{ margin: 0, paddingLeft: "20px", color: "#475569", fontSize: "14px" }}>
            {Object.entries(matrix.description).map(([role, text]) => (
              <li key={role} style={{ marginBottom: "8px" }}>
                <strong>{role}</strong> : {text}
              </li>
            ))}
          </ul>
        ) : (
          <span style={{ color: "#94a3b8" }}>Non disponible</span>
        )}
        <p style={{ fontSize: "13px", color: "#64748b", marginTop: "12px" }}>{matrix?.authorization}</p>
      </Card>

      <Card title="Maintenance" style={{ marginTop: "16px" }}>
        <MaintenanceHint />
      </Card>
    </div>
  );
}

function MaintenanceHint() {
  const [hint, setHint] = useState(null);
  useEffect(() => {
    api.get("/admin/maintenance-hint").then((r) => setHint(r.data)).catch(() => setHint(null));
  }, []);
  if (!hint) return <span style={{ color: "#94a3b8" }}>—</span>;
  return (
    <ul style={{ margin: 0, paddingLeft: "18px", color: "#475569" }}>
      <li>{hint.backup}</li>
      <li>{hint.updates}</li>
    </ul>
  );
}

export default AdminSettings;
