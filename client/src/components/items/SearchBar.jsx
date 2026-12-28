export default function SearchBar({ value, onChange }) {
  return (
    <div className="search">
      <label htmlFor="search">Search items</label>
      <input
        id="search"
        type="search"
        placeholder="Try bottle or library"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
