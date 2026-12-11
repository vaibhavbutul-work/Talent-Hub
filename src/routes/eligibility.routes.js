const express = require('express');
const authenticate = require('../middleware/auth');
const eligibilityController = require('../controllers/eligibility.controller');

const router = express.Router();

router.get('/:studentId/:jobId', authenticate, eligibilityController.check);

module.exports = router;
