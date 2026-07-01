export default function Badge({
  text,
  type = "success",
}) {
  return (
    <span className={`badge badge-${type}`}>
      {text}
    </span>
  );
}