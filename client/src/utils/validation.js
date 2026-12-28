// Each validator returns an object of error messages. An empty object means "valid".

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function checkEmail(email) {
  if (!email.trim()) return 'Enter an email address.';
  if (!EMAIL_PATTERN.test(email.trim())) return 'Enter a valid email, like name@college.edu.';
  return '';
}

// Removes the fields that had no error.
const onlyErrors = (errors) => Object.fromEntries(Object.entries(errors).filter(([, message]) => message));

export function validateLogin({ email, password }) {
  return onlyErrors({
    email: checkEmail(email),
    password: password ? '' : 'Enter your password.',
  });
}

export function validateRegister({ name, email, password, confirmPassword }) {
  const strongEnough = password.length >= 6 && /[A-Za-z]/.test(password) && /\d/.test(password);
  return onlyErrors({
    name: name.trim() ? '' : 'Enter your name.',
    email: checkEmail(email),
    password: strongEnough ? '' : 'Use at least 6 characters with a letter and a number.',
    confirmPassword: !confirmPassword ? 'Confirm your password.' : confirmPassword === password ? '' : 'Passwords do not match.',
  });
}

/** Today's date as YYYY-MM-DD in the user's own time zone. */
export function todayString() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function validateItem({ name, description, category, status, location, date, contactEmail }) {
  return onlyErrors({
    name: name.trim().length >= 3 ? '' : 'Enter a name of at least 3 characters.',
    description: description.trim().length >= 10 ? '' : 'Describe the item in at least 10 characters.',
    category: category ? '' : 'Choose a category.',
    status: status ? '' : 'Choose Lost or Found.',
    location: location.trim() ? '' : 'Enter where it was lost or found.',
    date: !date ? 'Choose a date.' : date > todayString() ? 'The date cannot be in the future.' : '',
    contactEmail: checkEmail(contactEmail),
  });
}
