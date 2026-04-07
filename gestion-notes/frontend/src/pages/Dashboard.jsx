import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { BookOpen, ClipboardList, TrendingUp, Users, FileText, Plus, BarChart3 } from "lucide-react";
import Layout from "../components/Layout";
import Card from "../components/Card";
import Modules from "./Modules";
import Average from "./Average";
import api from "../services/api";

function Dashboard({ user, onLogout, content }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const getPageTitle = () => {
    switch (location.pathname) {
      case "/modules":
        return "Modules";
      case "/notes":
        return "Notes";
      case "/average":
        return "Calcul des Moyennes";
      case "/admin":
        return "Administration";
      case "/students":
        return "Etudiants";
      case "/professors":
        return "Professeurs";
      case "/admins":
        return "Administrateurs";
      case "/transcript":
        return "Releve de notes";
      case "/claims":
        return "Reclamations";
      case "/profile":
        return "Mon Profil";
      case "/study-director":
        return "Pilotage académique";
      case "/study-director/validate":
        return "Validation des résultats finaux";
      case "/study-director/dossiers":
        return "Dossiers étudiants";
      case "/study-director/exceptions":
        return "Exceptions académiques";
      case "/study-director/reports":
        return "Rapports analytiques";
      case "/study-director/announcements":
        return "Annonces";
      case "/directors":
        return "Directeurs des études";
      case "/admin/settings":
        return "Configuration systeme";
      case "/admin/logs":
        return "Journal d'activite";
      case "/study-director/classes":
        return "Affectation aux classes";
      default:
        return "Tableau de Bord";
    }
  };

  const renderContent = () => {
    // If content is passed directly (from App.jsx routes)
    if (content) {
      return content;
    }

    const path = location.pathname;

    if (path === "/" || path === "/dashboard") {
      return <HomePage user={user} onRefresh={handleRefresh} />;
    }

    if (path === "/modules") {
      return (
        <Modules
          key={refreshKey}
          user={user}
          onRefresh={handleRefresh}
        />
      );
    }

    if (path === "/average") {
      return <Average user={user} />;
    }

    return <HomePage user={user} onRefresh={handleRefresh} />;
  };

  return (
    <Layout user={user} onLogout={onLogout} title={getPageTitle()}>
      {renderContent()}
    </Layout>
  );
}

// Home Page Component
function HomePage({ user, onRefresh }) {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const res = await api.get("/dashboard/stats");
        setDashboardData(res.data);
      } catch (error) {
        console.error("Error loading dashboard stats:", error);
      }
    };
    loadStats();
  }, []);

  const stats = [
    {
      label: "Total Modules",
      value: dashboardData?.stats?.total_modules ?? 0,
      icon: BookOpen,
      color: "#4f46e5",
      bgColor: "#eef2ff",
    },
    {
      label: "Étudiants",
      value: dashboardData?.stats?.total_students ?? 0,
      icon: Users,
      color: "#14b8a6",
      bgColor: "#ecfdf5",
    },
    {
      label: "Notes enregistrées",
      value: dashboardData?.stats?.total_notes ?? 0,
      icon: ClipboardList,
      color: "#f97316",
      bgColor: "#fffbeb",
    },
    {
      label: "Moyenne générale",
      value: dashboardData?.stats?.average ?? 0,
      icon: TrendingUp,
      color: "#0284c7",
      bgColor: "#f0f9ff",
    },
  ];

  const quickActions = [
    {
      icon: BarChart3,
      title: "Pilotage academique",
      description: "Tableaux de bord, validation, dossiers",
      show: user?.role === "director",
      onClick: () => navigate("/study-director"),
      color: "#6366f1",
    },
    {
      icon: Plus,
      title: "Ajouter un module",
      description: "Structure pedagogique (directeur)",
      show: user?.role === "director",
      onClick: () => navigate("/modules"),
      color: "#4f46e5",
    },
    {
      icon: ClipboardList,
      title: "Ajouter une note",
      description: "Enregistrer une nouvelle note",
      show: user?.role === "professor" || user?.role === "teacher",
      onClick: () => navigate("/notes"),
      color: "#14b8a6",
    },
    {
      icon: BarChart3,
      title: "Voir les moyennes",
      description: "Consulter les statistiques",
      show: user?.role !== "admin" && user?.role !== "student",
      onClick: () => navigate("/average"),
      color: "#f97316",
    },
    {
      icon: Users,
      title: "Gérer les utilisateurs",
      description: "Administrer les comptes",
      show: user?.role === "admin",
      onClick: () => navigate("/admin"),
      color: "#ec4899",
    },
    {
      icon: Users,
      title: "Gerer les etudiants",
      description: "CRUD complet des etudiants",
      show: user?.role === "admin",
      onClick: () => navigate("/students"),
      color: "#14b8a6",
    },
    {
      icon: FileText,
      title: "Mon relevé de notes",
      description: "Consulter mon transcript",
      show: user?.role === "student",
      onClick: () => navigate("/transcript"),
      color: "#0284c7",
    },
    {
      icon: FileText,
      title: "Mes reclamations",
      description: "Suivre les demandes de revision",
      show: true,
      onClick: () => navigate("/claims"),
      color: "#4f46e5",
    },
    {
      icon: BarChart3,
      title: "Configuration systeme",
      description: "Annee, semestres, visibilite des resultats",
      show: user?.role === "admin",
      onClick: () => navigate("/admin/settings"),
      color: "#6366f1",
    },
  ];

  const recentActivity = (dashboardData?.activities || []).map((a) => ({
    ...a,
    color: a.color || "#4f46e5",
  }));

  return (
    <div style={{ animation: "fadeIn 0.4s ease-out" }}>
      <style>
        {`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}
      </style>

      {/* Welcome Section */}
      <div style={{ marginBottom: "32px" }}>
        <h2
          style={{
            fontSize: "28px",
            fontWeight: "700",
            color: "#1e293b",
            marginBottom: "8px",
          }}
        >
          Bienvenue, {user?.name || "Utilisateur"} 👋
        </h2>
        <p style={{ color: "#64748b", fontSize: "15px" }}>
          Voici un aperçu de votre activité récente
        </p>
      </div>

      {/* Stats Cards */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
        gap: "20px",
        marginBottom: "32px",
      }}>
        {stats.map((stat, index) => (
          <Card key={index} style={{ animation: `fadeIn 0.4s ease-out ${index * 0.1}s both` }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
              <div>
                <div style={{
                  fontSize: "32px",
                  fontWeight: "700",
                  color: "#1e293b",
                  marginBottom: "4px",
                }}>
                  {stat.value}
                </div>
                <div style={{ fontSize: "14px", color: "#64748b" }}>{stat.label}</div>
              </div>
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
            </div>
          </Card>
        ))}
      </div>

      {/* Quick Actions & Recent Activity */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
        gap: "24px",
      }}>
        {/* Quick Actions */}
        <Card title="Actions rapides">
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {quickActions
              .filter((action) => action.show)
              .map((action, index) => (
                <button
                  key={index}
                  onClick={action.onClick}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "14px",
                    padding: "14px 16px",
                    backgroundColor: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    borderRadius: "12px",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    textAlign: "left",
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.borderColor = action.color;
                    e.currentTarget.style.backgroundColor = `${action.color}08`;
                    e.currentTarget.style.transform = "translateX(4px)";
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.borderColor = "#e2e8f0";
                    e.currentTarget.style.backgroundColor = "#f8fafc";
                    e.currentTarget.style.transform = "translateX(0)";
                  }}
                >
                  <div style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "10px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: `${action.color}15`,
                    color: action.color,
                  }}>
                    <action.icon size={20} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{
                      fontSize: "14px",
                      fontWeight: "600",
                      color: "#1e293b",
                      marginBottom: "2px",
                    }}>
                      {action.title}
                    </div>
                    <div style={{ fontSize: "13px", color: "#64748b" }}>
                      {action.description}
                    </div>
                  </div>
                </button>
              ))}
          </div>
        </Card>

        {/* Recent Activity */}
        <Card title="Activité récente">
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {recentActivity.length === 0 ? (
              <div style={{ color: "#94a3b8", fontSize: "14px" }}>Aucune activité récente.</div>
            ) : recentActivity.map((activity, index) => (
              <div
                key={index}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: "12px",
                  backgroundColor: "#f8fafc",
                  borderRadius: "10px",
                }}
              >
                <div style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  backgroundColor: activity.color,
                  flexShrink: 0,
                }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: "14px", color: "#1e293b" }}>
                    {activity.text}
                  </div>
                  <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                    {activity.time}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

export default Dashboard;
