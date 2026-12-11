const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const offerRepo = require('../repositories/offer.repository');

const router = express.Router();

/**
 * Lists offer letters belonging to the authenticated student.
 */
router.get('/my', authenticate, authorize('student'), async (req, res) => {
  try {
    if (!req.user.studentId) {
      return res.status(404).json({ error: 'Student profile not found' });
    }
    const offers = await offerRepo.listByStudentId(req.user.studentId);
    return res.json({ offers });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to list offer letters' });
  }
});

/**
 * Issues a new offer letter (recruiter/admin only) with an unguessable random token.
 */
router.post('/', authenticate, authorize('recruiter', 'admin'), async (req, res) => {
  try {
    const { studentId, jobId, content } = req.body;
    if (!studentId || !jobId || !content) {
      return res.status(400).json({ error: 'studentId, jobId, and content are required' });
    }
    const offer = await offerRepo.createOfferLetter({
      studentId: Number(studentId),
      jobId: Number(jobId),
      content: String(content),
    });
    return res.status(201).json({ offer });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to issue offer letter' });
  }
});

/**
 * Downloads an offer letter by unguessable token with strict ownership verification.
 */
router.get('/:token/download', authenticate, async (req, res) => {
  try {
    const { token } = req.params;
    if (!token || !/^[a-f0-9]{48}$/i.test(token)) {
      return res.status(400).json({ error: 'Invalid offer token format' });
    }

    const offer = await offerRepo.findByToken(token);
    if (!offer) {
      return res.status(404).json({ error: 'Offer letter not found' });
    }

    const isOwner = req.user.role === 'student' && req.user.studentId === offer.student_id;
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: 'Forbidden: you do not own this offer letter' });
    }

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${offer.filename}"`);
    return res.send(offer.content);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to download offer letter' });
  }
});

module.exports = router;
