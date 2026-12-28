import { useState } from 'react';
import HeroSection from '../components/layout/HeroSection.jsx';
import ItemFilters from '../components/items/ItemFilters.jsx';
import ItemGrid from '../components/items/ItemGrid.jsx';
import Button from '../components/common/Button.jsx';
import Loader from '../components/common/Loader.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import useRequest from '../hooks/useRequest.js';
import { getItems } from '../api/items.api.js';
import '../styles/pages/BrowsePage.css';

export default function BrowsePage() {
  const { data, error, isLoading, reload } = useRequest(getItems);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [category, setCategory] = useState('All');

  // The filtered list is calculated on each render, so it needs no state of its own.
  const query = search.trim().toLowerCase();
  const visibleItems = (data ?? [])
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

  function renderResults() {
    if (isLoading) return <Loader label="Loading items…" />;
    if (error) {
      return (
        <EmptyState title="Could not load items" message={error}>
          <Button onClick={reload}>Try again</Button>
        </EmptyState>
      );
    }
    if (data.length === 0) {
      return <EmptyState title="No open items" message="Nothing has been reported yet." />;
    }
    if (count === 0) {
      return (
        <EmptyState title="No items match" message="Try a different word, or clear the filters to see everything.">
          <Button onClick={clearFilters}>Clear filters</Button>
        </EmptyState>
      );
    }
    return <ItemGrid items={visibleItems} />;
  }

  return (
    <>
      <HeroSection search={search} onSearchChange={setSearch} />

      <section className="container listing">
        <div className="listing__header">
          <h2 aria-live="polite">
            {data ? `${count} ${isFiltering ? 'matching' : 'open'} ${count === 1 ? 'item' : 'items'}` : 'Items'}
          </h2>
          <ItemFilters
            status={status}
            onStatusChange={setStatus}
            category={category}
            onCategoryChange={setCategory}
          />
        </div>
        {renderResults()}
      </section>
    </>
  );
}
