function Card({
  children,
  title,
  subtitle,
  action,
  padding = "24px",
  style = {},
  ...props
}) {
  const cardStyles = {
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    boxShadow: "var(--shadow)",
    border: "1px solid var(--border)",
    overflow: "hidden",
    ...style,
  };

  const headerStyles = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: "16px",
    borderBottom: "1px solid var(--border)",
    marginBottom: "16px",
  };

  const titleStyles = {
    fontSize: "18px",
    fontWeight: "600",
    color: "var(--text)",
    margin: 0,
  };

  const subtitleStyles = {
    fontSize: "14px",
    color: "var(--muted)",
    marginTop: "4px",
  };

  const contentStyles = {
    padding: padding,
  };

  return (
    <div style={cardStyles} {...props}>
      {(title || action) && (
        <div style={headerStyles}>
          <div>
            {title && <h3 style={titleStyles}>{title}</h3>}
            {subtitle && <p style={subtitleStyles}>{subtitle}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      <div style={contentStyles}>{children}</div>
    </div>
  );
}

export default Card;
