import { useEffect, useState } from "react";
import api from "../../services/api";
import Card from "../../components/Card";
import Table from "../../components/Table";
import Button from "../../components/Button";
import Input from "../../components/Input";

const types = [
  { value: "dispense", label: "Dispense" },
  { value: "redoublement", label: "Redoublement" },
  { value: "reorientation", label: "Réorientation" },
  { value: "amenagement", label: "Aménagement de parcours" },
];

export default function AcademicExceptionsPage() {
  const [rows, setRows] = useState([]);
  const [studentId, setStudentId] = useState("");
  const [type, setType] = useState("dispense");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  const load = async () => {
    try {
      const res = await api.get("/academic-exceptions");
      setRows(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const create = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/academic-exceptions", {
        student_id: Number(studentId),
        type,
        reason,
      });
      setStudentId("");
      setReason("");
      load();
    } catch (err) {
      alert(err?.response?.data?.message || "Erreur");
    } finally {
      setLoading(false);
    }
  };

  const decide = async (id, status) => {
    const note = window.prompt("Décision / commentaire (optionnel)") || "";
    try {
      await api.put(`/academic-exceptions/${id}`, { status, decision_note: note || null });
      load();
    } catch {
      alert("Action impossible");
    }
  };

  const columns = [
    { header: "Étudiant", key: "student", render: (r) => r.student?.name || r.student_id },
    { header: "Type", key: "type" },
    { header: "Statut", key: "status" },
    {
      header: "Actions",
      key: "a",
      render: (r) =>
        r.status === "pending" ? (
          <div style={{ display: "flex", gap: "6px" }}>
            <Button size="sm" onClick={() => decide(r.id, "approved")}>
              Approuver
            </Button>
            <Button size="sm" variant="secondary" onClick={() => decide(r.id, "rejected")}>
              Rejeter
            </Button>
          </div>
        ) : (
          <span style={{ color: "#94a3b8" }}>{r.decision_note || "—"}</span>
        ),
    },
  ];

  return (
    <div>
      <p style={{ color: "#64748b" }}>Dispenses, redoublements, réorientations et aménagements documentés.</p>

      <Card style={{ marginBottom: "16px" }} title="Nouvelle demande">
        <form onSubmit={create} style={{ display: "grid", gap: "12px", maxWidth: "440px" }}>
          <Input
            label="ID étudiant (users.id)"
            type="number"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            required
          />
          <div>
            <label style={{ display: "block", marginBottom: "6px", fontWeight: 500 }}>Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              style={{ width: "100%", padding: "12px", borderRadius: "10px", border: "1px solid #e5e7eb" }}
            >
              {types.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <Input label="Motif / contexte" value={reason} onChange={(e) => setReason(e.target.value)} required />
          <Button type="submit" isLoading={loading}>
            Enregistrer
          </Button>
        </form>
      </Card>

      <Card>
        <Table columns={columns} data={rows} />
      </Card>
    </div>
  );
}
