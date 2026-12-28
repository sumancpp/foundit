import Claim from '../models/Claim.js';
import Item from '../models/Item.js';

/**
 * Create a claim on an open item that the authenticated user does not own.
 */
export const createClaim = async (req, res, next) => {
  try {
    const { message } = req.body ?? {};
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    if (item.owner.toString() === req.userId) {
      return res.status(403).json({ message: 'You cannot claim your own item' });
    }

    if (item.status === 'returned') {
      return res.status(409).json({ message: 'This item has already been returned' });
    }

    const claim = await Claim.create({
      item: item._id,
      claimant: req.userId,
      message,
    });

    return res.status(201).json({ claim });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'You have already claimed this item' });
    }
    return next(err);
  }
};

/**
 * List received or sent claims for the authenticated user.
 * Emails are exposed only when claim status is 'approved'.
 */
export const listClaims = async (req, res, next) => {
  try {
    const { box } = req.query;

    if (box === 'sent') {
      const docs = await Claim.find({ claimant: req.userId })
        .sort({ createdAt: -1 })
        .populate({
          path: 'item',
          populate: { path: 'owner', select: 'name email' },
        })
        .populate('claimant', 'name');

      const claims = docs.map((doc) => {
        const obj = doc.toObject();
        if (obj.status !== 'approved' && obj.item?.owner) {
          delete obj.item.owner.email;
        }
        return obj;
      });

      return res.status(200).json({ claims });
    }

    const myItemIds = await Item.find({ owner: req.userId }).distinct('_id');
    const docs = await Claim.find({ item: { $in: myItemIds } })
      .sort({ createdAt: -1 })
      .populate({
        path: 'item',
        populate: { path: 'owner', select: 'name' },
      })
      .populate('claimant', 'name email');

    const claims = docs.map((doc) => {
      const obj = doc.toObject();
      if (obj.status !== 'approved' && obj.claimant) {
        delete obj.claimant.email;
      }
      return obj;
    });

    return res.status(200).json({ claims });
  } catch (err) {
    return next(err);
  }
};

/**
 * Approve or reject a claim (item owner only).
 * Approving marks the item as returned and rejects other pending claims.
 */
export const updateClaim = async (req, res, next) => {
  try {
    const { status } = req.body ?? {};
    if (status !== 'approved' && status !== 'rejected') {
      return res.status(400).json({ message: 'Status must be approved or rejected' });
    }

    const claim = await Claim.findById(req.params.id).populate('item');
    if (!claim) {
      return res.status(404).json({ message: 'Claim not found' });
    }

    if (!claim.item || claim.item.owner.toString() !== req.userId) {
      return res.status(403).json({ message: 'Only the item owner can review claims' });
    }

    claim.status = status;
    await claim.save();

    if (status === 'approved') {
      await Item.findByIdAndUpdate(claim.item._id, { status: 'returned' });
      claim.item.status = 'returned';
      await Claim.updateMany(
        {
          item: claim.item._id,
          _id: { $ne: claim._id },
          status: 'pending',
        },
        { status: 'rejected' }
      );
    }

    await claim.populate('claimant', status === 'approved' ? 'name email' : 'name');

    return res.status(200).json({ claim });
  } catch (err) {
    return next(err);
  }
};
