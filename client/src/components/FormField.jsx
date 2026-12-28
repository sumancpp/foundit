/**
 * A label, an input and its error message.
 * Use `as="textarea"` or `as="select"` for other kinds of input.
 */
export default function FormField({ label, name, error, as: Control = 'input', ...props }) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <Control
        id={name}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        {...props}
      />
      {error && <p className="field__error" id={`${name}-error`}>{error}</p>}
    </div>
  );
}
