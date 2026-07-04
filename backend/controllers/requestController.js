const db = require('../config/db');

const createRequest = async (req, res, next) => {
  const { title, description } = req.body;
  const userId = req.user.id;

  try {
    const result = await db.query(
      `INSERT INTO service_requests (user_id, title, description, status)
       VALUES ($1, $2, $3, 'pending')
       RETURNING id, user_id, title, description, status, created_at, updated_at`,
      [userId, title, description]
    );

    return res.status(201).json({
      success: true,
      message: 'Service request submitted successfully',
      data: {
        request: result.rows[0]
      }
    });
  } catch (error) {
    next(error);
  }
};

const getMyRequests = async (req, res, next) => {
  const userId = req.user.id;

  try {
    const result = await db.query(
      `SELECT id, title, description, status, created_at, updated_at 
       FROM service_requests 
       WHERE user_id = $1 
       ORDER BY created_at DESC`,
      [userId]
    );

    return res.status(200).json({
      success: true,
      message: 'My service requests retrieved successfully',
      data: {
        requests: result.rows[0] ? result.rows : []
      }
    });
  } catch (error) {
    next(error);
  }
};

const getRequestById = async (req, res, next) => {
  const requestId = req.params.id;
  const userId = req.user.id;
  const userRole = req.user.role;

  try {
    // Join with users table to get requester information (name, email)
    const result = await db.query(
      `SELECT sr.id, sr.user_id, sr.title, sr.description, sr.status, sr.created_at, sr.updated_at,
              u.name as requester_name, u.email as requester_email
       FROM service_requests sr
       JOIN users u ON sr.user_id = u.id
       WHERE sr.id = $1`,
      [requestId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Service request not found',
        data: {}
      });
    }

    const request = result.rows[0];

    // Access Control: Citizen can only view their own request. Admin can view any request.
    if (userRole !== 'admin' && request.user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not have permission to view this request',
        data: {}
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Service request details retrieved successfully',
      data: {
        request
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRequest,
  getMyRequests,
  getRequestById
};
