import { useEffect, useState, useCallback, Component } from "react";
import { Users, Shield, Trash2, UserPlus, Search } from "lucide-react";
import api from "../services/api";
import Card from "../components/Card";
import Table from "../components/Table";
import Button from "../components/Button";
import Input from "../components/Input";
import Badge from "../components/Badge";

// Error Boundary to catch rendering errors
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Admin Error Boundary caught:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: "32px", textAlign: "center" }}>
          <h2 style={{ color: "#dc2626" }}>Une erreur s'est produite</h2>
          <p style={{ color: "#64748b" }}>{this.state.error?.message}</p>
          <button 
            onClick={() => window.location.reload()}
            style={{
              marginTop: "16px",
              padding: "10px 20px",
              backgroundColor: "#6366f1",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer"
            }}
          >
            Recharger la page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function Admin({ user, onLogout }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [globalQuery, setGlobalQuery] = useState("");
  const [globalResults, setGlobalResults] = useState(null);
  const [globalLoading, setGlobalLoading] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/users");
      setUsers(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("[Admin] Error loading users:", err);
      setError(err.response?.data?.message || "Impossible de charger les utilisateurs.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      setUsers([]);
      setError(null);
      return;
    }
    loadUsers();
  }, [user, loadUsers]);

  if (!user) {
    return (
      <div style={{ padding: "32px", textAlign: "center" }}>
        <h2>Administration</h2>
        <p style={{ color: "#64748b" }}>Session invalide : reconnectez-vous.</p>
      </div>
    );
  }

  const toggleStatus = async (row) => {
    const next = (row.status || "active") === "active" ? "inactive" : "active";
    try {
      await api.put(`/users/${row.id}`, { status: next });
      loadUsers();
    } catch (err) {
      alert(err?.response?.data?.message || "Erreur");
    }
  };

  const resetPassword = async (row) => {
    const pwd = window.prompt("Nouveau mot de passe (min. 8 caracteres) pour " + (row.name || row.email));
    if (!pwd || pwd.length < 8) return;
    try {
      await api.put(`/users/${row.id}`, { password: pwd });
      alert("Mot de passe mis a jour.");
    } catch (err) {
      alert(err?.response?.data?.message || "Erreur");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur ?")) {
      try {
        await api.delete(`/users/${id}`);
        loadUsers();
      } catch (err) {
        console.error("Error deleting user:", err);
        alert("Erreur lors de la suppression");
      }
    }
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case "admin":
        return { variant: "danger", label: "Administrateur" };
      case "teacher":
      case "professor":
        return { variant: "primary", label: "Professeur" };
      case "student":
        return { variant: "success", label: "Étudiant" };
      case "director":
        return { variant: "primary", label: "Directeur des etudes" };
      default:
        return { variant: "default", label: role };
    }
  };

  const columns = [
    {
      header: "Utilisateur",
      key: "name",
      render: (row) => (
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "10px",
              backgroundColor: row.role === "admin" ? "#fef2f2" : (row.role === "teacher" || row.role === "professor") ? "#eef2ff" : "#ecfdf5",
              color: row.role === "admin" ? "#ef4444" : (row.role === "teacher" || row.role === "professor") ? "#6366f1" : "#10b981",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: "600",
              fontSize: "14px",
            }}
          >
            {row.name?.charAt(0).toUpperCase() || "U"}
          </div>
          <div>
            <div style={{ fontWeight: "500", color: "#1e293b" }}>
              {row.name}
            </div>
            <div style={{ fontSize: "12px", color: "#94a3b8" }}>
              ID: {row?.id || 'N/A'}
            </div>
          </div>
        </div>
      ),
    },
    {
      header: "Email",
      key: "email",
      render: (row) => (
        <span style={{ color: "#64748b" }}>
          {row.email}
        </span>
      ),
    },
    {
      header: "Rôle",
      key: "role",
      render: (row) => {
        const badge = getRoleBadge(row.role);
        return <Badge variant={badge.variant}>{badge.label}</Badge>;
      },
    },
    {
      header: "Statut",
      key: "status",
      render: (row) => (
        <Badge variant={(row.status || "active") === "active" ? "success" : "default"}>
          {(row.status || "active") === "active" ? "Actif" : "Inactif"}
        </Badge>
      ),
    },
    {
      header: "Actions",
      key: "actions",
      render: (row) => (
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          {row?.id !== user?.id && (
            <>
              <Button size="sm" variant="secondary" onClick={() => toggleStatus(row)}>
                {(row.status || "active") === "active" ? "Desactiver" : "Activer"}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => resetPassword(row)}>
                MDP
              </Button>
              <Button size="sm" variant="ghost" onClick={() => handleDelete(row?.id)}>
                <Trash2 size={16} style={{ color: "#ef4444" }} />
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  const filteredUsers = (users || []).filter((u) =>
    u?.name?.toLowerCase().includes(search.toLowerCase()) ||
    u?.email?.toLowerCase().includes(search.toLowerCase())
  );

  const runGlobalSearch = async () => {
    if ((globalQuery || "").trim().length < 2) {
      setGlobalResults(null);
      return;
    }
    setGlobalLoading(true);
    try {
      const res = await api.get("/admin/search", { params: { q: globalQuery.trim() } });
      setGlobalResults(res.data || null);
    } catch {
      setGlobalResults(null);
    } finally {
      setGlobalLoading(false);
    }
  };

  const userList = users || [];
  const stats = [
    {
      label: "Total Utilisateurs",
      value: userList.length,
      icon: Users,
      color: "#6366f1",
      bgColor: "#eef2ff",
    },
    {
      label: "Administrateurs",
      value: userList.filter((u) => u?.role === "admin").length,
      icon: Shield,
      color: "#ef4444",
      bgColor: "#fef2f2",
    },
    {
      label: "Professeurs",
      value: userList.filter((u) => u?.role === "teacher" || u?.role === "professor").length,
      icon: Users,
      color: "#8b5cf6",
      bgColor: "#f5f3ff",
    },
    {
      label: "Étudiants",
      value: userList.filter((u) => u?.role === "student").length,
      icon: Users,
      color: "#10b981",
      bgColor: "#ecfdf5",
    },
    {
      label: "Directeurs",
      value: userList.filter((u) => u?.role === "director").length,
      icon: Shield,
      color: "#4f46e5",
      bgColor: "#eef2ff",
    },
  ];

  // Show loading state
  if (loading) {
    return (
      <div style={{ 
        display: "flex", 
        alignItems: "center", 
        justifyContent: "center", 
        minHeight: "400px" 
      }}>
        <div style={{ 
          display: "flex", 
          flexDirection: "column", 
          alignItems: "center", 
          gap: "16px" 
        }}>
          <div style={{ 
            width: "48px", 
            height: "48px", 
            border: "4px solid #e2e8f0", 
            borderTopColor: "#6366f1", 
            borderRadius: "50%", 
            animation: "spin 1s linear infinite" 
          }} />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          <span style={{ color: "#64748b", fontSize: "14px" }}>Chargement des utilisateurs...</span>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div style={{ 
        display: "flex", 
        alignItems: "center", 
        justifyContent: "center", 
        minHeight: "400px" 
      }}>
        <div style={{ 
          textAlign: "center", 
          padding: "32px", 
          backgroundColor: "#fef2f2", 
          borderRadius: "12px", 
          maxWidth: "400px" 
        }}>
          <div style={{ 
            fontSize: "48px", 
            marginBottom: "16px" 
          }}>⚠️</div>
          <h3 style={{ 
            color: "#dc2626", 
            marginBottom: "8px", 
            fontSize: "18px" 
          }}>Erreur</h3>
          <p style={{ 
            color: "#7f1d1d", 
            marginBottom: "16px" 
          }}>{error}</p>
          <button 
            onClick={loadUsers}
            style={{ 
              padding: "10px 20px", 
              backgroundColor: "#dc2626", 
              color: "white", 
              border: "none", 
              borderRadius: "8px", 
              cursor: "pointer", 
              fontWeight: "500"
            }}
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ animation: "fadeIn 0.4s ease-out" }}>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Header */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "24px",
        flexWrap: "wrap",
        gap: "16px",
      }}>
        <div>
          <p style={{ fontSize: "14px", color: "#64748b", margin: 0, maxWidth: "520px" }}>
            Comptes techniques : activation, mot de passe, roles (pas de contenu academique).
          </p>
        </div>
        <Button onClick={() => setShowAddModal(true)}>
          <UserPlus size={18} />
          Ajouter un utilisateur
        </Button>
      </div>

      {/* Stats */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: "16px",
        marginBottom: "24px",
      }}>
        {stats.map((stat, index) => (
          <Card key={index}>
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <div style={{
                width: "48px",
                height: "48px",
                borderRadius: "12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: stat.bgColor,
                color: stat.color,
              }}>
                <stat.icon size={24} />
              </div>
              <div>
                <div style={{ fontSize: "28px", fontWeight: "700", color: "#1e293b" }}>
                  {stat.value}
                </div>
                <div style={{ fontSize: "14px", color: "#64748b" }}>
                  {stat.label}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Search & Table */}
      <Card>
        <div style={{ marginBottom: "20px" }}>
          <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
            <div style={{ minWidth: "320px", flex: 1 }}>
              <Input
                placeholder="Recherche globale (etudiant, module, note, reclamation)"
                value={globalQuery}
                onChange={(e) => setGlobalQuery(e.target.value)}
              />
            </div>
            <Button type="button" variant="secondary" onClick={runGlobalSearch} isLoading={globalLoading}>
              Rechercher
            </Button>
          </div>
          {globalResults && (
            <div style={{ marginTop: "12px", padding: "12px", border: "1px solid #e5e7eb", borderRadius: "10px", background: "#f8fafc", fontSize: "13px", color: "#334155" }}>
              <strong>Resultats:</strong>{" "}
              Utilisateurs ({(globalResults.users || []).length}) - Modules ({(globalResults.modules || []).length}) - Notes ({(globalResults.notes || []).length}) - Reclamations ({(globalResults.claims || []).length})
            </div>
          )}
        </div>
        <div
          style={{
            marginBottom: "20px",
            maxWidth: "320px",
          }}
        >
          <Input
            data-testid="admin-users-search"
            placeholder="Rechercher un utilisateur..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            icon={<Search size={18} />}
          />
        </div>
        <Table
          columns={columns}
          data={filteredUsers}
          loading={loading}
          emptyMessage="Aucun utilisateur trouvé"
        />
      </Card>

      {/* Add User Modal */}
      {showAddModal && (
        <AddUserForm
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            setShowAddModal(false);
            loadUsers();
          }}
        />
      )}
    </div>
  );
}

// Add User Form Component
function AddUserForm({ onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
    semester: "S1",
  });
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setLoading(true);
    try {
      const payload = { ...formData };
      if (payload.role !== "student") {
        delete payload.semester;
      }
      await api.post("/users", payload);
      onSuccess();
    } catch (err) {
      console.error("Error creating user:", err);
      const data = err.response?.data;
      const msg =
        (typeof data?.message === "string" && data.message) ||
        (data?.errors && Object.values(data.errors).flat().join(" ")) ||
        "Erreur lors de la création de l'utilisateur.";
      setFormError(msg);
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
      <div style={modalStyles} onClick={(e) => e.stopPropagation()} data-testid="admin-add-user-modal">
        <div style={headerStyles}>
          <h2 style={titleStyles}>Ajouter un Utilisateur</h2>
          <button style={closeButtonStyles} onClick={onClose}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} style={formStyles}>
          {formError ? (
            <div style={{ padding: "12px", backgroundColor: "#fef2f2", color: "#b91c1c", borderRadius: "10px", fontSize: "14px" }}>
              {formError}
            </div>
          ) : null}
          <Input
            data-testid="admin-add-user-name"
            label="Nom complet"
            placeholder="Ex: Jean Dupont"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <Input
            data-testid="admin-add-user-email"
            label="Email"
            type="email"
            placeholder="Ex: jean@university.tn"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
          />
          <Input
            data-testid="admin-add-user-password"
            label="Mot de passe"
            type="password"
            placeholder="Mot de passe (min. 8 caracteres)"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            required
          />
          <div>
            <label style={{ fontSize: "14px", fontWeight: "500", color: "#374151", display: "block", marginBottom: "6px" }}>
              Rôle <span style={{ color: "#dc2626" }}>*</span>
            </label>
            <select
              data-testid="admin-add-user-role"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              style={{
                width: "100%",
                padding: "12px 14px",
                fontSize: "14px",
                fontFamily: "inherit",
                borderRadius: "10px",
                border: "1.5px solid #e5e7eb",
                backgroundColor: "#ffffff",
                color: "#1f2937",
                outline: "none",
                cursor: "pointer",
              }}
              required
            >
              <option value="student">Étudiant</option>
              <option value="professor">Professeur</option>
              <option value="director">Directeur des etudes</option>
              <option value="admin">Administrateur</option>
            </select>
          </div>

          {formData.role === "student" && (
            <div>
              <label style={{ fontSize: "14px", fontWeight: "500", color: "#374151", display: "block", marginBottom: "6px" }}>
                Semestre
              </label>
              <select
                value={formData.semester}
                onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                style={{
                  width: "100%",
                  padding: "12px 14px",
                  fontSize: "14px",
                  fontFamily: "inherit",
                  borderRadius: "10px",
                  border: "1.5px solid #e5e7eb",
                  backgroundColor: "#ffffff",
                  color: "#1f2937",
                  outline: "none",
                  cursor: "pointer",
                }}
              >
                <option value="S1">Semestre 1</option>
                <option value="S2">Semestre 2</option>
              </select>
            </div>
          )}

          <div style={footerStyles}>
            <Button variant="secondary" type="button" onClick={onClose}>
              Annuler
            </Button>
            <Button type="submit" isLoading={loading}>
              Créer l'utilisateur
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Wrap Admin with ErrorBoundary for error catching
export default function AdminWrapper(props) {
  return (
    <ErrorBoundary>
      <Admin {...props} />
    </ErrorBoundary>
  );
}
