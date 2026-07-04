const db = require('../config/db');

const getAllRequests = async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT sr.id, sr.user_id, sr.title, sr.description, sr.status, sr.created_at, sr.updated_at,
              u.name as requester_name, u.email as requester_email
       FROM service_requests sr
       JOIN users u ON sr.user_id = u.id
       ORDER BY sr.created_at DESC`
    );

    return res.status(200).json({
      success: true,
      message: 'All service requests retrieved successfully',
      data: {
        requests: result.rows
      }
    });
  } catch (error) {
    next(error);
  }
};

const updateRequestStatus = async (req, res, next) => {
  const requestId = req.params.id;
  const { status } = req.body;

  try {
    // Check if request exists
    const checkRequest = await db.query('SELECT id FROM service_requests WHERE id = $1', [requestId]);
    if (checkRequest.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Service request not found',
        data: {}
      });
    }

    // Update status and updated_at timestamp
    const result = await db.query(
      `UPDATE service_requests 
       SET status = $1, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $2 
       RETURNING id, user_id, title, description, status, created_at, updated_at`,
      [status, requestId]
    );

    return res.status(200).json({
      success: true,
      message: `Service request status updated to '${status}' successfully`,
      data: {
        request: result.rows[0]
      }
    });
  } catch (error) {
    next(error);
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT id, name, email, role, created_at 
       FROM users 
       ORDER BY created_at DESC`
    );

    return res.status(200).json({
      success: true,
      message: 'All registered users retrieved successfully',
      data: {
        users: result.rows
      }
    });
  } catch (error) {
    next(error);
  }
};

const getStats = async (req, res, next) => {
  try {
    // Run aggregates in parallel using Promise.all
    const [requestStats, userStats] = await Promise.all([
      db.query(`
        SELECT 
          COUNT(*) as total,
          COUNT(*) FILTER (WHERE status = 'pending') as pending,
          COUNT(*) FILTER (WHERE status = 'in-progress') as in_progress,
          COUNT(*) FILTER (WHERE status = 'approved') as approved,
          COUNT(*) FILTER (WHERE status = 'rejected') as rejected
        FROM service_requests
      `),
      db.query(`
        SELECT 
          COUNT(*) as total,
          COUNT(*) FILTER (WHERE role = 'citizen') as citizens,
          COUNT(*) FILTER (WHERE role = 'admin') as admins
        FROM users
      `)
    ]);

    const reqCounts = requestStats.rows[0];
    const userCounts = userStats.rows[0];

    const stats = {
      requests: {
        total: parseInt(reqCounts.total, 10),
        pending: parseInt(reqCounts.pending, 10),
        inProgress: parseInt(reqCounts.in_progress, 10),
        approved: parseInt(reqCounts.approved, 10),
        rejected: parseInt(reqCounts.rejected, 10)
      },
      users: {
        total: parseInt(userCounts.total, 10),
        citizens: parseInt(userCounts.citizens, 10),
        admins: parseInt(userCounts.admins, 10)
      }
    };

    return res.status(200).json({
      success: true,
      message: 'Portal statistics compiled successfully',
      data: {
        stats
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllRequests,
  updateRequestStatus,
  getAllUsers,
  getStats
};
