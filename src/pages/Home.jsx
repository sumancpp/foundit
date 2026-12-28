import { useState } from 'react';
import HeroSection from '../components/HeroSection.jsx';
import FilterBar from '../components/FilterBar.jsx';
import ItemGrid from '../components/ItemGrid.jsx';
import useItems from '../hooks/useItems.js';
import '../styles/Home.css';

export default function Home() {
  const { items } = useItems();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [category, setCategory] = useState('All');

  // The filtered list is calculated on each render, so it needs no state of its own.
  const query = search.trim().toLowerCase();
  const visibleItems = items
    .filter((item) => status === 'All' || item.status === status)
    .filter((item) => category === 'All' || item.category === category)
    .filter((item) => `${item.name} ${item.location}`.toLowerCase().includes(query))
    .sort((a, b) => b.date.localeCompare(a.date)); // newest first

  const isFiltering = query !== '' || status !== 'All' || category !== 'All';
  const count = visibleItems.length;

  function clearFilters() {
    setSearch('');
    setStatus('All');
    setCategory('All');
  }

  return (
    <>
      <HeroSection search={search} onSearchChange={setSearch} />

      <section className="container listing">
        <div className="listing__header">
          <h2 aria-live="polite">
            {count} {isFiltering ? 'matching' : 'open'} {count === 1 ? 'item' : 'items'}
          </h2>
          <FilterBar
            status={status}
            onStatusChange={setStatus}
            category={category}
            onCategoryChange={setCategory}
          />
        </div>

        {count > 0 ? (
          <ItemGrid items={visibleItems} />
        ) : (
          <div className="empty">
            <h3>No items match</h3>
            <p>Try a different word, or clear the filters to see everything.</p>
            <button type="button" className="btn btn--navy" onClick={clearFilters}>Clear filters</button>
          </div>
        )}
      </section>
    </>
  );
}
