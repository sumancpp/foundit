import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ImageUp, Trash2 } from 'lucide-react';
import FormField from '../components/FormField.jsx';
import Loader from '../components/common/Loader.jsx';
import { createItem, getItem, updateItem } from '../api/items.api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { CATEGORIES, PLACEHOLDER_IMAGE } from '../utils/constants.js';
import { resizeImage } from '../utils/image.js';
import { getErrorMessage } from '../utils/errorHandler.js';
import { todayString, validateItem } from '../utils/validation.js';
import '../styles/ReportItem.css';

const CATEGORY_PREVIEW_IMAGES = {
  Bags: '/images/backpack.svg',
  Bottles: '/images/bottle.svg',
  Keys: '/images/keys.svg',
  Umbrellas: '/images/umbrella.svg',
  Electronics: '/images/headphones.svg',
  'ID & Cards': '/images/id-card.svg',
  Clothing: '/images/hoodie.svg',
  'Books & Stationery': '/images/placeholder.svg',
  Other: '/images/placeholder.svg',
};

function getPreviewImage(category, name) {
  if ((name ?? '').toLowerCase().includes('calculator')) return '/images/calculator.svg';
  return CATEGORY_PREVIEW_IMAGES[category] ?? PLACEHOLDER_IMAGE;
}

/** Used both to report a new item (/report) and to edit one (/edit/:id). */
export default function ReportItem() {
  const { id } = useParams(); // only set when editing
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [existing, setExisting] = useState(null);
  const [isLoadingItem, setIsLoadingItem] = useState(Boolean(id));
  const [loadError, setLoadError] = useState('');
  const [form, setForm] = useState(() => ({
    name: '',
    description: '',
    category: '',
    status: 'Lost',
    location: '',
    date: todayString(),
    contactEmail: currentUser?.email ?? '',
    imageUrl: '',
  }));
  const [errors, setErrors] = useState({});
  const [imageError, setImageError] = useState('');
  const [isReading, setIsReading] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    setIsLoadingItem(true);
    setLoadError('');

    getItem(id, controller.signal)
      .then((item) => {
        if (controller.signal.aborted) return;
        setExisting(item);
        setForm({
          name: item.name ?? '',
          description: item.description ?? '',
          category: item.category ?? '',
          status: item.status ?? 'Lost',
          location: item.location ?? '',
          date: item.date || todayString(),
          contactEmail: currentUser?.email ?? '',
          imageUrl: item.imageUrl ?? '',
        });
        setIsLoadingItem(false);
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setLoadError(getErrorMessage(err));
          setIsLoadingItem(false);
        }
      });

    return () => controller.abort();
  }, [id, currentUser?.email]);

  if (isLoadingItem) {
    return (
      <section className="container report">
        <Loader label="Loading item…" />
      </section>
    );
  }

  const currentUserId = currentUser?.id ?? currentUser?._id;
  if (
    id &&
    (loadError || !existing || (existing.ownerId && currentUserId && String(existing.ownerId) !== String(currentUserId)))
  ) {
    return (
      <section className="container empty">
        <h1>You can't edit this item</h1>
        <p>{loadError || "It doesn't exist, or someone else reported it."}</p>
        <Link to="/my-items" className="btn btn--navy">Go to My Items</Link>
      </section>
    );
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
    setSaveError('');
  }

  async function handleImage(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setImageError('Choose an image file (JPG, PNG or WebP).');
      return;
    }
    setImageError('');
    setIsReading(true);
    try {
      const compressed = await resizeImage(file);
      setForm((current) => ({ ...current, imageUrl: compressed }));
    } catch (error) {
      setImageError(error.message);
    } finally {
      setIsReading(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const found = validateItem({
      ...form,
      contactEmail: form.contactEmail || currentUser?.email || 'user@college.edu',
    });
    setErrors(found);
    if (Object.keys(found).length > 0) {
      document.getElementById(Object.keys(found)[0])?.focus();
      return;
    }

    setIsSubmitting(true);
    setSaveError('');
    try {
      const saved = existing
        ? await updateItem(existing.id, form)
        : await createItem(form);
      const message = existing ? `"${saved.name}" was updated.` : `"${saved.name}" was reported.`;
      navigate(`/items/${saved.id}`, { state: { message } });
    } catch (err) {
      setSaveError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  const previewImage = form.imageUrl || getPreviewImage(form.category, form.name);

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
              <input
                type="radio"
                name="status"
                value={option}
                checked={form.status === option}
                onChange={handleChange}
              />
              I {option.toLowerCase()} it
            </label>
          ))}
        </fieldset>

        <FormField
          label="Item name"
          name="name"
          value={form.name}
          error={errors.name}
          onChange={handleChange}
          maxLength={80}
        />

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
          <FormField
            as="select"
            label="Category"
            name="category"
            value={form.category}
            error={errors.category}
            onChange={handleChange}
          >
            <option value="">Choose a category</option>
            {CATEGORIES.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </FormField>
          <FormField
            label="Date"
            name="date"
            type="date"
            max={todayString()}
            value={form.date}
            error={errors.date}
            onChange={handleChange}
          />
        </div>

        <FormField
          label="Location"
          name="location"
          value={form.location}
          error={errors.location}
          onChange={handleChange}
          maxLength={100}
        />

        <div className="upload">
          <img
            src={previewImage}
            alt="Item preview"
            style={form.imageUrl ? { objectFit: 'cover' } : undefined}
          />
          <div>
            <label className="btn btn--outline">
              <ImageUp size={18} aria-hidden="true" />
              {form.imageUrl ? 'Change photo' : 'Upload item photo'}
              <input type="file" accept="image/*" className="visually-hidden" onChange={handleImage} />
            </label>
            {form.imageUrl && (
              <button
                type="button"
                className="btn btn--outline"
                onClick={() => setForm((current) => ({ ...current, imageUrl: '' }))}
              >
                <Trash2 size={18} aria-hidden="true" /> Remove
              </button>
            )}
            <p className="upload__hint">
              {isReading
                ? 'Compressing photo…'
                : 'Optional photo (auto-resized). Falls back to category icon.'}
            </p>
            {imageError && <p className="field__error" role="alert">{imageError}</p>}
          </div>
        </div>

        <div className="report__actions">
          <button type="submit" className="btn btn--navy" disabled={isSubmitting || isReading}>
            {isSubmitting ? 'Submitting…' : existing ? 'Save changes' : 'Submit report'}
          </button>
          <Link to={existing ? '/my-items' : '/'} className="btn btn--outline">Cancel</Link>
        </div>
      </form>
    </section>
  );
}
