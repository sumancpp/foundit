import { Link } from 'react-router-dom';
import AuthForm from '../components/AuthForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { validateRegister } from '../utils/validation.js';

const FIELDS = [
  { name: 'name', label: 'Full name', autoComplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'password', label: 'Password', type: 'password', autoComplete: 'new-password' },
  { name: 'confirmPassword', label: 'Confirm password', type: 'password', autoComplete: 'new-password' },
];

export default function Register() {
  const { register } = useAuth();

  return (
    <AuthForm
      title="Create account"
      fields={FIELDS}
      submitLabel="Create Account"
      validate={validateRegister}
      onSubmit={register}
      footer={(state) => (
        <>Already have an account? <Link to="/login" state={state}>Sign in</Link></>
      )}
    />
  );
}
