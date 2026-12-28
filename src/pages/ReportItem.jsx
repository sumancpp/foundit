import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ImageUp, Trash2 } from 'lucide-react';
import FormField from '../components/FormField.jsx';
import useItems from '../hooks/useItems.js';
import { useAuth } from '../context/AuthContext.jsx';
import { CATEGORIES, PLACEHOLDER_IMAGE } from '../data/initialItems.js';
import { resizeImage } from '../utils/image.js';
import { todayString, validateItem } from '../utils/validation.js';
import '../styles/ReportItem.css';

/** Used both to report a new item (/report) and to edit one (/edit/:id). */
export default function ReportItem() {
  const { id } = useParams(); // only set when editing
  const { currentUser } = useAuth();
  const { items, addItem, updateItem } = useItems();
  const navigate = useNavigate();
  const existing = items.find((item) => item.id === id);

  const [form, setForm] = useState(() => existing ?? {
    name: '',
    description: '',
    category: '',
    status: 'Lost',
    location: '',
    date: todayString(),
    contactEmail: currentUser.email,
    image: PLACEHOLDER_IMAGE,
  });
  const [errors, setErrors] = useState({});
  const [imageError, setImageError] = useState('');
  const [isReading, setIsReading] = useState(false);
  const [saveError, setSaveError] = useState('');

  if (id && (!existing || existing.ownerId !== currentUser.id)) {
    return (
      <section className="container empty">
        <h1>You can't edit this item</h1>
        <p>It doesn't exist, or someone else reported it.</p>
        <Link to="/my-items" className="btn btn--navy">Go to My Items</Link>
      </section>
    );
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  }

  async function handleImage(event) {
    const file = event.target.files[0];
    event.target.value = ''; // lets the same file be picked again
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setImageError('Choose an image file (JPG, PNG or WebP).');
      return;
    }
    setImageError('');
    setIsReading(true);
    try {
      const image = await resizeImage(file);
      setForm((current) => ({ ...current, image }));
    } catch (error) {
      setImageError(error.message);
    } finally {
      setIsReading(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const found = validateItem(form);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      // Jump to the first field that needs fixing.
      document.getElementById(Object.keys(found)[0])?.focus();
      return;
    }

    const item = {
      ...form,
      name: form.name.trim(),
      description: form.description.trim(),
      location: form.location.trim(),
      contactEmail: form.contactEmail.trim(),
      id: existing?.id ?? `item-${Date.now()}`,
      ownerId: currentUser.id,
    };

    const saved = existing ? updateItem(item) : addItem(item);
    if (!saved) {
      setSaveError('Could not save: browser storage is full. Delete an old item or use no photo.');
      return;
    }
    const message = existing ? `"${item.name}" was updated.` : `"${item.name}" was reported.`;
    navigate('/my-items', { state: { message } });
  }

  const hasPhoto = form.image !== PLACEHOLDER_IMAGE;

  return (
    <section className="container report">
      <h1>{existing ? 'Edit item' : 'Report an item'}</h1>
      <p className="report__intro">Add clear details so the right person can recognise it.</p>

      <form className="report__form" onSubmit={handleSubmit} noValidate>
        {saveError && <p className="alert alert--error" role="alert">{saveError}</p>}

        <fieldset className="report__status">
          <legend>Item status</legend>
          {['Lost', 'Found'].map((option) => (
            <label key={option}>
              <input type="radio" name="status" value={option} checked={form.status === option} onChange={handleChange} />
              I {option.toLowerCase()} it
            </label>
          ))}
        </fieldset>

        <FormField label="Item name" name="name" value={form.name} error={errors.name} onChange={handleChange} maxLength={60} />

        <FormField
          as="textarea"
          label="Description"
          name="description"
          rows={4}
          maxLength={500}
          value={form.description}
          error={errors.description}
          onChange={handleChange}
        />

        <div className="report__row">
          <FormField as="select" label="Category" name="category" value={form.category} error={errors.category} onChange={handleChange}>
            <option value="">Choose a category</option>
            {CATEGORIES.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </FormField>
          <FormField label="Date" name="date" type="date" max={todayString()} value={form.date} error={errors.date} onChange={handleChange} />
        </div>

        <FormField label="Location" name="location" value={form.location} error={errors.location} onChange={handleChange} maxLength={80} />
        <FormField label="Contact email" name="contactEmail" type="email" value={form.contactEmail} error={errors.contactEmail} onChange={handleChange} />

        <div className="upload">
          <img src={form.image} alt="Preview of the item" />
          <div>
            <label className="btn btn--outline">
              <ImageUp size={18} aria-hidden="true" />
              {hasPhoto ? 'Change image' : 'Upload image'}
              <input type="file" accept="image/*" className="visually-hidden" onChange={handleImage} />
            </label>
            {hasPhoto && (
              <button type="button" className="btn btn--outline" onClick={() => setForm({ ...form, image: PLACEHOLDER_IMAGE })}>
                <Trash2 size={18} aria-hidden="true" /> Remove
              </button>
            )}
            <p className="upload__hint">{isReading ? 'Preparing image…' : 'Optional. JPG, PNG or WebP.'}</p>
            {imageError && <p className="field__error" role="alert">{imageError}</p>}
          </div>
        </div>

        <div className="report__actions">
          <button type="submit" className="btn btn--navy" disabled={isReading}>
            {existing ? 'Save changes' : 'Submit report'}
          </button>
          <Link to={existing ? '/my-items' : '/'} className="btn btn--outline">Cancel</Link>
        </div>
      </form>
    </section>
  );
}
