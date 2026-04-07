import { useEffect, useState } from "react";
import api from "../../services/api";
import Card from "../../components/Card";
import Input from "../../components/Input";
import Button from "../../components/Button";
import Badge from "../../components/Badge";

function StudentDossiers() {
  const [q, setQ] = useState("");
  const [list, setList] = useState([]);
  const [dossier, setDossier] = useState(null);
  const [loading, setLoading] = useState(false);

  const search = async () => {
    setLoading(true);
    try {
      const res = await api.get("/study-director/students", { params: { q } });
      setList(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      console.error(e);
      setList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    search();
  }, []);

  const loadDossier = async (id) => {
    try {
      const res = await api.get(`/study-director/students/${id}/dossier`);
      setDossier(res.data);
    } catch (e) {
      alert("Impossible de charger le dossier");
    }
  };

  return (
    <div>
      <p style={{ color: "#64748b", marginTop: 0 }}>Historique des notes, réclamations et décisions d&apos;exception.</p>

      <Card style={{ marginBottom: "16px" }}>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "flex-end" }}>
          <div style={{ flex: 1, minWidth: "200px" }}>
            <Input label="Recherche" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nom, email, numéro étudiant" />
          </div>
          <Button onClick={search} isLoading={loading}>
            Rechercher
          </Button>
        </div>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(280px, 1fr) 2fr", gap: "16px", alignItems: "start" }}>
        <Card title="Résultats">
          <div style={{ maxHeight: "420px", overflowY: "auto" }}>
            {list.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => loadDossier(s.id)}
                style={{
                  display: "block",
                  width: "100%",
                  textAlign: "left",
                  padding: "10px 12px",
                  marginBottom: "6px",
                  border: "1px solid #e5e7eb",
                  borderRadius: "10px",
                  background: dossier?.student?.id === s.id ? "#eef2ff" : "#fff",
                  cursor: "pointer",
                }}
              >
                <div style={{ fontWeight: 600 }}>{s.name}</div>
                <div style={{ fontSize: "12px", color: "#64748b" }}>{s.email}</div>
                <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                  {s.department || "—"} · {s.field_of_study || "—"}
                </div>
              </button>
            ))}
            {list.length === 0 && <span style={{ color: "#94a3b8" }}>Aucun étudiant</span>}
          </div>
        </Card>

        <Card title={dossier ? `Dossier — ${dossier.student?.name}` : "Sélectionnez un étudiant"}>
          {!dossier ? (
            <span style={{ color: "#94a3b8" }}>Choisissez une ligne à gauche.</span>
          ) : (
            <div style={{ display: "grid", gap: "20px" }}>
              <div>
                <h3 style={{ fontSize: "15px", margin: "0 0 8px" }}>Notes</h3>
                <div style={{ maxHeight: "200px", overflowY: "auto", fontSize: "13px" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr style={{ textAlign: "left", borderBottom: "1px solid #e5e7eb" }}>
                        <th style={{ padding: "4px" }}>Module</th>
                        <th>Note</th>
                        <th>Statut</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(dossier.notes || []).map((n) => (
                        <tr key={n.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                          <td style={{ padding: "6px 4px" }}>{n.module?.name || n.module_id}</td>
                          <td>{n.note}</td>
                          <td>
                            <Badge variant={n.status === "publie" ? "success" : n.status === "valide" ? "primary" : "warning"}>
                              {n.status}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div>
                <h3 style={{ fontSize: "15px", margin: "0 0 8px" }}>Réclamations</h3>
                <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "13px", color: "#475569" }}>
                  {(dossier.claims || []).map((c) => (
                    <li key={c.id} style={{ marginBottom: "6px" }}>
                      {c.claim_type} — {c.status}
                      {c.message ? ` — ${c.message.slice(0, 80)}${c.message.length > 80 ? "…" : ""}` : ""}
                    </li>
                  ))}
                  {(!dossier.claims || dossier.claims.length === 0) && <li>Aucune</li>}
                </ul>
              </div>
              <div>
                <h3 style={{ fontSize: "15px", margin: "0 0 8px" }}>Exceptions académiques</h3>
                <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "13px", color: "#475569" }}>
                  {(dossier.academic_exceptions || []).map((ex) => (
                    <li key={ex.id} style={{ marginBottom: "6px" }}>
                      <strong>{ex.type}</strong> — {ex.status}
                      {ex.decision_note ? ` — ${ex.decision_note}` : ""}
                    </li>
                  ))}
                  {(!dossier.academic_exceptions || dossier.academic_exceptions.length === 0) && <li>Aucune</li>}
                </ul>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

export default StudentDossiers;
