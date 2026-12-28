export const CATEGORIES = [
  'Bags',
  'Bottles',
  'Keys',
  'Umbrellas',
  'Electronics',
  'ID & Cards',
  'Clothing',
  'Books & Stationery',
  'Other',
];

export const PLACEHOLDER_IMAGE = '/images/placeholder.svg';

// Sample items have no owner (ownerId: null), so nobody can edit or delete them.
const sample = (id, name, status, category, location, date, image, description) => ({
  id,
  name,
  status,
  category,
  location,
  date,
  description,
  image: `/images/${image}.svg`,
  contactEmail: 'lostandfound@campus.example.com',
  ownerId: null,
});

export const initialItems = [
  sample('sample-1', 'Teal steel water bottle', 'Found', 'Bottles', 'Central Library, 2nd floor', '2026-12-26', 'bottle',
    'Teal steel bottle with a dark cap and a white label. Left on a reading table.'),
  sample('sample-2', 'Blue college backpack', 'Lost', 'Bags', 'Block B Canteen', '2026-12-26', 'backpack',
    'Blue backpack with a front pocket and a yellow zip pull.'),
  sample('sample-3', 'Two keys on a blue tag', 'Found', 'Keys', 'Bike parking, Gate 2', '2026-12-24', 'keys',
    'Two brass keys on a ring with a blue plastic tag.'),
  sample('sample-4', 'Red folding umbrella', 'Found', 'Umbrellas', 'Seminar Hall 1', '2026-12-23', 'umbrella',
    'Red folding umbrella with a dark curved handle.'),
  sample('sample-5', 'Purple headphones', 'Lost', 'Electronics', 'Computer Lab 3', '2026-12-22', 'headphones',
    'Purple over-ear headphones with a dark headband.'),
  sample('sample-6', 'Student ID card', 'Found', 'ID & Cards', 'Main gate', '2026-12-22', 'id-card',
    'Student ID card on a red lanyard. Name the details on the card to claim it.'),
  sample('sample-7', 'Scientific calculator', 'Lost', 'Electronics', 'Room 204, Block A', '2026-12-21', 'calculator',
    'Dark scientific calculator, last used during a maths class.'),
  sample('sample-8', 'Orange hoodie, size M', 'Lost', 'Clothing', 'Sports ground', '2026-12-19', 'hoodie',
    'Orange pullover hoodie with white drawstrings and a front pocket.'),
];
