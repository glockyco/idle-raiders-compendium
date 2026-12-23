/** Keep the live region mounted as filters move between empty and populated views. */
export function ResultStatus({
  children,
  visible = false,
}: {
  children: string;
  visible?: boolean;
}) {
  return (
    <span
      className={visible ? undefined : "resultStatus"}
      role="status"
      aria-atomic="true"
    >
      {children}
    </span>
  );
}
