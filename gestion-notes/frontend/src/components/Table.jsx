function Table({ columns, data, onRowClick, loading = false, emptyMessage = "Aucune donnée disponible" }) {
  const tableContainerStyles = {
    overflowX: "auto",
    borderRadius: "12px",
    border: "1px solid var(--border)",
  };

  const tableStyles = {
    width: "100%",
    borderCollapse: "collapse",
    backgroundColor: "#ffffff",
  };

  const theadStyles = {
    backgroundColor: "var(--primary-soft)",
  };

  const thStyles = {
    padding: "14px 16px",
    textAlign: "left",
    fontSize: "12px",
    fontWeight: "600",
    color: "var(--muted)",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    borderBottom: "1px solid var(--border)",
  };

  const tdStyles = {
    padding: "14px 16px",
    fontSize: "14px",
    color: "var(--text)",
    borderBottom: "1px solid var(--border)",
  };

  const trStyles = {
    transition: "background-color 0.2s ease",
  };

  return (
    <div style={tableContainerStyles}>
      <table style={tableStyles}>
        <thead style={theadStyles}>
          <tr>
            {columns.map((col, index) => (
              <th key={index} style={thStyles}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td
                colSpan={columns.length}
                style={{
                  ...tdStyles,
                  textAlign: "center",
                  color: "#94a3b8",
                  padding: "48px 16px",
                }}
              >
                Chargement...
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                style={{
                  ...tdStyles,
                  textAlign: "center",
                  color: "#94a3b8",
                  padding: "48px 16px",
                }}
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, rowIndex) => (
              <tr
                key={rowIndex}
                style={{
                  ...trStyles,
                  backgroundColor: rowIndex % 2 === 0 ? "#ffffff" : "rgba(79, 70, 229, 0.03)",
                }}
                onMouseOver={(e) => {
                  if (onRowClick) {
                    e.currentTarget.style.backgroundColor = "#f8fafc";
                  }
                }}
                onMouseOut={(e) => {
                  if (onRowClick) {
                    e.currentTarget.style.backgroundColor = rowIndex % 2 === 0 ? "#ffffff" : "#fafbfc";
                  }
                }}
                onClick={() => onRowClick && onRowClick(row)}
              >
                {columns.map((col, colIndex) => (
                  <td key={colIndex} style={tdStyles}>
                    {col.render ? col.render(row, row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Table;
