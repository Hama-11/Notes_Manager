import { useEffect, useState } from "react";
import api from "../services/api";
import Card from "../components/Card";

function AdminActivityLogs() {
  const [page, setPage] = useState({ data: [], current_page: 1, last_page: 1 });
  const [loading, setLoading] = useState(true);

  const load = async (p = 1) => {
    setLoading(true);
    try {
      const res = await api.get("/admin/activity-logs", { params: { page: p, per_page: 30 } });
      setPage(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(1);
  }, []);

  return (
    <div>
      <p style={{ color: "#64748b", marginTop: 0 }}>Connexions reussies ou echouees et autres evenements techniques.</p>
      <Card>
        {loading ? (
          <p style={{ color: "#94a3b8" }}>Chargement...</p>
        ) : (
          <>
            <table style={{ width: "100%", fontSize: "13px", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ textAlign: "left", borderBottom: "1px solid #e5e7eb" }}>
                  <th style={{ padding: "8px" }}>Date</th>
                  <th>Action</th>
                  <th>Utilisateur</th>
                  <th>IP</th>
                </tr>
              </thead>
              <tbody>
                {(page.data || []).map((row) => (
                  <tr key={row.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td style={{ padding: "8px", color: "#64748b" }}>
                      {row.created_at ? new Date(row.created_at).toLocaleString("fr-FR") : "—"}
                    </td>
                    <td>{row.action}</td>
                    <td>{row.user ? `${row.user.name} (${row.user.role})` : "—"}</td>
                    <td>{row.ip || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ marginTop: "16px", display: "flex", gap: "10px", alignItems: "center" }}>
              <button
                type="button"
                disabled={page.current_page <= 1}
                onClick={() => load(page.current_page - 1)}
                style={{ padding: "8px 14px", borderRadius: "8px", border: "1px solid #e5e7eb", cursor: "pointer" }}
              >
                Precedent
              </button>
              <span style={{ fontSize: "14px", color: "#64748b" }}>
                Page {page.current_page} / {page.last_page || 1}
              </span>
              <button
                type="button"
                disabled={page.current_page >= page.last_page}
                onClick={() => load(page.current_page + 1)}
                style={{ padding: "8px 14px", borderRadius: "8px", border: "1px solid #e5e7eb", cursor: "pointer" }}
              >
                Suivant
              </button>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}

export default AdminActivityLogs;
