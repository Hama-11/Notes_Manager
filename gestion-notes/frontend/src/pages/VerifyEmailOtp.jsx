import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Mail, ShieldCheck, GraduationCap } from "lucide-react";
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

function VerifyEmailOtp() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [email, setEmail] = useState(params.get("email") || "");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const verify = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const res = await api.post("/verify-email-otp", { email, otp });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      navigate("/");
      window.location.reload();
    } catch (err) {
      setError(getApiError(err, "Verification impossible."));
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    setResending(true);
    setError("");
    setMessage("");
    try {
      const res = await api.post("/resend-email-otp", { email });
      setMessage(res.data?.message || "Code OTP renvoye.");
    } catch (err) {
      setError(getApiError(err, "Renvoi impossible."));
    } finally {
      setResending(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", padding: "20px" }}>
      <div style={{ backgroundColor: "#fff", borderRadius: "20px", padding: "36px", width: "100%", maxWidth: "460px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", justifyContent: "center", marginBottom: "18px" }}>
          <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <GraduationCap size={24} />
          </div>
          <strong style={{ color: "#1e293b", fontSize: "20px" }}>Verification email OTP</strong>
        </div>

        {message ? <div style={{ backgroundColor: "#ecfdf5", color: "#166534", padding: "10px 12px", borderRadius: "10px", marginBottom: "12px" }}>{message}</div> : null}
        {error ? <div style={{ backgroundColor: "#fef2f2", color: "#b91c1c", padding: "10px 12px", borderRadius: "10px", marginBottom: "12px" }}>{error}</div> : null}

        <form onSubmit={verify} style={{ display: "grid", gap: "14px" }}>
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required icon={<Mail size={18} />} />
          <Input label="Code OTP (6 chiffres)" type="text" value={otp} onChange={(e) => setOtp(e.target.value)} required icon={<ShieldCheck size={18} />} />
          <Button type="submit" isLoading={loading} fullWidth>
            Verifier
          </Button>
          <Button type="button" variant="secondary" onClick={resend} isLoading={resending} fullWidth>
            Renvoyer le code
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

export default VerifyEmailOtp;
