import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  Calculator,
  LogOut,
  User,
  Menu,
  X,
  Users,
  Shield,
  FileText,
  GraduationCap,
  Bell,
  Edit3,
  BarChart3,
  ClipboardCheck,
  Settings,
  ScrollText,
} from "lucide-react";
import { useState, useEffect } from "react";
import Badge from "./Badge";
import api from "../services/api";

function Layout({ children, user, onLogout, title }) {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [editingProfile, setEditingProfile] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notifFilter, setNotifFilter] = useState("all");
  const [unreadCount, setUnreadCount] = useState(0);
  const [hasNewNotification, setHasNewNotification] = useState(false);
  const [lastNotificationSignature, setLastNotificationSignature] = useState("");
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    password: "",
    password_confirmation: "",
    phone: user?.phone || "",
    department: user?.department || "",
    address: user?.address || "",
    specialization: user?.specialization || "",
    office_hours: user?.office_hours || "",
    bio: user?.bio || "",
  });
  const [profilePicture, setProfilePicture] = useState(null);
  const [platformName, setPlatformName] = useState("Gestion des notes");

  useEffect(() => {
    api
      .get("/platform-info")
      .then((res) => {
        if (res.data?.platform_name) setPlatformName(res.data.platform_name);
      })
      .catch(() => {});
  }, []);

  const loadNotifications = async () => {
    try {
      const res = await api.get("/notifications");
      const payload = res.data || {};
      const list = Array.isArray(payload.items) ? payload.items : (Array.isArray(res.data) ? res.data : []);
      const signature = list.map((n) => `${n.id}:${n.text}`).join("|");
      if (lastNotificationSignature && signature && signature !== lastNotificationSignature && !notificationsOpen) {
        setHasNewNotification(true);
      }
      setLastNotificationSignature(signature);
      setNotifications(list);
      setUnreadCount(typeof payload.unread_count === "number" ? payload.unread_count : list.filter((n) => !n.is_read).length);
    } catch (err) {
      console.error("Error loading notifications:", err);
      setNotifications([]);
      setUnreadCount(0);
    }
  };

  const toggleNotifications = async () => {
    const next = !notificationsOpen;
    setNotificationsOpen(next);
    if (next) {
      await loadNotifications();
      setHasNewNotification(false);
    }
  };

  const markOneRead = async (key) => {
    try {
      await api.post("/notifications/read", { keys: [key] });
      setNotifications((prev) => prev.map((n) => (n.key === key ? { ...n, is_read: true } : n)));
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch {}
  };

  const markAllRead = async () => {
    try {
      await api.post("/notifications/read-all");
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch {}
  };

  useEffect(() => {
    loadNotifications();
    const id = setInterval(loadNotifications, 25000);
    return () => clearInterval(id);
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    setLoadingProfile(true);
    try {
      const data = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") data.append(key, value);
      });
      if (profilePicture) data.append("profile_picture", profilePicture);

      const res = await api.post("/profile", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      localStorage.setItem("user", JSON.stringify(res.data));
      setEditingProfile(false);
      window.location.reload();
    } catch (err) {
      alert(err?.response?.data?.message || "Erreur mise a jour profil");
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleLogout = () => {
    onLogout();
    navigate("/login");
  };

  const getNavItems = () => {
    const items = [
      { to: "/", icon: LayoutDashboard, label: "Tableau de bord" },
    ];

    if (user?.role === "student") {
      items.push(
        { to: "/average", icon: Calculator, label: "Moyennes" },
        { to: "/claims", icon: FileText, label: "Reclamations" },
        { to: "/transcript", icon: FileText, label: "Releve de notes" }
      );
    }

    if (user?.role === "director" || user?.role === "professor" || user?.role === "teacher") {
      items.push(
        { to: "/modules", icon: BookOpen, label: "Modules" },
        { to: "/notes", icon: ClipboardList, label: "Notes" },
        { to: "/average", icon: Calculator, label: "Moyennes" },
        { to: "/claims", icon: FileText, label: "Reclamations" }
      );
    }

    if (user?.role === "admin") {
      items.push(
        { to: "/claims", icon: FileText, label: "Reclamations" },
        { to: "/admin", icon: Shield, label: "Utilisateurs (liste)", section: "Admin" },
        { to: "/students", icon: Users, label: "Etudiants", section: "Admin" },
        { to: "/professors", icon: Users, label: "Professeurs", section: "Admin" },
        { to: "/admins", icon: Shield, label: "Admins", section: "Admin" },
        { to: "/directors", icon: Users, label: "Directeurs etudes", section: "Admin" },
        { to: "/admin/settings", icon: Settings, label: "Configuration systeme", section: "Admin" },
        { to: "/admin/logs", icon: ScrollText, label: "Journal d activite", section: "Admin" }
      );
    }

    if (user?.role === "director") {
      items.push(
        { to: "/study-director", icon: BarChart3, label: "Pilotage", section: "Direction" },
        { to: "/study-director/validate", icon: ClipboardCheck, label: "Validation semestre", section: "Direction" },
        { to: "/study-director/dossiers", icon: Users, label: "Dossiers etudiants", section: "Direction" },
        { to: "/study-director/classes", icon: Users, label: "Affectation classes", section: "Direction" },
        { to: "/study-director/exceptions", icon: FileText, label: "Exceptions", section: "Direction" },
        { to: "/study-director/reports", icon: BarChart3, label: "Rapports", section: "Direction" },
        { to: "/study-director/announcements", icon: FileText, label: "Annonces", section: "Direction" }
      );
    }

    return items;
  };

  const getNavSections = () => {
    const items = getNavItems();
    const sections = {
      main: [],
      admin: [],
      direction: [],
    };

    items.forEach((item) => {
      if (item.section === "Admin") {
        sections.admin.push(item);
      } else if (item.section === "Direction") {
        sections.direction.push(item);
      } else {
        sections.main.push(item);
      }
    });
    
    return sections;
  };

  const getRoleBadgeVariant = (role) => {
    switch (role) {
      case "admin":
        return "danger";
      case "teacher":
      case "professor":
        return "primary";
      case "student":
        return "success";
      case "director":
        return "primary";
      default:
        return "default";
    }
  };

  const isEmpty = (v) => v === undefined || v === null || String(v).trim() === "";
  const requiredCommon = ["phone", "department", "address"];
  const roleRequired =
    user?.role === "student"
      ? ["student_id", "level", "field_of_study", "group_class"]
      : (user?.role === "professor" || user?.role === "teacher")
      ? ["employee_id", "specialization", "grade"]
      : [];
  const hasIncompleteProfile = [...requiredCommon, ...roleRequired].some((k) => isEmpty(user?.[k]));

  const containerStyles = {
    display: "flex",
    minHeight: "100vh",
    backgroundColor: "#f5f7fb",
  };

  const sidebarStyles = {
    width: sidebarOpen ? "260px" : "0",
    backgroundColor: "#ffffff",
    borderRight: "1px solid #e5e7eb",
    display: "flex",
    flexDirection: "column",
    position: "fixed",
    height: "100vh",
    overflow: "hidden",
    transition: "width 0.3s ease",
    zIndex: 100,
  };

  const logoStyles = {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "20px",
    borderBottom: "1px solid #e5e7eb",
  };

  const logoIconStyles = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "40px",
    height: "40px",
    background: "linear-gradient(135deg, #4f46e5 0%, #14b8a6 100%)",
    borderRadius: "10px",
    color: "white",
  };

  const logoTextStyles = {
    fontSize: "18px",
    fontWeight: "700",
    background: "linear-gradient(135deg, #4f46e5 0%, #14b8a6 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  };

  const sections = getNavSections();

  const navStyles = {
    display: "flex",
    flexDirection: "column",
    padding: "16px 12px",
    flex: 1,
    gap: "4px",
    overflowY: "auto",
  };

  const sectionTitleStyles = {
    fontSize: "11px",
    fontWeight: "600",
    color: "#94a3b8",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    padding: "12px 16px 8px",
  };

  const navItemBaseStyles = {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px 16px",
    borderRadius: "10px",
    color: "#64748b",
    textDecoration: "none",
    fontSize: "14px",
    fontWeight: "500",
    transition: "all 0.2s ease",
  };

  const userSectionStyles = {
    borderTop: "1px solid #e5e7eb",
    padding: "16px",
  };


  const userInfoStyles = {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "12px",
  };

  const userAvatarStyles = {
    width: "36px",
    height: "36px",
    borderRadius: "10px",
    backgroundColor: "#f1f5f9",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#64748b",
  };

  const userDetailsStyles = {
    display: "flex",
    flexDirection: "column",
    gap: "2px",
    flex: 1,
    minWidth: 0,
  };

  const userNameStyles = {
    fontSize: "14px",
    fontWeight: "500",
    color: "#1e293b",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  };

  const logoutButtonStyles = {
    width: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    padding: "10px",
    backgroundColor: "transparent",
    border: "1px solid #e5e7eb",
    borderRadius: "10px",
    color: "#64748b",
    fontSize: "14px",
    fontWeight: "500",
    cursor: "pointer",
    transition: "all 0.2s ease",
  };

  const mainStyles = {
    flex: 1,
    marginLeft: sidebarOpen ? "260px" : "0",
    transition: "margin-left 0.3s ease",
    display: "flex",
    flexDirection: "column",
    minHeight: "100vh",
  };

  const headerStyles = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "16px 32px",
    backgroundColor: "#ffffff",
    borderBottom: "1px solid #e5e7eb",
    position: "sticky",
    top: 0,
    zIndex: 50,
  };

  const toggleButtonStyles = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "40px",
    height: "40px",
    backgroundColor: "transparent",
    border: "1px solid #e5e7eb",
    borderRadius: "10px",
    color: "#64748b",
    cursor: "pointer",
    transition: "all 0.2s ease",
  };

  const contentStyles = {
    padding: "32px",
    flex: 1,
  };

  const getPageTitle = () => {
    if (title) return title;
    
    // Fallback to old behavior
    const path = window.location.pathname;
    switch (path) {
      case "/modules": return "Gestion des Modules";
      case "/notes": return "Gestion des Notes";
      case "/average": return "Calcul des Moyennes";
      case "/admin": return "Administration";
      case "/students": return "Gestion des Etudiants";
      case "/professors": return "Gestion des Professeurs";
      case "/admins": return "Gestion des Admins";
      case "/claims": return "Gestion des Reclamations";
      case "/profile": return "Mon Profil";
      case "/transcript": return "Relevé de Notes";
      case "/study-director": return "Pilotage";
      case "/study-director/validate": return "Validation resultats";
      case "/study-director/dossiers": return "Dossiers etudiants";
      case "/study-director/exceptions": return "Exceptions";
      case "/study-director/reports": return "Rapports";
      case "/study-director/announcements": return "Annonces";
      case "/directors": return "Directeurs etudes";
      case "/admin/settings": return "Configuration systeme";
      case "/admin/logs": return "Journal d activite";
      case "/study-director/classes": return "Affectation classes";
      default: return "Tableau de Bord";
    }
  };

  return (
    <div style={containerStyles}>
      {/* Sidebar */}
      <aside style={sidebarStyles}>
        <div style={logoStyles}>
          <div style={logoIconStyles}>
            <GraduationCap size={22} />
          </div>
          {sidebarOpen && <span style={logoTextStyles}>{platformName}</span>}
        </div>

        <nav style={navStyles}>
          {/* Main Section */}
          {sidebarOpen && sections.main.length > 0 && (
            <div style={sectionTitleStyles}>Principal</div>
          )}
          {sections.main.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              style={({ isActive }) => ({
                ...navItemBaseStyles,
                backgroundColor: isActive
                  ? "rgba(79, 70, 229, 0.1)"
                  : "transparent",
                color: isActive ? "#4f46e5" : "#64748b",
              })}
            >
              <item.icon size={20} />
              {sidebarOpen && <span>{item.label}</span>}
            </NavLink>
          ))}
          
          {/* Admin Section */}
          {sections.admin.length > 0 && (
            <>
              {sidebarOpen && <div style={sectionTitleStyles}>Administration</div>}
              {sections.admin.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  style={({ isActive }) => ({
                    ...navItemBaseStyles,
                    backgroundColor: isActive
                      ? "rgba(239, 68, 68, 0.1)"
                      : "transparent",
                    color: isActive ? "#ef4444" : "#64748b",
                  })}
                >
                  <item.icon size={20} />
                  {sidebarOpen && <span>{item.label}</span>}
                </NavLink>
              ))}
            </>
          )}

          {sections.direction.length > 0 && (
            <>
              {sidebarOpen && <div style={sectionTitleStyles}>Direction des etudes</div>}
              {sections.direction.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  style={({ isActive }) => ({
                    ...navItemBaseStyles,
                    backgroundColor: isActive ? "rgba(79, 70, 229, 0.12)" : "transparent",
                    color: isActive ? "#4f46e5" : "#64748b",
                  })}
                >
                  <item.icon size={20} />
                  {sidebarOpen && <span>{item.label}</span>}
                </NavLink>
              ))}
            </>
          )}
        </nav>

        <div style={userSectionStyles}>
          {sidebarOpen && (
            <div style={userInfoStyles}>
              <div style={userAvatarStyles}>
                {user?.profile_picture ? (
                  <img src={user.profile_picture} alt="avatar" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "10px" }} />
                ) : (
                  <User size={18} />
                )}
              </div>
              <div style={userDetailsStyles}>
                <span style={userNameStyles}>
                  {user?.name || user?.email || "Utilisateur"}
                </span>
                <Badge variant={getRoleBadgeVariant(user?.role)} size="sm">
                  {user?.role || "guest"}
                </Badge>
              </div>
              <button
                onClick={() => setEditingProfile((v) => !v)}
                style={{ border: "none", background: "transparent", cursor: "pointer", color: "#64748b" }}
                title="Modifier profil"
              >
                <Edit3 size={16} />
              </button>
            </div>
          )}
          {sidebarOpen && editingProfile && (
            <form onSubmit={saveProfile} style={{ display: "grid", gap: "8px", marginBottom: "12px" }}>
              <input placeholder="Nom" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} style={{ padding: "9px", borderRadius: "8px", border: "1px solid #e5e7eb" }} />
              <input placeholder="Email" type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} style={{ padding: "9px", borderRadius: "8px", border: "1px solid #e5e7eb" }} />
              <input placeholder="Telephone" value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} style={{ padding: "9px", borderRadius: "8px", border: "1px solid #e5e7eb" }} />
              <input placeholder="Nouveau mot de passe" type="password" value={form.password} onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))} style={{ padding: "9px", borderRadius: "8px", border: "1px solid #e5e7eb" }} />
              <input placeholder="Confirmer mot de passe" type="password" value={form.password_confirmation} onChange={(e) => setForm((p) => ({ ...p, password_confirmation: e.target.value }))} style={{ padding: "9px", borderRadius: "8px", border: "1px solid #e5e7eb" }} />
              <input type="file" accept="image/*" onChange={(e) => setProfilePicture(e.target.files?.[0] || null)} />
              <button type="submit" disabled={loadingProfile} style={{ padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1", background: "#eef2ff", cursor: "pointer" }}>
                {loadingProfile ? "Sauvegarde..." : "Mettre a jour profil"}
              </button>
            </form>
          )}
          <button
            onClick={handleLogout}
            style={logoutButtonStyles}
            onMouseOver={(e) => {
              e.target.style.backgroundColor = "rgba(239, 68, 68, 0.1)";
              e.target.style.borderColor = "#ef4444";
              e.target.style.color = "#ef4444";
            }}
            onMouseOut={(e) => {
              e.target.style.backgroundColor = "transparent";
              e.target.style.borderColor = "#e5e7eb";
              e.target.style.color = "#64748b";
            }}
          >
            <LogOut size={18} />
            {sidebarOpen && "Déconnexion"}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main style={mainStyles}>
        <style>{`
          @keyframes notifPulse {
            0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.5); }
            70% { transform: scale(1.06); box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); }
            100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
          }
        `}</style>
        <header style={headerStyles}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              style={toggleButtonStyles}
              onMouseOver={(e) => {
                e.target.style.backgroundColor = "#f8fafc";
                e.target.style.borderColor = "#cbd5e1";
              }}
              onMouseOut={(e) => {
                e.target.style.backgroundColor = "transparent";
                e.target.style.borderColor = "#e2e8f0";
              }}
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <h1 style={{ 
              fontSize: "20px", 
              fontWeight: "600", 
              color: "#1e293b",
              margin: 0 
            }}>
              {getPageTitle()}
            </h1>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <button
              onClick={() => navigate("/profile")}
              style={{
                ...toggleButtonStyles,
                width: "40px",
                height: "40px",
                position: "relative",
                animation: hasIncompleteProfile ? "notifPulse 2s infinite" : "none",
              }}
              title={hasIncompleteProfile ? "Mon Profil (incomplet)" : "Mon Profil"}
            >
              <User size={18} />
              {hasIncompleteProfile && (
                <span
                  style={{
                    position: "absolute",
                    right: "6px",
                    top: "6px",
                    width: "8px",
                    height: "8px",
                    borderRadius: "999px",
                    backgroundColor: "#f59e0b",
                  }}
                />
              )}
            </button>
            <div style={{ position: "relative" }}>
              <button
                onClick={toggleNotifications}
                style={{
                  ...toggleButtonStyles,
                  width: "40px",
                  height: "40px",
                  position: "relative",
                  animation: hasNewNotification ? "notifPulse 1.6s infinite" : "none",
                }}
                title="Notifications"
              >
                <Bell size={18} />
                {(hasNewNotification || unreadCount > 0) && (
                  <span
                    style={{
                      position: "absolute",
                      right: "6px",
                      top: "6px",
                      width: "8px",
                      height: "8px",
                      borderRadius: "999px",
                      backgroundColor: unreadCount > 0 ? "#ef4444" : "#f59e0b",
                    }}
                  />
                )}
              </button>
              {notificationsOpen && (
                <div style={{ position: "absolute", right: 0, top: "48px", width: "340px", maxHeight: "360px", overflowY: "auto", background: "#fff", border: "1px solid #e5e7eb", borderRadius: "10px", boxShadow: "0 10px 25px rgba(0,0,0,0.08)", padding: "10px", zIndex: 200 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                    <div style={{ fontWeight: 600 }}>Notifications ({unreadCount} non lue(s))</div>
                    <button type="button" onClick={markAllRead} style={{ border: "none", background: "transparent", color: "#4f46e5", cursor: "pointer", fontSize: "12px" }}>
                      Tout marquer lu
                    </button>
                  </div>
                  <div style={{ display: "flex", gap: "8px", marginBottom: "8px" }}>
                    <button type="button" onClick={() => setNotifFilter("all")} style={{ border: "1px solid #e5e7eb", borderRadius: "8px", padding: "4px 8px", background: notifFilter === "all" ? "#eef2ff" : "#fff", cursor: "pointer", fontSize: "12px" }}>Toutes</button>
                    <button type="button" onClick={() => setNotifFilter("unread")} style={{ border: "1px solid #e5e7eb", borderRadius: "8px", padding: "4px 8px", background: notifFilter === "unread" ? "#eef2ff" : "#fff", cursor: "pointer", fontSize: "12px" }}>Non lues</button>
                  </div>
                  {(notifFilter === "unread" ? notifications.filter((n) => !n.is_read) : notifications).length === 0 ? (
                    <div style={{ color: "#94a3b8", fontSize: "13px" }}>Aucune notification</div>
                  ) : (notifFilter === "unread" ? notifications.filter((n) => !n.is_read) : notifications).map((n) => (
                    <div key={n.key || n.id} style={{ padding: "8px", borderBottom: "1px solid #f1f5f9", backgroundColor: n.is_read ? "#fff" : "#f8fafc" }}>
                      <div style={{ fontSize: "13px", color: "#1e293b", fontWeight: n.is_read ? 400 : 600 }}>{n.text}</div>
                      {n.time ? (
                        <div style={{ fontSize: "11px", color: "#94a3b8" }}>{n.time}</div>
                      ) : null}
                      {!n.is_read && (
                        <button type="button" onClick={() => markOneRead(n.key)} style={{ marginTop: "4px", border: "none", background: "transparent", color: "#4f46e5", cursor: "pointer", fontSize: "11px", padding: 0 }}>
                          Marquer comme lu
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <Badge variant={getRoleBadgeVariant(user?.role)}>
              {user?.role === "admin" && "Administrateur"}
              {user?.role === "director" && "Directeur des etudes"}
              {(user?.role === "teacher" || user?.role === "professor") && "Professeur"}
              {user?.role === "student" && "Étudiant"}
            </Badge>
          </div>
        </header>
        <div style={contentStyles}>
          {children}
        </div>
      </main>
    </div>
  );
}

export default Layout;
