const express = require('express');
const authenticate = require('../middleware/auth');
const requireRole = require('../middleware/roles');
const offersController = require('../controllers/offers.controller');

const router = express.Router();

router.get('/mine', authenticate, requireRole('student'), offersController.listMine);
router.get('/:id/download', authenticate, offersController.downloadOffer);

module.exports = router;
