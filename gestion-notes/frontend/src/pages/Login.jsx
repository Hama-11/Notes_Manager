import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock, GraduationCap, User } from "lucide-react";
import Input from "../components/Input";
import Button from "../components/Button";
import api from "../services/api";

function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    username: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [platformName, setPlatformName] = useState("");
  const [academicYear, setAcademicYear] = useState("");

  useEffect(() => {
    api
      .get("/platform-info")
      .then((res) => {
        setPlatformName(res.data?.platform_name || "");
        setAcademicYear(res.data?.academic_year || "");
      })
      .catch(() => {
        setPlatformName("Gestion des notes");
      });
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const response = await api.post("/login", formData);
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      navigate("/");
      // Force a page reload to update the app state
      window.location.reload();
    } catch (err) {
      if (err?.response?.status === 403 && err?.response?.data?.requires_otp_verification) {
        navigate(`/verify-email-otp?email=${encodeURIComponent(err?.response?.data?.email || formData.email)}`);
        return;
      }
      setError(err.response?.data?.message || "Échec de connexion. Veuillez vérifier vos identifiants.");
    } finally {
      setIsLoading(false);
    }
  };

  const containerStyles = {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    padding: "20px",
  };

  const cardStyles = {
    backgroundColor: "white",
    borderRadius: "24px",
    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
    padding: "48px",
    width: "100%",
    maxWidth: "440px",
    animation: "fadeIn 0.5s ease-out",
  };

  const logoContainerStyles = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "12px",
    marginBottom: "32px",
  };

  const logoIconStyles = {
    width: "48px",
    height: "48px",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
  };

  const titleStyles = {
    fontSize: "28px",
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: "8px",
    textAlign: "center",
  };

  const subtitleStyles = {
    fontSize: "15px",
    color: "#64748b",
    textAlign: "center",
    marginBottom: "32px",
  };

  const formStyles = {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  };

  const errorStyles = {
    backgroundColor: "#fef2f2",
    border: "1px solid #fecaca",
    color: "#dc2626",
    padding: "12px 16px",
    borderRadius: "10px",
    fontSize: "14px",
    textAlign: "center",
  };

  const footerStyles = {
    marginTop: "24px",
    textAlign: "center",
    fontSize: "14px",
    color: "#64748b",
  };

  const linkStyles = {
    color: "#6366f1",
    textDecoration: "none",
    fontWeight: "600",
  };

  return (
    <div style={containerStyles}>
      <style>
        {`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}
      </style>
      <div style={cardStyles}>
        <div style={logoContainerStyles}>
          <div style={logoIconStyles}>
            <GraduationCap size={28} />
          </div>
          <span style={{ fontSize: "24px", fontWeight: "700", color: "#1e293b" }}>
            {platformName || "…"}
          </span>
        </div>

        <h1 style={titleStyles}>Connexion</h1>
        <p style={subtitleStyles}>
          {academicYear
            ? `Année universitaire ${academicYear}`
            : "Accès sécurisé à votre espace"}
        </p>

        {error && <div style={errorStyles}>{error}</div>}

        <form onSubmit={handleSubmit} style={formStyles}>
          <Input
            label="Username (optionnel)"
            name="username"
            type="text"
            placeholder="votre.username"
            value={formData.username}
            onChange={handleChange}
            icon={<User size={18} />}
          />
          <Input
            label="Adresse email"
            name="email"
            type="email"
            placeholder="vous@university.tn"
            value={formData.email}
            onChange={handleChange}
            required
            icon={<Mail size={18} />}
          />

          <Input
            label="Mot de passe"
            name="password"
            type="password"
            placeholder="Mot de passe"
            value={formData.password}
            onChange={handleChange}
            required
            icon={<Lock size={18} />}
          />

          <Button type="submit" fullWidth isLoading={isLoading}>
            Se connecter
          </Button>
        </form>

        <div style={footerStyles}>
          <div style={{ marginBottom: "8px" }}>
            <Link to="/forgot-password" style={linkStyles}>
              Mot de passe oublie ?
            </Link>
          </div>
          Pas encore de compte ?{" "}
          <Link to="/register" style={linkStyles}>
            Créer un compte
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Login;
