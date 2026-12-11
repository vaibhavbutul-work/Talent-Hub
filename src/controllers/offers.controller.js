const path = require('path');
const fs = require('fs');
const offersRepo = require('../repositories/offers.repository');

async function listMine(req, res, next) {
  try {
    if (!req.user.studentId) {
      return res.status(404).json({ error: 'Student profile not found' });
    }
    const offers = await offersRepo.findByStudentId(req.user.studentId);
    return res.status(200).json({ offers });
  } catch (err) {
    return next(err);
  }
}

async function downloadOffer(req, res, next) {
  try {
    const offerId = Number(req.params.id);
    if (!Number.isInteger(offerId) || offerId <= 0) {
      return res.status(400).json({ error: 'Invalid offer id' });
    }

    const offer = await offersRepo.findById(offerId);
    if (!offer) {
      return res.status(404).json({ error: 'Offer letter not found' });
    }

    const isOwner = req.user.role === 'student' && req.user.studentId === offer.student_id;
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: 'Forbidden: you do not own this offer letter' });
    }

    const resolvedPath = path.resolve(process.cwd(), offer.file_path);
    if (!fs.existsSync(resolvedPath)) {
      return res.status(404).json({ error: 'Offer letter file not found on disk' });
    }

    return res.download(resolvedPath, offer.filename);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listMine,
  downloadOffer,
};
