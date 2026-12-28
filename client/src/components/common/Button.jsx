/** A button in one of the theme styles: navy, yellow, outline or danger. */
export default function Button({ variant = 'navy', type = 'button', ...props }) {
  return <button type={type} className={`btn btn--${variant}`} {...props} />;
}
