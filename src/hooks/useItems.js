import { initialItems } from '../data/initialItems.js';
import useLocalStorage from './useLocalStorage.js';

/** All the reading and changing of items happens here, so pages don't repeat it. */
export default function useItems() {
  const [items, setItems] = useLocalStorage('foundit_items', initialItems);

  const addItem = (item) => setItems((current) => [item, ...current]);

  const updateItem = (updated) =>
    setItems((current) => current.map((item) => (item.id === updated.id ? updated : item)));

  const deleteItem = (id) => setItems((current) => current.filter((item) => item.id !== id));

  return { items, addItem, updateItem, deleteItem };
}
