const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { updateStatusValidation } = require('../middleware/validation');

// All routes here are restricted to admin
router.use(authenticateToken, requireRole('admin'));

router.get('/requests', adminController.getAllRequests);
router.put('/requests/:id', updateStatusValidation, adminController.updateRequestStatus);
router.get('/users', adminController.getAllUsers);
router.get('/stats', adminController.getStats);

module.exports = router;
