const express = require('express');
const db = require('../db');
const { protect, admin } = require('../middleware/authMiddleware');

const router = express.Router();

// All routes require auth + admin role
router.use(protect, admin);

// ─── COMPLAINTS ────────────────────────────────────────────────

// GET /api/admin/complaints — all complaints with user info
router.get('/complaints', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT c.*, u.name as user_name, u.email as user_email
       FROM complaints c
       LEFT JOIN users u ON c.user_id = u.id
       ORDER BY c.created_at DESC`
    );
    res.json(result[0]);
  } catch (error) {
    console.error('Admin get complaints error:', error);
    res.status(500).json({ message: 'Server error fetching complaints' });
  }
});

// PUT /api/admin/complaint/:id — update complaint status
router.put('/complaint/:id', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const validStatuses = ['Floating', 'Stabilizing', 'Fixed'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: 'Invalid status value' });
  }

  try {
    const check = await db.query('SELECT * FROM complaints WHERE id = ?', [id]);
    if (check[0].length === 0) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    await db.query(
      'UPDATE complaints SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [status, id]
    );

    await db.query(
      'INSERT INTO activity_logs (complaint_id, user_id, action) VALUES (?, ?, ?)',
      [id, req.user.id, `Admin updated status to ${status}`]
    );

    const updated = await db.query(
      `SELECT c.*, u.name as user_name, u.email as user_email
       FROM complaints c LEFT JOIN users u ON c.user_id = u.id
       WHERE c.id = ?`,
      [id]
    );
    res.json(updated[0][0]);
  } catch (error) {
    console.error('Admin update complaint error:', error);
    res.status(500).json({ message: 'Server error updating complaint' });
  }
});

// DELETE /api/admin/complaint/:id — delete complaint
router.delete('/complaint/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const check = await db.query('SELECT * FROM complaints WHERE id = ?', [id]);
    if (check[0].length === 0) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Delete activity logs first (FK constraint)
    await db.query('DELETE FROM activity_logs WHERE complaint_id = ?', [id]);
    await db.query('DELETE FROM complaints WHERE id = ?', [id]);

    res.json({ message: 'Complaint deleted successfully', id });
  } catch (error) {
    console.error('Admin delete complaint error:', error);
    res.status(500).json({ message: 'Server error deleting complaint' });
  }
});

// ─── USERS ────────────────────────────────────────────────────

// GET /api/admin/users — all users
router.get('/users', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT u.id, u.name, u.email, u.role, u.created_at,
              COUNT(c.id) as complaint_count
       FROM users u
       LEFT JOIN complaints c ON c.user_id = u.id
       GROUP BY u.id
       ORDER BY u.created_at DESC`
    );
    res.json(result[0]);
  } catch (error) {
    console.error('Admin get users error:', error);
    res.status(500).json({ message: 'Server error fetching users' });
  }
});

// PUT /api/admin/users/:id/role — update user role
router.put('/users/:id/role', async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;

  if (!['user', 'admin'].includes(role)) {
    return res.status(400).json({ message: 'Invalid role' });
  }
  if (parseInt(id) === req.user.id) {
    return res.status(400).json({ message: 'Cannot change your own role' });
  }

  try {
    await db.query('UPDATE users SET role = ? WHERE id = ?', [role, id]);
    const result = await db.query(
      'SELECT id, name, email, role, created_at FROM users WHERE id = ?',
      [id]
    );
    if (result[0].length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(result[0][0]);
  } catch (error) {
    console.error('Admin update role error:', error);
    res.status(500).json({ message: 'Server error updating role' });
  }
});

// DELETE /api/admin/users/:id — delete user
router.delete('/users/:id', async (req, res) => {
  const { id } = req.params;
  if (parseInt(id) === req.user.id) {
    return res.status(400).json({ message: 'Cannot delete your own account' });
  }
  try {
    // Delete their activity logs and complaints first
    const complaints = await db.query('SELECT id FROM complaints WHERE user_id = ?', [id]);
    for (const c of complaints[0]) {
      await db.query('DELETE FROM activity_logs WHERE complaint_id = ?', [c.id]);
    }
    await db.query('DELETE FROM complaints WHERE user_id = ?', [id]);
    await db.query('DELETE FROM users WHERE id = ?', [id]);
    res.json({ message: 'User deleted successfully', id });
  } catch (error) {
    console.error('Admin delete user error:', error);
    res.status(500).json({ message: 'Server error deleting user' });
  }
});

// GET /api/admin/stats — dashboard stats for admin panel
router.get('/stats', async (req, res) => {
  try {
    const [totalComplaints] = await db.query('SELECT COUNT(*) as count FROM complaints');
    const [totalUsers] = await db.query('SELECT COUNT(*) as count FROM users');
    const [pendingComplaints] = await db.query(
      "SELECT COUNT(*) as count FROM complaints WHERE status IN ('Floating','Stabilizing')"
    );
    const [resolvedComplaints] = await db.query(
      "SELECT COUNT(*) as count FROM complaints WHERE status = 'Fixed'"
    );
    const [adminUsers] = await db.query("SELECT COUNT(*) as count FROM users WHERE role = 'admin'");
    const [recentUsers] = await db.query(
      'SELECT COUNT(*) as count FROM users WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)'
    );

    res.json({
      totalComplaints: parseInt(totalComplaints[0].count, 10),
      totalUsers: parseInt(totalUsers[0].count, 10),
      pendingComplaints: parseInt(pendingComplaints[0].count, 10),
      resolvedComplaints: parseInt(resolvedComplaints[0].count, 10),
      adminUsers: parseInt(adminUsers[0].count, 10),
      recentUsers: parseInt(recentUsers[0].count, 10),
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ message: 'Server error fetching stats' });
  }
});

module.exports = router;
