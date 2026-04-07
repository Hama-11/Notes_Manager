import { useEffect, useMemo, useState } from "react";
import { Edit2, Plus, Search, Trash2, Users } from "lucide-react";
import api from "../../services/api";
import Card from "../../components/Card";
import Table from "../../components/Table";
import Button from "../../components/Button";
import Input from "../../components/Input";
import Badge from "../../components/Badge";

const emptyForm = {
  name: "",
  email: "",
  username: "",
  password: "",
  cin: "",
  department: "",
  semester: "",
  phone: "",
  birth_date: "",
  gender: "",
  address: "",
  student_id: "",
  level: "",
  field_of_study: "",
  group_class: "",
  enrollment_date: "",
  status: "active",
  profile_picture: "",
  employee_id: "",
  office_address: "",
  specialization: "",
  grade: "",
  office_hours: "",
  bio: "",
};

function ActorFormModal({ title, initialValues, onClose, onSubmit, loading, endpoint }) {
  const [form, setForm] = useState({ ...emptyForm, ...initialValues });

  const handleChange = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <div style={overlayStyle} onClick={onClose}>
      <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
        <h2 style={{ marginTop: 0, marginBottom: "20px", color: "#1e293b" }}>{title}</h2>
        <form onSubmit={submit} style={{ display: "grid", gap: "12px" }}>
          <Input label="Nom" value={form.name} onChange={(e) => handleChange("name", e.target.value)} required />
          <Input label="Email" type="email" value={form.email} onChange={(e) => handleChange("email", e.target.value)} required />
          <Input label="Username" value={form.username || ""} onChange={(e) => handleChange("username", e.target.value)} />
          <Input
            label={initialValues?.id ? "Nouveau mot de passe (optionnel)" : "Mot de passe"}
            type="password"
            value={form.password}
            onChange={(e) => handleChange("password", e.target.value)}
            required={!initialValues?.id}
          />
          <Input label="CIN" value={form.cin || ""} onChange={(e) => handleChange("cin", e.target.value)} />
          <Input label="Date de naissance" type="date" value={form.birth_date || ""} onChange={(e) => handleChange("birth_date", e.target.value)} />
          <div>
            <label style={{ fontSize: "14px", fontWeight: "500", color: "#374151", display: "block", marginBottom: "6px" }}>Genre</label>
            <select value={form.gender || ""} onChange={(e) => handleChange("gender", e.target.value)} style={{ width: "100%", padding: "12px 14px", borderRadius: "10px", border: "1.5px solid #e5e7eb" }}>
              <option value="">--</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>
          <Input label="Adresse" value={form.address || ""} onChange={(e) => handleChange("address", e.target.value)} />
          <Input label="Département" value={form.department || ""} onChange={(e) => handleChange("department", e.target.value)} />
          {endpoint === "students" && (
            <div>
              <label style={{ fontSize: "14px", fontWeight: "500", color: "#374151", display: "block", marginBottom: "6px" }}>
                Semestre
              </label>
              <select
                value={form.semester || ""}
                onChange={(e) => handleChange("semester", e.target.value)}
                style={{ width: "100%", padding: "12px 14px", borderRadius: "10px", border: "1.5px solid #e5e7eb" }}
              >
                <option value="">--</option>
                <option value="S1">Semestre 1</option>
                <option value="S2">Semestre 2</option>
              </select>
            </div>
          )}
          <Input label="Téléphone" value={form.phone || ""} onChange={(e) => handleChange("phone", e.target.value)} />
          <Input label="Date d'inscription" type="date" value={form.enrollment_date || ""} onChange={(e) => handleChange("enrollment_date", e.target.value)} />
          <div>
            <label style={{ fontSize: "14px", fontWeight: "500", color: "#374151", display: "block", marginBottom: "6px" }}>Status</label>
            <select value={form.status || "active"} onChange={(e) => handleChange("status", e.target.value)} style={{ width: "100%", padding: "12px 14px", borderRadius: "10px", border: "1.5px solid #e5e7eb" }}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {endpoint === "students" && (
            <>
              <Input label="Matricule etudiant" value={form.student_id || ""} onChange={(e) => handleChange("student_id", e.target.value)} />
              <Input label="Niveau (L1/L2...)" value={form.level || ""} onChange={(e) => handleChange("level", e.target.value)} />
              <Input label="Filiere" value={form.field_of_study || ""} onChange={(e) => handleChange("field_of_study", e.target.value)} />
              <Input label="Groupe / Classe" value={form.group_class || ""} onChange={(e) => handleChange("group_class", e.target.value)} />
            </>
          )}

          {endpoint === "professors" && (
            <>
              <Input label="Matricule employe" value={form.employee_id || ""} onChange={(e) => handleChange("employee_id", e.target.value)} />
              <Input label="Bureau" value={form.office_address || ""} onChange={(e) => handleChange("office_address", e.target.value)} />
              <Input label="Specialisation" value={form.specialization || ""} onChange={(e) => handleChange("specialization", e.target.value)} />
              <Input label="Grade" value={form.grade || ""} onChange={(e) => handleChange("grade", e.target.value)} />
              <Input label="Heures de permanence" value={form.office_hours || ""} onChange={(e) => handleChange("office_hours", e.target.value)} />
              <Input label="Bio/CV court" value={form.bio || ""} onChange={(e) => handleChange("bio", e.target.value)} />
            </>
          )}

          {endpoint === "directors" && (
            <>
              <Input label="Matricule / ID fonction" value={form.employee_id || ""} onChange={(e) => handleChange("employee_id", e.target.value)} />
              <Input label="Bureau" value={form.office_address || ""} onChange={(e) => handleChange("office_address", e.target.value)} />
            </>
          )}

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "8px" }}>
            <Button variant="secondary" type="button" onClick={onClose}>Annuler</Button>
            <Button type="submit" isLoading={loading}>{initialValues?.id ? "Mettre à jour" : "Créer"}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ActorManagementPage({ endpoint, title, description, badgeVariant = "success", canManage = false }) {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalState, setModalState] = useState({ open: false, record: null });
  const [saving, setSaving] = useState(false);

  const loadItems = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/${endpoint}`);
      setItems(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error(`Erreur chargement ${endpoint}:`, error);
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, [endpoint]);

  const filteredItems = useMemo(() => {
    const q = search.toLowerCase();
    return items.filter((item) =>
      item.name?.toLowerCase().includes(q) ||
      item.email?.toLowerCase().includes(q) ||
      String(item.cin || "").toLowerCase().includes(q)
    );
  }, [items, search]);

  const handleDelete = async (id) => {
    if (!canManage) return;
    if (!window.confirm("Confirmer la suppression ?")) return;
    try {
      await api.delete(`/${endpoint}/${id}`);
      loadItems();
    } catch (error) {
      console.error(`Erreur suppression ${endpoint}:`, error);
      alert("Suppression impossible.");
    }
  };

  const handleSave = async (form) => {
    setSaving(true);
    try {
      const payload = { ...form };
      if (!payload.password) {
        delete payload.password;
      }

      if (modalState.record?.id) {
        await api.put(`/${endpoint}/${modalState.record.id}`, payload);
      } else {
        await api.post(`/${endpoint}`, payload);
      }
      setModalState({ open: false, record: null });
      loadItems();
    } catch (error) {
      console.error(`Erreur sauvegarde ${endpoint}:`, error);
      alert(error?.response?.data?.message || "Erreur de validation.");
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { header: "Nom", key: "name" },
    { header: "Email", key: "email" },
    { header: "Username", key: "username", render: (row) => row.username || "-" },
    { header: "CIN", key: "cin", render: (row) => row.cin || "-" },
    { header: "Département", key: "department", render: (row) => row.department || "-" },
    ...(endpoint === "students"
      ? [{ header: "Semestre", key: "semester", render: (row) => row.semester || "-" }]
      : []),
    { header: "Téléphone", key: "phone", render: (row) => row.phone || "-" },
    { header: "Statut", key: "status", render: (row) => row.status || "active" },
    { header: "Rôle", key: "role", render: (row) => <Badge variant={badgeVariant}>{row.role}</Badge> },
    {
      header: "Actions",
      key: "actions",
      render: (row) => (
        <div style={{ display: "flex", gap: "8px" }}>
          {canManage && (
            <>
              <Button size="sm" variant="ghost" onClick={() => setModalState({ open: true, record: row })}>
                <Edit2 size={14} />
              </Button>
              <Button size="sm" variant="ghost" onClick={() => handleDelete(row.id)}>
                <Trash2 size={14} style={{ color: "#ef4444" }} />
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
        <div>
          <p style={{ margin: 0, color: "#64748b", fontSize: "15px", maxWidth: "720px" }}>
            {description || `Liste, ajout et edition de ${title.toLowerCase()}.`}
          </p>
        </div>
        {canManage && (
          <Button onClick={() => setModalState({ open: true, record: null })}>
            <Plus size={16} /> Ajouter
          </Button>
        )}
      </div>

      <Card>
        <div style={{ maxWidth: "320px", marginBottom: "16px" }}>
          <Input
            placeholder={`Rechercher ${title.toLowerCase()}...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            icon={<Search size={16} />}
          />
        </div>
        {loading ? (
          <div style={{ padding: "24px", color: "#64748b" }}><Users size={16} /> Chargement...</div>
        ) : (
          <Table columns={columns} data={filteredItems} emptyMessage={`Aucun element dans ${title}.`} />
        )}
      </Card>

      {modalState.open && (
        <ActorFormModal
          title={modalState.record ? `Modifier ${title.slice(0, -1)}` : `Ajouter ${title.slice(0, -1)}`}
          initialValues={modalState.record || emptyForm}
          endpoint={endpoint}
          onClose={() => setModalState({ open: false, record: null })}
          onSubmit={handleSave}
          loading={saving}
        />
      )}
    </div>
  );
}

const overlayStyle = {
  position: "fixed",
  inset: 0,
  backgroundColor: "rgba(0,0,0,0.45)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 999,
};

const modalStyle = {
  width: "100%",
  maxWidth: "520px",
  background: "#fff",
  borderRadius: "12px",
  padding: "20px",
};

export default ActorManagementPage;
