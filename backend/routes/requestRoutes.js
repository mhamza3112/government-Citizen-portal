const express = require('express');
const router = express.Router();
const requestController = require('../controllers/requestController');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { createRequestValidation } = require('../middleware/validation');

// Citizen-only routes
router.post('/', authenticateToken, requireRole('citizen'), createRequestValidation, requestController.createRequest);
router.get('/my', authenticateToken, requireRole('citizen'), requestController.getMyRequests);

// Shared route (Citizens can view their own, Admins can view any)
router.get('/:id', authenticateToken, requestController.getRequestById);

module.exports = router;
