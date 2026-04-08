import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import Card from "../components/Card";
import Input from "../components/Input";
import Button from "../components/Button";

function Profile({ user }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    department: "",
    address: "",
    specialization: "",
    office_hours: "",
    bio: "",
    password: "",
    password_confirmation: "",
  });
  const [preview, setPreview] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const requiredFields = useMemo(() => {
    const common = ["name", "email", "phone", "department", "address"];
    if (user?.role === "student") return [...common, "student_id", "level", "field_of_study", "group_class"];
    if (user?.role === "professor" || user?.role === "teacher") return [...common, "employee_id", "specialization", "grade"];
    return common;
  }, [user?.role]);

  const missingFields = useMemo(() => {
    return requiredFields.filter((k) => !String((user?.[k] ?? form?.[k] ?? "")).trim());
  }, [requiredFields, user, form]);
  const completion = useMemo(() => {
    if (requiredFields.length === 0) return 100;
    return Math.round(((requiredFields.length - missingFields.length) / requiredFields.length) * 100);
  }, [requiredFields.length, missingFields.length]);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await api.get("/profile");
        const p = res.data || {};
        setForm((prev) => ({
          ...prev,
          name: p.name || "",
          email: p.email || "",
          phone: p.phone || "",
          department: p.department || "",
          address: p.address || "",
          specialization: p.specialization || "",
          office_hours: p.office_hours || "",
          bio: p.bio || "",
        }));
        setPreview(p.profile_picture || "");
      } catch (err) {
        console.error("Error loading profile:", err);
      }
    };
    loadProfile();
  }, []);

  const currentPreview = useMemo(() => {
    if (file) return URL.createObjectURL(file);
    return preview;
  }, [file, preview]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (form.password && form.password !== form.password_confirmation) {
      alert("Les mots de passe ne correspondent pas.");
      return;
    }

    setLoading(true);
    try {
      const data = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== "") data.append(k, v);
      });
      if (file) data.append("profile_picture", file);

      const res = await api.post("/profile", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      localStorage.setItem("user", JSON.stringify(res.data));
      alert("Profil mis a jour avec succes.");
      window.location.reload();
    } catch (err) {
      alert(err?.response?.data?.message || "Erreur mise a jour profil");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <p style={{ color: "#64748b", marginTop: 0 }}>Mettez a jour vos informations personnelles et votre photo.</p>
      <Card>
        <div style={{ display: "grid", gap: "8px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <strong>Progression du profil</strong>
            <span style={{ color: completion >= 80 ? "#16a34a" : "#b45309", fontWeight: 600 }}>{completion}% complete</span>
          </div>
          <div style={{ height: "10px", borderRadius: "999px", background: "#e2e8f0", overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${completion}%`, background: completion >= 80 ? "#10b981" : "#f59e0b" }} />
          </div>
          {missingFields.length > 0 ? (
            <div style={{ fontSize: "13px", color: "#64748b" }}>
              Actions recommandees: completer {missingFields.slice(0, 5).join(", ")}{missingFields.length > 5 ? "..." : ""}
            </div>
          ) : (
            <div style={{ fontSize: "13px", color: "#16a34a" }}>Profil complet. Excellent.</div>
          )}
        </div>
      </Card>

      <Card>
        <form onSubmit={handleSave} style={{ display: "grid", gap: "14px", maxWidth: "760px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "4px" }}>
            <div style={{ width: "72px", height: "72px", borderRadius: "14px", overflow: "hidden", background: "#f1f5f9", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {currentPreview ? (
                <img src={currentPreview} alt="profile preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <span style={{ color: "#94a3b8", fontSize: "12px" }}>No photo</span>
              )}
            </div>
            <div>
              <label style={{ fontSize: "14px", fontWeight: "500", color: "#374151", display: "block", marginBottom: "6px" }}>
                Photo de profil
              </label>
              <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} />
            </div>
          </div>

          <Input label="Nom" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} required />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} required />
          <Input label="Telephone" value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} />
          <Input label="Departement" value={form.department} onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))} />
          <Input label="Adresse" value={form.address} onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))} />

          {(user?.role === "professor" || user?.role === "teacher") && (
            <>
              <Input label="Specialisation" value={form.specialization} onChange={(e) => setForm((p) => ({ ...p, specialization: e.target.value }))} />
              <Input label="Heures de permanence" value={form.office_hours} onChange={(e) => setForm((p) => ({ ...p, office_hours: e.target.value }))} />
            </>
          )}

          <Input label="Nouveau mot de passe" type="password" value={form.password} onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))} />
          <Input label="Confirmer mot de passe" type="password" value={form.password_confirmation} onChange={(e) => setForm((p) => ({ ...p, password_confirmation: e.target.value }))} />

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <Button type="submit" isLoading={loading}>Mettre a jour</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

export default Profile;
