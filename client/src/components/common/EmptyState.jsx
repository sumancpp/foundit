/** A centred message with an optional button, used when there is nothing to list. */
export default function EmptyState({ title, message, headingLevel: Heading = 'h3', children }) {
  return (
    <div className="empty">
      <Heading>{title}</Heading>
      <p>{message}</p>
      {children}
    </div>
  );
}
