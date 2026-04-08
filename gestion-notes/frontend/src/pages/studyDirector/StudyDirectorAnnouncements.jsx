import { useEffect, useState } from "react";
import api from "../../services/api";
import Card from "../../components/Card";
import Button from "../../components/Button";
import Input from "../../components/Input";

const audiences = [
  { value: "all", label: "Tout le monde" },
  { value: "students", label: "Tous les étudiants" },
  { value: "professors", label: "Tous les professeurs" },
  { value: "department", label: "Département ciblé" },
  { value: "field_of_study", label: "Filière ciblée" },
  { value: "group_class", label: "Promotion / groupe" },
  { value: "combined", label: "Ciblage combiné (niveau + groupe + filière + département)" },
];

function StudyDirectorAnnouncements() {
  const [list, setList] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [templateKey, setTemplateKey] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState("all");
  const [departmentTarget, setDepartmentTarget] = useState("");
  const [fieldTarget, setFieldTarget] = useState("");
  const [groupTarget, setGroupTarget] = useState("");
  const [levelTarget, setLevelTarget] = useState("");
  const [publishAt, setPublishAt] = useState("");
  const [channels, setChannels] = useState({ in_app: true, email: false });
  const [loading, setLoading] = useState(false);

  const load = async () => {
    try {
      const [res, t] = await Promise.all([api.get("/announcements"), api.get("/announcements/templates")]);
      setList(Array.isArray(res.data) ? res.data : []);
      setTemplates(Array.isArray(t.data?.templates) ? t.data.templates : []);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/announcements", {
        title,
        body,
        template_key: templateKey || null,
        audience,
        department_target: audience === "department" ? departmentTarget || null : null,
        field_of_study_target: audience === "field_of_study" ? fieldTarget || null : null,
        group_class_target: audience === "group_class" ? groupTarget || null : null,
        level_target: audience === "combined" ? (levelTarget || null) : null,
        // combined: on envoie aussi les autres targets si remplis
        ...(audience === "combined"
          ? {
              department_target: departmentTarget || null,
              field_of_study_target: fieldTarget || null,
              group_class_target: groupTarget || null,
            }
          : {}),
        channels: Object.entries(channels)
          .filter(([, v]) => Boolean(v))
          .map(([k]) => k),
        publish_at: publishAt ? new Date(publishAt).toISOString() : null,
      });
      setTemplateKey("");
      setTitle("");
      setBody("");
      load();
    } catch (err) {
      alert(err?.response?.data?.message || "Erreur");
    } finally {
      setLoading(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Supprimer cette annonce ?")) return;
    try {
      await api.delete(`/announcements/${id}`);
      load();
    } catch {
      alert("Erreur");
    }
  };

  return (
    <div>
      <p style={{ color: "#64748b" }}>Messages ciblés vers étudiants, enseignants ou groupes.</p>

      <Card style={{ marginBottom: "16px" }} title="Publier une annonce">
        <form onSubmit={submit} style={{ display: "grid", gap: "12px", maxWidth: "560px" }}>
          <div>
            <label style={{ display: "block", marginBottom: "6px", fontWeight: 500 }}>Template (optionnel)</label>
            <select
              value={templateKey}
              onChange={(e) => {
                const key = e.target.value;
                setTemplateKey(key);
                const t = templates.find((x) => x.key === key);
                if (t) {
                  setTitle(t.title || "");
                  setBody(t.body || "");
                }
              }}
              style={{ width: "100%", padding: "12px", borderRadius: "10px", border: "1px solid #e5e7eb" }}
            >
              <option value="">— Aucun —</option>
              {templates.map((t) => (
                <option key={t.key} value={t.key}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <Input label="Titre" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <div>
            <label style={{ display: "block", marginBottom: "6px", fontWeight: 500 }}>Contenu</label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={5}
              required
              style={{ width: "100%", padding: "12px", borderRadius: "10px", border: "1px solid #e5e7eb", fontFamily: "inherit" }}
            />
          </div>
          <div style={{ display: "grid", gap: "8px" }}>
            <div style={{ fontWeight: 600 }}>Canaux</div>
            <label style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <input type="checkbox" checked={channels.in_app} onChange={(e) => setChannels((c) => ({ ...c, in_app: e.target.checked }))} />
              In-app
            </label>
            <label style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <input type="checkbox" checked={channels.email} onChange={(e) => setChannels((c) => ({ ...c, email: e.target.checked }))} />
              Email
            </label>
          </div>
          <Input
            label="Planification (optionnel)"
            type="datetime-local"
            value={publishAt}
            onChange={(e) => setPublishAt(e.target.value)}
          />
          <div>
            <label style={{ display: "block", marginBottom: "6px", fontWeight: 500 }}>Audience</label>
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              style={{ width: "100%", padding: "12px", borderRadius: "10px", border: "1px solid #e5e7eb" }}
            >
              {audiences.map((a) => (
                <option key={a.value} value={a.value}>
                  {a.label}
                </option>
              ))}
            </select>
          </div>
          {(audience === "department" || audience === "combined") && (
            <Input label="Nom du département" value={departmentTarget} onChange={(e) => setDepartmentTarget(e.target.value)} />
          )}
          {(audience === "field_of_study" || audience === "combined") && (
            <Input label="Filière exacte (comme en base)" value={fieldTarget} onChange={(e) => setFieldTarget(e.target.value)} />
          )}
          {(audience === "group_class" || audience === "combined") && (
            <Input label="Groupe / promotion" value={groupTarget} onChange={(e) => setGroupTarget(e.target.value)} />
          )}
          {audience === "combined" && (
            <Input label="Niveau (ex: L1, L2, M1...)" value={levelTarget} onChange={(e) => setLevelTarget(e.target.value)} />
          )}
          <Button type="submit" isLoading={loading}>
            Publier
          </Button>
        </form>
      </Card>

      <Card title="Annonces existantes">
        {list.length === 0 ? (
          <span style={{ color: "#94a3b8" }}>Aucune</span>
        ) : (
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {list.map((a) => (
              <li
                key={a.id}
                style={{
                  borderBottom: "1px solid #f1f5f9",
                  padding: "12px 0",
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "12px",
                  alignItems: "flex-start",
                }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{a.title}</div>
                  <div style={{ fontSize: "12px", color: "#64748b" }}>
                    {a.audience} · {a.is_active ? "active" : "inactive"} · {a.author?.name}
                    {a.publish_at ? ` · publication: ${new Date(a.publish_at).toLocaleString("fr-FR")}` : ""}
                  </div>
                  <div style={{ marginTop: "6px", fontSize: "14px", color: "#475569", whiteSpace: "pre-wrap" }}>{a.body}</div>
                </div>
                <Button size="sm" variant="secondary" type="button" onClick={() => remove(a.id)}>
                  Supprimer
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

export default StudyDirectorAnnouncements;
