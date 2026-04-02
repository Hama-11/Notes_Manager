function Badge({ children, variant = "default", size = "md", style = {} }) {
  const variantStyles = {
    default: {
      backgroundColor: "#f1f5f9",
      color: "#64748b",
    },
    primary: {
      backgroundColor: "#eef2ff",
      color: "#4f46e5",
    },
    success: {
      backgroundColor: "#ecfdf5",
      color: "#14b8a6",
    },
    warning: {
      backgroundColor: "#fffbeb",
      color: "#f97316",
    },
    danger: {
      backgroundColor: "#fef2f2",
      color: "#ef4444",
    },
    info: {
      backgroundColor: "#f0f9ff",
      color: "#0284c7",
    },
  };

  const sizeStyles = {
    sm: {
      padding: "2px 8px",
      fontSize: "11px",
    },
    md: {
      padding: "4px 12px",
      fontSize: "12px",
    },
    lg: {
      padding: "6px 16px",
      fontSize: "14px",
    },
  };

  const baseStyles = {
    display: "inline-flex",
    alignItems: "center",
    fontWeight: "600",
    borderRadius: "6px",
    textTransform: "capitalize",
    ...variantStyles[variant],
    ...sizeStyles[size],
    ...style,
  };

  return <span style={baseStyles}>{children}</span>;
}

export default Badge;
