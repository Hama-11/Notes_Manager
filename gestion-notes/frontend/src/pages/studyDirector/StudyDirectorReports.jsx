import { useEffect, useState } from "react";
import api from "../../services/api";
import Card from "../../components/Card";
import Button from "../../components/Button";

function StudyDirectorReports() {
  const [semester, setSemester] = useState("");
  const [anonymized, setAnonymized] = useState(true);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const params = { anonymized: anonymized ? "1" : "0" };
      if (semester === "S1" || semester === "S2") params.semester = semester;
      const res = await api.get("/study-director/reports", { params });
      setData(res.data);
    } catch (e) {
      console.error(e);
      alert("Erreur chargement rapport");
    } finally {
      setLoading(false);
    }
  };

  const exportCsv = async () => {
    try {
      const params = {};
      if (semester === "S1" || semester === "S2") params.semester = semester;
      const res = await api.get("/study-director/reports/export.csv", {
        responseType: "blob",
        params,
      });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: "text/csv" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `rapport_modules_${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      alert("Export impossible");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const downloadJson = () => {
    if (!data) return;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "rapport-analytique.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <p style={{ color: "#64748b", maxWidth: "720px", marginTop: 0 }}>
        Statistiques agrégées par module. Mode anonymisé par défaut (sans moyennes individuelles).
      </p>

      <Card style={{ marginBottom: "16px" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
          <select
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            style={{ padding: "10px 14px", borderRadius: "10px", border: "1px solid #e5e7eb" }}
          >
            <option value="">Tous semestres (modules)</option>
            <option value="S1">S1</option>
            <option value="S2">S2</option>
          </select>
          <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px" }}>
            <input type="checkbox" checked={anonymized} onChange={(e) => setAnonymized(e.target.checked)} />
            Données anonymisées (masquer moyennes par étudiant)
          </label>
          <Button onClick={load} isLoading={loading}>
            Actualiser
          </Button>
          <Button variant="secondary" type="button" onClick={downloadJson} disabled={!data}>
            Télécharger JSON
          </Button>
          <Button variant="secondary" type="button" onClick={exportCsv}>
            Export CSV
          </Button>
        </div>
      </Card>

      <Card title="Synthèse par module (notes publiées)">
        {!data?.modules?.length ? (
          <span style={{ color: "#94a3b8" }}>Aucune donnée</span>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", fontSize: "13px", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ textAlign: "left", borderBottom: "1px solid #e5e7eb" }}>
                  <th style={{ padding: "8px" }}>Module</th>
                  <th>Effectif</th>
                  <th>Moyenne</th>
                  <th>Écart-type</th>
                </tr>
              </thead>
              <tbody>
                {data.modules.map((m) => (
                  <tr key={m.module_id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td style={{ padding: "8px" }}>{m.module_label}</td>
                    <td>{m.sample_size}</td>
                    <td>{m.average}</td>
                    <td>{m.std_dev ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {data?.per_student_averages && (
        <Card title="Moyennes individuelles (aperçu)" style={{ marginTop: "16px" }}>
          <p style={{ fontSize: "13px", color: "#64748b" }}>Limité aux 200 premiers enregistrements triés par moyenne.</p>
          <div style={{ maxHeight: "240px", overflowY: "auto", fontSize: "13px" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ textAlign: "left" }}>
                  <th style={{ padding: "6px" }}>ID étudiant</th>
                  <th>Moyenne</th>
                  <th>Modules</th>
                </tr>
              </thead>
              <tbody>
                {data.per_student_averages.map((r) => (
                  <tr key={r.student_id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td style={{ padding: "6px" }}>{r.student_id}</td>
                    <td>{r.average}</td>
                    <td>{r.modules_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

export default StudyDirectorReports;
