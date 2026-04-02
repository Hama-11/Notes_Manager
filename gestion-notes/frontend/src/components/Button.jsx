import { Loader2 } from "lucide-react";

const variantStyles = {
  primary: {
    backgroundColor: "#4f46e5",
    color: "white",
    border: "1px solid #4f46e5",
  },
  secondary: {
    backgroundColor: "#f1f5f9",
    color: "#1e293b",
    border: "1px solid #e2e8f0",
  },
  outline: {
    backgroundColor: "transparent",
    color: "#4f46e5",
    border: "1px solid #4f46e5",
  },
  danger: {
    backgroundColor: "#ef4444",
    color: "white",
    border: "1px solid #ef4444",
  },
  success: {
    backgroundColor: "#22c55e",
    color: "white",
    border: "1px solid #22c55e",
  },
  ghost: {
    backgroundColor: "transparent",
    color: "#64748b",
    border: "1px solid transparent",
  },
};

const sizeStyles = {
  sm: {
    padding: "6px 12px",
    fontSize: "13px",
    gap: "6px",
    borderRadius: "8px",
  },
  md: {
    padding: "10px 16px",
    fontSize: "14px",
    gap: "8px",
    borderRadius: "8px",
  },
  lg: {
    padding: "12px 24px",
    fontSize: "15px",
    gap: "8px",
    borderRadius: "10px",
  },
};

function Button({
  children,
  variant = "primary",
  size = "md",
  isLoading = false,
  disabled = false,
  fullWidth = false,
  type = "button",
  onClick,
  style = {},
  ...props
}) {
  const baseStyles = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "600",
    cursor: disabled || isLoading ? "not-allowed" : "pointer",
    opacity: disabled || isLoading ? 0.6 : 1,
    width: fullWidth ? "100%" : "auto",
    fontFamily: "inherit",
    transition: "all 0.2s ease",
    ...variantStyles[variant],
    ...sizeStyles[size],
    ...style,
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || isLoading}
      style={baseStyles}
      onMouseOver={(e) => {
        if (!disabled && !isLoading) {
          e.currentTarget.style.opacity = "0.9";
          e.currentTarget.style.transform = "translateY(-1px)";
        }
      }}
      onMouseOut={(e) => {
        e.currentTarget.style.opacity = "1";
        e.currentTarget.style.transform = "translateY(0)";
      }}
      {...props}
    >
      {isLoading && <Loader2 size={size === "sm" ? 14 : 16} style={{ animation: "spin 1s linear infinite" }} />}
      {children}
    </button>
  );
}

export default Button;
