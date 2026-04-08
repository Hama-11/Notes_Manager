import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Lock, Mail, GraduationCap } from "lucide-react";
import Input from "../components/Input";
import Button from "../components/Button";
import api from "../services/api";

function getApiError(err, fallback) {
  const data = err?.response?.data;
  if (typeof data?.message === "string" && data.message.trim() !== "") {
    if (data.message !== "The given data was invalid.") return data.message;
  }
  if (data?.errors && typeof data.errors === "object") {
    const first = Object.values(data.errors).flat()?.[0];
    if (typeof first === "string" && first.trim() !== "") return first;
  }
  return fallback;
}

function ResetPassword() {
  const [params] = useSearchParams();
  const [email, setEmail] = useState(params.get("email") || "");
  const [token, setToken] = useState(params.get("token") || "");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");
    try {
      const res = await api.post("/reset-password", {
        email,
        token,
        password,
        password_confirmation: passwordConfirmation,
      });
      setMessage(res.data?.message || "Mot de passe reinitialise.");
      setPassword("");
      setPasswordConfirmation("");
    } catch (err) {
      setError(getApiError(err, "Reinitialisation impossible."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", padding: "20px" }}>
      <div style={{ backgroundColor: "#fff", borderRadius: "20px", padding: "36px", width: "100%", maxWidth: "500px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", justifyContent: "center", marginBottom: "18px" }}>
          <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <GraduationCap size={24} />
          </div>
          <strong style={{ color: "#1e293b", fontSize: "20px" }}>Nouveau mot de passe</strong>
        </div>

        {message ? <div style={{ backgroundColor: "#ecfdf5", color: "#166534", padding: "10px 12px", borderRadius: "10px", marginBottom: "12px" }}>{message}</div> : null}
        {error ? <div style={{ backgroundColor: "#fef2f2", color: "#b91c1c", padding: "10px 12px", borderRadius: "10px", marginBottom: "12px" }}>{error}</div> : null}

        <form onSubmit={submit} style={{ display: "grid", gap: "14px" }}>
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required icon={<Mail size={18} />} />
          <Input label="Token de reinitialisation" type="text" value={token} onChange={(e) => setToken(e.target.value)} required />
          <Input label="Nouveau mot de passe" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required icon={<Lock size={18} />} />
          <Input label="Confirmer le mot de passe" type="password" value={passwordConfirmation} onChange={(e) => setPasswordConfirmation(e.target.value)} required icon={<Lock size={18} />} />
          <Button type="submit" isLoading={loading} fullWidth>
            Reinitialiser
          </Button>
        </form>

        <div style={{ marginTop: "14px", fontSize: "14px", color: "#64748b", textAlign: "center" }}>
          <Link to="/login" style={{ color: "#4f46e5", textDecoration: "none", fontWeight: 600 }}>
            Retour connexion
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;
