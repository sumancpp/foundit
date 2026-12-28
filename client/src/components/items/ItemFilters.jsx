import { CATEGORIES } from '../../utils/constants.js';

const STATUSES = ['All', 'Lost', 'Found'];

export default function ItemFilters({ status, onStatusChange, category, onCategoryChange }) {
  return (
    <div className="filters">
      <div className="filters__tabs" role="group" aria-label="Filter by status">
        {STATUSES.map((option) => (
          <button
            key={option}
            type="button"
            className={status === option ? 'is-selected' : ''}
            aria-pressed={status === option}
            onClick={() => onStatusChange(option)}
          >
            {option}
          </button>
        ))}
      </div>

      <label className="filters__category">
        Category
        <select value={category} onChange={(event) => onCategoryChange(event.target.value)}>
          <option value="All">All categories</option>
          {CATEGORIES.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      </label>
    </div>
  );
}
