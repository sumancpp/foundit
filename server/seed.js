import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Item from './models/Item.js';

const seed = async () => {
  await connectDB();

  await Item.deleteMany({});
  await User.deleteMany({});

  const hashedPassword = await bcrypt.hash('password123', 10);

  const [riya, kabir] = await User.create([
    { name: 'Riya Sharma', email: 'riya@college.edu', password: hashedPassword },
    { name: 'Kabir Mehta', email: 'kabir@college.edu', password: hashedPassword },
  ]);

  const now = Date.now();
  const daysAgo = (days) => new Date(now - days * 24 * 60 * 60 * 1000);

  await Item.create([
    {
      type: 'lost',
      title: 'Black Canvas Backpack',
      category: 'bags',
      description: 'Has a small brass keychain on the front zipper and a CS department sticker.',
      location: 'Central Library 2nd Floor',
      date: daysAgo(1),
      owner: riya._id,
    },
    {
      type: 'found',
      title: 'Steel Hydro Flask Bottle',
      category: 'bottles',
      description: 'Navy blue 32oz bottle left near the drinking fountain.',
      location: 'Science Block Atrium',
      date: daysAgo(1),
      owner: kabir._id,
    },
    {
      type: 'found',
      title: 'Hostel Room Keyring',
      category: 'keys',
      description: 'Two silver keys on a red lanyard.',
      location: 'Main Cafeteria',
      date: daysAgo(2),
      owner: riya._id,
    },
    {
      type: 'lost',
      title: 'Compact Folding Umbrella',
      category: 'umbrellas',
      description: 'Dark green folding umbrella with wooden handle.',
      location: 'Lecture Hall B',
      date: daysAgo(2),
      owner: kabir._id,
    },
    {
      type: 'found',
      title: 'USB-C Laptop Charger',
      category: 'electronics',
      description: '65W white USB-C adapter left plugged into a wall outlet.',
      location: 'Engineering Lab 304',
      date: daysAgo(3),
      owner: riya._id,
    },
    {
      type: 'lost',
      title: 'Student Campus ID Card',
      category: 'cards',
      description: 'Blue ID card holder without lanyard.',
      location: 'Sports Complex Entrance',
      date: daysAgo(3),
      owner: kabir._id,
    },
    {
      type: 'found',
      title: 'Grey Zip-Up Hoodie',
      category: 'clothing',
      description: 'Medium size grey cotton hoodie left on the back row bench.',
      location: 'Auditorium',
      date: daysAgo(4),
      owner: riya._id,
    },
    {
      type: 'lost',
      title: 'Scientific Calculator',
      category: 'other',
      description: 'Casio fx-991ES Plus with initials written on the back cover.',
      location: 'Mathematics Department Hallway',
      date: daysAgo(5),
      owner: kabir._id,
    },
  ]);

  console.log('Seeded 2 users and 8 items');
  await mongoose.disconnect();
};

seed().catch(async (err) => {
  console.error('Seed failed:', err);
  await mongoose.disconnect();
  process.exit(1);
});
