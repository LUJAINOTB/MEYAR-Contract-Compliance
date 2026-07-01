export default function Button({
  children,
  variant = "primary",
  type = "button",
  className = "",
  onClick,
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`btn btn-${variant} ${className}`.trim()}
    >
      {children}
    </button>
  );
}
