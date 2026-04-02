import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

function Input({
  label,
  type = "text",
  placeholder,
  value,
  onChange,
  error,
  helperText,
  required = false,
  disabled = false,
  fullWidth = true,
  icon,
  style = {},
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const isPassword = type === "password";
  const inputType = isPassword && showPassword ? "text" : type;

  const wrapperStyles = {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    width: fullWidth ? "100%" : "auto",
  };

  const labelStyles = {
    fontSize: "14px",
    fontWeight: "500",
    color: error ? "#dc2626" : "#374151",
  };

  const inputContainerStyles = {
    position: "relative",
    display: "flex",
    alignItems: "center",
  };

  const inputStyles = {
    width: "100%",
    padding: icon 
      ? "12px 12px 12px 44px" 
      : isPassword 
        ? "12px 44px 12px 12px" 
        : "12px 14px",
    fontSize: "14px",
    fontFamily: "inherit",
    borderRadius: "10px",
    border: `1.5px solid ${error ? "#fecaca" : isFocused ? "#4f46e5" : "#e5e7eb"}`,
    backgroundColor: disabled ? "#f9fafb" : "#ffffff",
    color: "#1f2937",
    outline: "none",
    transition: "all 0.2s ease",
    boxShadow: isFocused ? "0 0 0 3px rgba(79, 70, 229, 0.12)" : "none",
    ...style,
  };

  const iconStyles = {
    position: "absolute",
    left: "14px",
    color: "#9ca3af",
    display: "flex",
    alignItems: "center",
    pointerEvents: "none",
  };

  const togglePasswordStyles = {
    position: "absolute",
    right: "12px",
    background: "none",
    border: "none",
    cursor: "pointer",
    color: "#9ca3af",
    display: "flex",
    alignItems: "center",
    padding: "4px",
  };

  const helperTextStyles = {
    fontSize: "12px",
    color: error ? "#dc2626" : "#6b7280",
  };

  return (
    <div style={wrapperStyles}>
      {label && (
        <label style={labelStyles}>
          {label}
          {required && <span style={{ color: "#dc2626" }}> *</span>}
        </label>
      )}
      <div style={inputContainerStyles}>
        {icon && <span style={iconStyles}>{icon}</span>}
        <input
          type={inputType}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          disabled={disabled}
          required={required}
          style={inputStyles}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            style={togglePasswordStyles}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {(error || helperText) && (
        <span style={helperTextStyles}>{error || helperText}</span>
      )}
    </div>
  );
}

export default Input;
