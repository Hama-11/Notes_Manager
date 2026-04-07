import { useState } from "react";
import api from "../../services/api";
import Card from "../../components/Card";
import Button from "../../components/Button";
import Input from "../../components/Input";

function StudyDirectorValidate() {
  const [semester, setSemester] = useState("S1");
  const [academicYear, setAcademicYear] = useState("");
  const [department, setDepartment] = useState("");
  const [fieldOfStudy, setFieldOfStudy] = useState("");
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/study-director/validate-semester", {
        semester,
        academic_year: academicYear || null,
        department: department || null,
        field_of_study: fieldOfStudy || null,
        comment: comment || null,
      });
      alert("Validation officielle enregistrée. Vous pouvez poursuivre la génération des relevés côté processus métier.");
      setComment("");
    } catch (err) {
      alert(err?.response?.data?.message || "Erreur");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <p style={{ color: "#64748b", maxWidth: "640px", marginTop: 0 }}>
        Enregistre une décision de validation pour un semestre (éventuellement filtrée par département ou filière).
        Cette trace documente la clôture académique et peut précéder la diffusion des relevés.
      </p>
      <Card>
        <form onSubmit={submit} style={{ display: "grid", gap: "14px", maxWidth: "480px" }}>
          <div>
            <label style={{ display: "block", marginBottom: "6px", fontWeight: 500 }}>Semestre</label>
            <select
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              style={{ width: "100%", padding: "12px", borderRadius: "10px", border: "1px solid #e5e7eb" }}
            >
              <option value="S1">S1</option>
              <option value="S2">S2</option>
            </select>
          </div>
          <Input label="Année académique (optionnel)" value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} placeholder="ex. 2025-2026" />
          <Input label="Département (optionnel)" value={department} onChange={(e) => setDepartment(e.target.value)} />
          <Input label="Filière / programme (optionnel)" value={fieldOfStudy} onChange={(e) => setFieldOfStudy(e.target.value)} />
          <div>
            <label style={{ display: "block", marginBottom: "6px", fontWeight: 500 }}>Commentaire</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              style={{ width: "100%", padding: "12px", borderRadius: "10px", border: "1px solid #e5e7eb", fontFamily: "inherit" }}
            />
          </div>
          <Button type="submit" isLoading={loading}>
            Enregistrer la validation
          </Button>
        </form>
      </Card>
    </div>
  );
}

export default StudyDirectorValidate;
