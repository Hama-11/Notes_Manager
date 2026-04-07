import { useEffect, useState } from "react";
import api from "../services/api";
import Card from "../components/Card";
import Button from "../components/Button";
import Input from "../components/Input";
import Table from "../components/Table";

function Claims({ user }) {
  const [claims, setClaims] = useState([]);
  const [noteId, setNoteId] = useState("");
  const [claimType, setClaimType] = useState("reclamation");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const loadClaims = async () => {
    try {
      const res = await api.get("/claims");
      setClaims(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error loading claims:", err);
    }
  };

  useEffect(() => {
    loadClaims();
  }, []);

  const createClaim = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/claims", { note_id: noteId, claim_type: claimType, message });
      setNoteId("");
      setClaimType("reclamation");
      setMessage("");
      loadClaims();
    } catch (err) {
      alert(err?.response?.data?.message || "Erreur reclamation");
    } finally {
      setLoading(false);
    }
  };

  const resolve = async (id, status) => {
    const adminResponse =
      window.prompt("Message a enregistrer pour l'etudiant (optionnel) :") || "";
    try {
      await api.post(`/claims/${id}/resolve`, {
        status,
        admin_response: adminResponse.trim() || null,
      });
      loadClaims();
    } catch (err) {
      alert(err?.response?.data?.message || "Action impossible");
    }
  };

  const columns = [
    { header: "Note ID", key: "note_id" },
    {
      header: "Type",
      key: "claim_type",
      render: (r) => (r.claim_type === "double_correction" ? "Double correction" : "Reclamation"),
    },
    { header: "Etudiant", key: "student", render: (r) => r.student?.name || "-" },
    { header: "Message", key: "message" },
    { header: "Statut", key: "status" },
    {
      header: "Actions",
      key: "actions",
      render: (r) => (
        <div style={{ display: "flex", gap: "8px" }}>
          {user?.role === "director" && r.status === "open" && (
            <>
              <Button size="sm" onClick={() => resolve(r.id, "resolved")}>Resoudre</Button>
              <Button size="sm" variant="secondary" onClick={() => resolve(r.id, "rejected")}>Rejeter</Button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      {user?.role === "student" && (
        <Card style={{ marginBottom: "16px" }}>
          <form onSubmit={createClaim} style={{ display: "grid", gap: "10px" }}>
            <Input label="Note ID" type="number" value={noteId} onChange={(e) => setNoteId(e.target.value)} required />
            <div>
              <label style={{ fontSize: "14px", fontWeight: "500", color: "#374151", display: "block", marginBottom: "6px" }}>
                Type de demande
              </label>
              <select
                value={claimType}
                onChange={(e) => setClaimType(e.target.value)}
                style={{ width: "100%", padding: "12px 14px", borderRadius: "10px", border: "1.5px solid #e5e7eb" }}
              >
                <option value="reclamation">Reclamation classique</option>
                <option value="double_correction">Demande de double correction d'examen</option>
              </select>
            </div>
            <Input label="Message" value={message} onChange={(e) => setMessage(e.target.value)} required />
            <Button type="submit" isLoading={loading}>Envoyer reclamation</Button>
          </form>
        </Card>
      )}
      <Card>
        <Table columns={columns} data={claims} />
      </Card>
    </div>
  );
}

export default Claims;
