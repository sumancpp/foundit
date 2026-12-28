import ItemCard from './ItemCard.jsx';

/** renderActions is optional: My Items uses it to add Edit and Delete buttons. */
export default function ItemGrid({ items, renderActions }) {
  return (
    <ul className="grid">
      {items.map((item) => (
        <li key={item.id}>
          <ItemCard item={item} />
          {renderActions?.(item)}
        </li>
      ))}
    </ul>
  );
}
