import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import FormField from './FormField.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import '../styles/Auth.css';

/** The shared part of the Sign In and Create Account pages. */
export default function AuthForm({ title, fields, submitLabel, validate, onSubmit, footer }) {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((f) => [f.name, ''])));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues({ ...values, [name]: value });
    setErrors({ ...errors, [name]: '' });
    setFormError('');
  }

  async function handleSubmit(event) {
    event.preventDefault(); // stop the browser reloading the page
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setIsSubmitting(true);
    try {
      const result = await onSubmit(values);
      if (result.ok) navigate(location.state?.from ?? '/', { replace: true });
      else setFormError(result.error);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (currentUser) {
    return (
      <section className="auth">
        <div className="auth__card">
          <h1>You're signed in</h1>
          <p>Signed in as {currentUser.email}. Sign out to use another account.</p>
          <Link to="/" className="btn btn--navy">Browse items</Link>
          <button type="button" className="btn btn--outline" onClick={logout}>Sign out</button>
        </div>
      </section>
    );
  }

  return (
    <section className="auth">
      {/* noValidate: we show our own messages instead of the browser's */}
      <form className="auth__card" onSubmit={handleSubmit} noValidate>
        <h1>{title}</h1>
        {formError && <p className="alert alert--error" role="alert">{formError}</p>}
        {fields.map((field) => (
          <FormField
            key={field.name}
            {...field}
            value={values[field.name]}
            error={errors[field.name]}
            onChange={handleChange}
          />
        ))}
        <button type="submit" className="btn btn--navy" disabled={isSubmitting}>
          {isSubmitting ? 'Please wait…' : submitLabel}
        </button>
        <p className="auth__switch">{footer(location.state)}</p>
      </form>
    </section>
  );
}
