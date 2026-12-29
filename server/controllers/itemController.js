import Claim from '../models/Claim.js';
import Item from '../models/Item.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * List open items with optional type, category, and search query filters.
 */
export const listItems = async (req, res, next) => {
  try {
    const { type, category, q } = req.query;
    const filter = { status: 'open' };

    if (typeof type === 'string' && type.trim()) {
      filter.type = type.trim();
    }

    if (typeof category === 'string' && category.trim()) {
      filter.category = category.trim();
    }

    if (typeof q === 'string' && q.trim()) {
      const pattern = new RegExp(escapeRegex(q.trim()), 'i');
      filter.$or = [{ title: pattern }, { location: pattern }];
    }

    const items = await Item.find(filter)
      .sort({ createdAt: -1 })
      .populate('owner', 'name');

    return res.status(200).json({ items });
  } catch (err) {
    return next(err);
  }
};

/**
 * List all items (open and returned) owned by the authenticated user.
 */
export const listMyItems = async (req, res, next) => {
  try {
    const items = await Item.find({ owner: req.userId })
      .sort({ createdAt: -1 })
      .populate('owner', 'name');

    return res.status(200).json({ items });
  } catch (err) {
    return next(err);
  }
};

/**
 * Get a single item by ID.
 */
export const getItem = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id).populate('owner', 'name');
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    return res.status(200).json({ item });
  } catch (err) {
    return next(err);
  }
};

/**
 * Create a new lost or found item owned by the authenticated user.
 */
export const createItem = async (req, res, next) => {
  try {
    const { type, title, category, description, location, date, imageUrl } = req.body ?? {};

    const item = await Item.create({
      type,
      title,
      category,
      description,
      location,
      date,
      imageUrl: typeof imageUrl === 'string' ? imageUrl : '',
      owner: req.userId,
    });

    await item.populate('owner', 'name');
    return res.status(201).json({ item });
  } catch (err) {
    return next(err);
  }
};

/**
 * Mark an owned item as returned.
 */
export const markReturned = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    if (item.owner.toString() !== req.userId) {
      return res.status(403).json({ message: 'You can only update your own items' });
    }

    const body = req.body ?? {};
    const editableFields = ['type', 'title', 'category', 'description', 'location', 'date', 'imageUrl'];
    const hasFieldUpdates = editableFields.some((field) => field in body);

    if (hasFieldUpdates && body.status !== 'returned') {
      for (const field of editableFields) {
        if (field in body && body[field] !== undefined) {
          item[field] = body[field];
        }
      }
      await item.save();
    } else {
      item.status = 'returned';
      await item.save();
      await Claim.updateMany(
        { item: item._id, status: 'pending' },
        { status: 'rejected' }
      );
    }

    await item.populate('owner', 'name');

    return res.status(200).json({ item });
  } catch (err) {
    return next(err);
  }
};

/**
 * Delete an owned item.
 */
export const deleteItem = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    if (item.owner.toString() !== req.userId) {
      return res.status(403).json({ message: 'You can only delete your own items' });
    }

    await Claim.deleteMany({ item: item._id });
    await item.deleteOne();
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
};
