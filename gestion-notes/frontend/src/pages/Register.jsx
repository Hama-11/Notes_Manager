import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock, User, GraduationCap } from "lucide-react";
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

function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    username: "",
    password: "",
    password_confirmation: "",
    role: "student",
    semester: "S1",
    cin: "",
    department: "",
    phone: "",
    birth_date: "",
    gender: "",
    address: "",
    student_id: "",
    level: "",
    field_of_study: "",
    group_class: "",
    enrollment_date: "",
    employee_id: "",
    office_address: "",
    specialization: "",
    grade: "",
    office_hours: "",
    bio: "",
  });
  const [profilePicture, setProfilePicture] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [platformName, setPlatformName] = useState("");
  const [step, setStep] = useState(1);

  useEffect(() => {
    api
      .get("/platform-info")
      .then((res) => setPlatformName(res.data?.platform_name || "Gestion des notes"))
      .catch(() => setPlatformName("Gestion des notes"));
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    if (formData.password !== formData.password_confirmation) {
      setError("Les mots de passe ne correspondent pas.");
      setIsLoading(false);
      return;
    }

    if ((formData.role === "student" || formData.role === "professor") && !profilePicture) {
      setError("La photo de profil est obligatoire pour étudiant/professeur.");
      setIsLoading(false);
      return;
    }

    try {
      const payload = new FormData();
      Object.entries(formData).forEach(([k, v]) => payload.append(k, v));
      if (profilePicture) payload.append("profile_picture", profilePicture);

      const response = await api.post("/register", payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (response.data?.requires_otp_verification) {
        navigate(`/verify-email-otp?email=${encodeURIComponent(response.data.email || formData.email)}`);
        return;
      }
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      navigate("/");
      window.location.reload();
    } catch (err) {
      setError(getApiError(err, "Échec de l'inscription. Veuillez réessayer."));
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
            {platformName}
          </span>
        </div>

        <h1 style={titleStyles}>Inscription</h1>
        <p style={subtitleStyles}>
          Compte étudiant ou enseignant (validation par l&apos;administration)
        </p>

        {error && <div style={errorStyles}>{error}</div>}

        <div style={{ marginBottom: "14px", fontSize: "13px", color: "#475569", textAlign: "center" }}>
          Etape {step}/3 - {step === 1 ? "Compte" : step === 2 ? "Infos personnelles" : "Infos académiques"}
        </div>

        <form onSubmit={handleSubmit} style={formStyles}>
          {step === 1 && (
            <>
          <Input
            label="Nom complet"
            name="name"
            type="text"
            placeholder="Votre nom complet"
            value={formData.name}
            onChange={handleChange}
            required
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
            label="Username (optionnel)"
            name="username"
            type="text"
            placeholder="votre.username"
            value={formData.username}
            onChange={handleChange}
            icon={<User size={18} />}
          />
          <div>
            <label style={{ fontSize: "14px", fontWeight: "500", color: "#374151", display: "block", marginBottom: "6px" }}>
              Rôle <span style={{ color: "#dc2626" }}>*</span>
            </label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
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
            </select>
          </div>
            </>
          )}

          {step === 2 && (
            <>
          <Input
            label="CIN"
            name="cin"
            type="text"
            placeholder="Carte d'identite nationale"
            value={formData.cin}
            onChange={handleChange}
            required
          />
          <Input
            label="Département"
            name="department"
            type="text"
            placeholder="Informatique, Math, ..."
            value={formData.department}
            onChange={handleChange}
            required
          />
          <Input
            label="Téléphone"
            name="phone"
            type="text"
            placeholder="+216 ..."
            value={formData.phone}
            onChange={handleChange}
            required
          />
          <Input
            label="Date de naissance"
            name="birth_date"
            type="date"
            value={formData.birth_date}
            onChange={handleChange}
            required
          />
          <div>
            <label style={{ fontSize: "14px", fontWeight: "500", color: "#374151", display: "block", marginBottom: "6px" }}>
              Genre <span style={{ color: "#dc2626" }}>*</span>
            </label>
            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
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
              <option value="">Selectionner</option>
              <option value="male">Homme</option>
              <option value="female">Femme</option>
            </select>
          </div>
          <Input
            label="Adresse"
            name="address"
            type="text"
            placeholder="Adresse complete"
            value={formData.address}
            onChange={handleChange}
            required
          />
            </>
          )}

          {step === 3 && (
            <>
          {formData.role === "student" && (
            <>
              <div>
                <label style={{ fontSize: "14px", fontWeight: "500", color: "#374151", display: "block", marginBottom: "6px" }}>
                  Semestre <span style={{ color: "#dc2626" }}>*</span>
                </label>
                <select
                  name="semester"
                  value={formData.semester}
                  onChange={handleChange}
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
                  <option value="S1">Semestre 1</option>
                  <option value="S2">Semestre 2</option>
                </select>
              </div>
              <Input label="Matricule étudiant" name="student_id" type="text" value={formData.student_id} onChange={handleChange} required />
              <Input label="Niveau" name="level" type="text" placeholder="L1, L2, M1..." value={formData.level} onChange={handleChange} required />
              <Input label="Filière" name="field_of_study" type="text" value={formData.field_of_study} onChange={handleChange} required />
              <Input label="Groupe / Classe" name="group_class" type="text" value={formData.group_class} onChange={handleChange} required />
              <Input label="Date d'inscription" name="enrollment_date" type="date" value={formData.enrollment_date} onChange={handleChange} required />
            </>
          )}

          {formData.role === "professor" && (
            <>
              <Input label="Matricule employé" name="employee_id" type="text" value={formData.employee_id} onChange={handleChange} required />
              <Input label="Bureau" name="office_address" type="text" value={formData.office_address} onChange={handleChange} />
              <Input label="Spécialisation" name="specialization" type="text" value={formData.specialization} onChange={handleChange} required />
              <Input label="Grade" name="grade" type="text" value={formData.grade} onChange={handleChange} required />
              <Input label="Heures de permanence" name="office_hours" type="text" value={formData.office_hours} onChange={handleChange} />
              <Input label="Bio / CV court" name="bio" type="text" value={formData.bio} onChange={handleChange} />
            </>
          )}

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

          <Input
            label="Confirmer le mot de passe"
            name="password_confirmation"
            type="password"
            placeholder="Confirmer le mot de passe"
            value={formData.password_confirmation}
            onChange={handleChange}
            required
            icon={<Lock size={18} />}
          />
          <div>
            <label style={{ fontSize: "14px", fontWeight: "500", color: "#374151", display: "block", marginBottom: "6px" }}>
              Photo de profil {(formData.role === "student" || formData.role === "professor") ? "*" : ""}
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setProfilePicture(e.target.files?.[0] || null)}
              style={{
                width: "100%",
                padding: "12px 14px",
                fontSize: "14px",
                borderRadius: "10px",
                border: "1.5px solid #e5e7eb",
                backgroundColor: "#ffffff",
              }}
              required={formData.role === "student" || formData.role === "professor"}
            />
          </div>
            </>
          )}

          <div style={{ display: "flex", gap: "10px" }}>
            {step > 1 && (
              <Button type="button" variant="secondary" fullWidth onClick={() => setStep((s) => Math.max(1, s - 1))}>
                Précédent
              </Button>
            )}
            {step < 3 ? (
              <Button type="button" fullWidth onClick={() => setStep((s) => Math.min(3, s + 1))}>
                Suivant
              </Button>
            ) : (
              <Button type="submit" fullWidth isLoading={isLoading}>
                S'inscrire
              </Button>
            )}
          </div>
        </form>

        <div style={footerStyles}>
          Déjà un compte ?{" "}
          <Link to="/login" style={linkStyles}>
            Se connecter
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Register;
