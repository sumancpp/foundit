import { Link } from 'react-router-dom';
import AuthForm from '../components/AuthForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { validateLogin } from '../utils/validation.js';

const FIELDS = [
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'password', label: 'Password', type: 'password', autoComplete: 'current-password' },
];

export default function Login() {
  const { login } = useAuth();

  return (
    <AuthForm
      title="Sign in"
      fields={FIELDS}
      submitLabel="Sign In"
      validate={validateLogin}
      onSubmit={login}
      footer={(state) => (
        <>New here? <Link to="/register" state={state}>Create an account</Link></>
      )}
    />
  );
}
