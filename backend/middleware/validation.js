const { body, validationResult } = require('express-validator');

// Helper to run validations and return format errors
const validate = (validations) => {
  return async (req, res, next) => {
    // Run all validations
    await Promise.all(validations.map((validation) => validation.run(req)));

    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }

    // Standardize validation errors response format
    const formattedErrors = errors.array().map(err => ({
      field: err.path,
      message: err.msg
    }));

    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      data: { errors: formattedErrors }
    });
  };
};

// Register validation rules
const registerValidation = validate([
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').trim().isEmail().withMessage('Please provide a valid email address'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('role')
    .optional()
    .isIn(['citizen', 'admin'])
    .withMessage('Role must be either citizen or admin')
]);

// Login validation rules
const loginValidation = validate([
  body('email').trim().isEmail().withMessage('Please provide a valid email address'),
  body('password').notEmpty().withMessage('Password is required')
]);

// Create Service Request validation rules
const createRequestValidation = validate([
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Service request title is required')
    .isLength({ max: 150 })
    .withMessage('Title cannot exceed 150 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Service request description is required')
]);

// Update Service Request Status validation rules
const updateStatusValidation = validate([
  body('status')
    .trim()
    .isIn(['pending', 'in-progress', 'approved', 'rejected'])
    .withMessage('Status must be pending, in-progress, approved, or rejected')
]);

module.exports = {
  registerValidation,
  loginValidation,
  createRequestValidation,
  updateStatusValidation
};
