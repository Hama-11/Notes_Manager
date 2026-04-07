import { useState } from "react";
import api from "../../services/api";
import Card from "../../components/Card";
import Button from "../../components/Button";
import Input from "../../components/Input";

function ClassAssignments() {
  const [ids, setIds] = useState("");
  const [groupClass, setGroupClass] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const student_ids = ids
      .split(/[\s,;]+/)
      .map((x) => parseInt(x.trim(), 10))
      .filter((n) => !Number.isNaN(n));
    if (student_ids.length === 0) {
      alert("Indiquez au moins un ID etudiant (users.id).");
      return;
    }
    setLoading(true);
    try {
      const res = await api.post("/study-director/students/assign-class", {
        student_ids,
        group_class: groupClass,
      });
      alert(`${res.data?.updated ?? 0} etudiant(s) mis a jour.`);
    } catch (err) {
      alert(err?.response?.data?.message || "Erreur");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <p style={{ color: "#64748b", maxWidth: "640px", marginTop: 0 }}>
        Attribue un libelle de classe / promotion (champ <code>group_class</code>) a plusieurs etudiants a partir de leur identifiant interne.
      </p>
      <Card>
        <form onSubmit={submit} style={{ display: "grid", gap: "14px", maxWidth: "480px" }}>
          <div>
            <label style={{ display: "block", marginBottom: "6px", fontWeight: 500 }}>IDs etudiants</label>
            <textarea
              value={ids}
              onChange={(e) => setIds(e.target.value)}
              rows={4}
              placeholder="ex. 1, 2, 5 ou un par ligne"
              style={{ width: "100%", padding: "12px", borderRadius: "10px", border: "1px solid #e5e7eb", fontFamily: "inherit" }}
            />
          </div>
          <Input
            label="Classe / promotion (group_class)"
            value={groupClass}
            onChange={(e) => setGroupClass(e.target.value)}
            required
          />
          <Button type="submit" isLoading={loading}>
            Appliquer
          </Button>
        </form>
      </Card>
    </div>
  );
}

export default ClassAssignments;
