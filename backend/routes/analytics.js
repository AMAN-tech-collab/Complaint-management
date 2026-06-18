const express = require('express');
const db = require('../db');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// @route   GET /api/analytics
// @desc    Get dashboard analytics
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    let baseQuery = '';
    let params = [];

    if (req.user.role === 'admin') {
      baseQuery = 'FROM complaints';
    } else {
      baseQuery = 'FROM complaints WHERE user_id = ?';
      params = [req.user.id];
    }

    // 1. Total Complaints
    const totalResult = await db.query(`SELECT COUNT(*) as count ${baseQuery}`, params);
    // ✅ FIXED: was 'totalresult' (lowercase r)
    const totalComplaints = parseInt(totalResult[0][0].count, 10);

    // 2. Resolved Complaints (Status = Fixed)
    let resolvedQuery = `SELECT COUNT(*) as count FROM complaints WHERE status = 'Fixed'`;
    if (req.user.role !== 'admin') {
      resolvedQuery += ` AND user_id = ?`;
    }
    const resolvedResult = await db.query(resolvedQuery, params);
    // ✅ FIXED: was 'resolvedresult' (lowercase r)
    const resolvedComplaints = parseInt(resolvedResult[0][0].count, 10);

    // 3. Pending Complaints (Status = Floating or Stabilizing)
    let pendingQuery = `SELECT COUNT(*) as count FROM complaints WHERE status IN ('Floating', 'Stabilizing')`;
    if (req.user.role !== 'admin') {
      pendingQuery += ` AND user_id = ?`;
    }
    const pendingResult = await db.query(pendingQuery, params);
    const pendingComplaints = parseInt(pendingResult[0][0].count, 10);

    // 4. Activity Over Time (Group by month)
    let timeQuery = `
      SELECT DATE_FORMAT(created_at, '%b') as name, COUNT(*) as Complaints
      ${baseQuery}
      GROUP BY DATE_FORMAT(created_at, '%b'), MONTH(created_at)
      ORDER BY MONTH(created_at)
    `;
    const timeResult = await db.query(timeQuery, params);

    let activityData = timeResult[0];
    if (activityData.length === 0) {
      activityData = [
        { name: 'Jan', Complaints: 0 },
        { name: 'Feb', Complaints: 0 },
        { name: 'Mar', Complaints: 0 },
        { name: 'Apr', Complaints: 0 },
      ];
    }

    res.json({
      total: totalComplaints,
      resolved: resolvedComplaints,
      pending: pendingComplaints,
      chartData: activityData
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ message: 'Server error fetching analytics' });
  }
});

module.exports = router;