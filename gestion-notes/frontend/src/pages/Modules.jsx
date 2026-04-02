import { useEffect, useState } from "react";
import { Search, Plus, Trash2, User, BookOpen, CheckCircle } from "lucide-react";
import api from "../services/api";
import Card from "../components/Card";
import Table from "../components/Table";
import Button from "../components/Button";
import Input from "../components/Input";
import Badge from "../components/Badge";

function Modules({ user, onRefresh }) {
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [semesterFilter, setSemesterFilter] = useState("S1");
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    loadModules();
  }, [semesterFilter]);

  const loadModules = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/modules?semester=${semesterFilter}`);
      setModules(res.data || []);
    } catch (err) {
      console.error("Error loading modules:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer ce module ?")) {
      try {
        await api.delete(`/modules/${id}`);
        loadModules();
      } catch (err) {
        console.error("Error deleting module:", err);
        alert("Erreur lors de la suppression");
      }
    }
  };

  const columns = [
    {
      header: "Module",
      key: "name",
      render: (row) => (
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "10px",
              backgroundColor: "#eef2ff",
              color: "#4f46e5",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: "600",
              fontSize: "14px",
            }}
          >
            {row.name?.charAt(0).toUpperCase() || "M"}
          </div>
          <div>
            <div style={{ fontWeight: "500", color: "#1e293b" }}>
              {row.name}
            </div>
            <div style={{ fontSize: "12px", color: "#94a3b8" }}>
              ID: {row.id}
            </div>
          </div>
        </div>
      ),
    },
    {
      header: "Enseignant",
      key: "teacher_id",
      render: (row) => (
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <User size={16} style={{ color: "#94a3b8" }} />
          <span style={{ color: "#64748b" }}>
            {row.teacher?.name || (row.teacher_id ? `ID: ${row.teacher_id}` : "Non assigne")}
          </span>
        </div>
      ),
    },
    {
      header: "Semestre",
      key: "semester",
      render: (row) => <Badge variant="info">{row.semester || "-"}</Badge>,
    },
    {
      header: "Statut",
      key: "status",
      render: () => <Badge variant="success">Actif</Badge>,
    },
    {
      header: "Actions",
      key: "actions",
      render: (row) => (
        <div style={{ display: "flex", gap: "8px" }}>
          {(user?.role === "admin" || user?.role === "professor") && (
            <>
              <Button size="sm" variant="ghost" onClick={() => handleDelete(row.id)}>
                <Trash2 size={16} style={{ color: "#ef4444" }} />
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  const filteredModules = modules.filter((m) =>
    m.name?.toLowerCase().includes(search.toLowerCase())
  );

  const headerStyles = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "24px",
    flexWrap: "wrap",
    gap: "16px",
  };

  const titleSectionStyles = {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  };

  const titleStyles = {
    fontSize: "24px",
    fontWeight: "700",
    color: "#1e293b",
    margin: 0,
  };

  const subtitleStyles = {
    fontSize: "14px",
    color: "#64748b",
    margin: 0,
  };

  const actionsStyles = {
    display: "flex",
    gap: "12px",
    alignItems: "center",
  };

  const statsRowStyles = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "16px",
    marginBottom: "24px",
  };

  const statCardStyles = {
    backgroundColor: "#ffffff",
    borderRadius: "14px",
    padding: "20px",
    border: "1px solid #e2e8f0",
    display: "flex",
    alignItems: "center",
    gap: "16px",
    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
  };

  const statIconStyles = {
    width: "48px",
    height: "48px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#eef2ff",
            color: "#4f46e5",
  };

  return (
    <div style={{ animation: "fadeIn 0.4s ease-out" }}>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Header */}
      <div style={headerStyles}>
        <div style={titleSectionStyles}>
          <h1 style={titleStyles}>Modules</h1>
          <p style={subtitleStyles}>Gérez les modules de formation</p>
        </div>
        <div style={actionsStyles}>
          <select
            value={semesterFilter}
            onChange={(e) => setSemesterFilter(e.target.value)}
            style={{ padding: "10px 12px", borderRadius: "8px", border: "1px solid #e2e8f0" }}
          >
            <option value="S1">Semestre 1</option>
            <option value="S2">Semestre 2</option>
          </select>
          {(user?.role === "admin" || user?.role === "professor") && (
            <Button onClick={() => setShowAddModal(true)}>
              <Plus size={18} />
              Ajouter un module
            </Button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div style={statsRowStyles}>
        <div style={statCardStyles}>
          <div style={statIconStyles}>
            <BookOpen size={24} />
          </div>
          <div>
            <div style={{ fontSize: "28px", fontWeight: "700", color: "#1e293b" }}>
              {modules.length}
            </div>
            <div style={{ fontSize: "14px", color: "#64748b" }}>
              Total Modules
            </div>
          </div>
        </div>
        <div style={statCardStyles}>
          <div
            style={{
              ...statIconStyles,
              backgroundColor: "#ecfdf5",
              color: "#14b8a6",
            }}
          >
            <CheckCircle size={24} />
          </div>
          <div>
            <div style={{ fontSize: "28px", fontWeight: "700", color: "#1e293b" }}>
              {modules.length}
            </div>
            <div style={{ fontSize: "14px", color: "#64748b" }}>
              Modules Actifs
            </div>
          </div>
        </div>
      </div>

      {/* Search & Table */}
      <Card>
        <div
          style={{
            marginBottom: "20px",
            maxWidth: "320px",
          }}
        >
          <Input
            placeholder="Rechercher un module..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            icon={<Search size={18} />}
          />
        </div>
        <Table
          columns={columns}
          data={filteredModules}
          loading={loading}
          emptyMessage="Aucun module trouvé"
        />
      </Card>

      {/* Add Module Modal */}
      {showAddModal && (
        <AddModuleForm
          user={user}
          semesterFilter={semesterFilter}
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            setShowAddModal(false);
            loadModules();
          }}
        />
      )}
    </div>
  );
}

// Add Module Form Component
function AddModuleForm({ user, semesterFilter, onClose, onSuccess }) {
  const [name, setName] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [semester, setSemester] = useState(semesterFilter || "S1");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/modules", {
        name,
        semester,
        teacher_id: teacherId,
      });
      onSuccess();
    } catch (err) {
      console.error("Error creating module:", err);
      alert("Erreur lors de la création du module");
    } finally {
      setLoading(false);
    }
  };

  const overlayStyles = {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
    animation: "fadeIn 0.2s ease-out",
  };

  const modalStyles = {
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    padding: "32px",
    width: "100%",
    maxWidth: "480px",
    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
    animation: "fadeIn 0.3s ease-out",
  };

  const headerStyles = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "24px",
  };

  const titleStyles = {
    fontSize: "20px",
    fontWeight: "700",
    margin: 0,
    color: "#1e293b",
  };

  const closeButtonStyles = {
    background: "none",
    border: "none",
    cursor: "pointer",
    color: "#94a3b8",
    padding: "4px",
  };

  const formStyles = {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  };

  const footerStyles = {
    display: "flex",
    justifyContent: "flex-end",
    gap: "12px",
    marginTop: "24px",
  };

  return (
    <div style={overlayStyles} onClick={onClose}>
      <div style={modalStyles} onClick={(e) => e.stopPropagation()}>
        <div style={headerStyles}>
          <h2 style={titleStyles}>Ajouter un Module</h2>
          <button style={closeButtonStyles} onClick={onClose}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} style={formStyles}>
          <Input
            label="Nom du module"
            placeholder="Ex: Mathématiques"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <div>
            <label style={{ fontSize: "14px", fontWeight: "500", color: "#374151", display: "block", marginBottom: "6px" }}>
              Semestre
            </label>
            <select
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              style={{ width: "100%", padding: "12px 14px", borderRadius: "10px", border: "1.5px solid #e5e7eb" }}
            >
              <option value="S1">Semestre 1</option>
              <option value="S2">Semestre 2</option>
            </select>
          </div>
          {user?.role === "admin" && (
            <Input
              label="ID du professeur"
              type="number"
              placeholder="Ex: 1"
              value={teacherId}
              onChange={(e) => setTeacherId(e.target.value)}
            />
          )}

          <div style={footerStyles}>
            <Button variant="secondary" type="button" onClick={onClose}>
              Annuler
            </Button>
            <Button type="submit" isLoading={loading}>
              Créer le module
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Modules;
