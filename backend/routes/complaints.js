const express = require('express');
const db = require('../db');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Generate a random ID like ISS-XXX
const generateComplaintId = () => {
  return `ISS-${Math.floor(100 + Math.random() * 900)}`;
};

// @route   GET /api/complaints
// @desc    Get all complaints for logged in user (or all if admin)
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    let result;
    if (req.user.role === 'admin') {
      result = await db.query(
        'SELECT c.*, u.name as user_name FROM complaints c JOIN users u ON c.user_id = u.id ORDER BY c.created_at DESC'
      );
    } else {
      result = await db.query(
        'SELECT c.*, u.name as user_name FROM complaints c JOIN users u ON c.user_id = u.id WHERE c.user_id = ? ORDER BY c.created_at DESC',
        [req.user.id]
      );
    }
    res.json(result[0]);
  } catch (error) {
    console.error('Fetch complaints error:', error);
    res.status(500).json({ message: 'Server error fetching complaints' });
  }
});

// @route   POST /api/complaints
// @desc    Create a new complaint
// @access  Private
router.post('/', protect, async (req, res) => {
  const { title, description, category, priority } = req.body;
  const id = generateComplaintId();

  try {
    await db.query(
      'INSERT INTO complaints (id, title, description, category, priority, user_id) VALUES (?, ?, ?, ?, ?, ?)',
      [id, title, description, category, priority || 'Medium', req.user.id]
    );

    // Add to activity log
    await db.query(
      'INSERT INTO activity_logs (complaint_id, user_id, action) VALUES (?, ?, ?)',
      [id, req.user.id, 'Complaint created']
    );

    // ✅ FIXED: INSERT result mein row data nahi hota
    // Isliye naya complaint fresh fetch kiya with user_name
    const newComplaintResult = await db.query(
      'SELECT c.*, u.name as user_name FROM complaints c JOIN users u ON c.user_id = u.id WHERE c.id = ?',
      [id]
    );

    res.status(201).json(newComplaintResult[0][0]);
  } catch (error) {
    console.error('Create complaint error:', error);
    res.status(500).json({ message: 'Server error creating complaint' });
  }
});

// @route   PUT /api/complaints/:id/status
// @desc    Update complaint status
// @access  Private (Admin or Owner)
router.put('/:id/status', protect, async (req, res) => {
  const { status } = req.body;
  const { id } = req.params;

  try {
    // Check if complaint exists
    const complaintResult = await db.query('SELECT * FROM complaints WHERE id = ?', [id]);
    if (complaintResult[0].length === 0) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    const complaint = complaintResult[0][0];

    // Ensure authorized
    if (complaint.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this complaint' });
    }

    await db.query(
      'UPDATE complaints SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [status, id]
    );

    // Add to activity log
    await db.query(
      'INSERT INTO activity_logs (complaint_id, user_id, action) VALUES (?, ?, ?)',
      [id, req.user.id, `Status updated to ${status}`]
    );

    // ✅ FIXED: UPDATE result mein row data nahi hota (sirf OkPacket)
    // Isliye updated complaint fresh fetch kiya
    const updatedResult = await db.query('SELECT * FROM complaints WHERE id = ?', [id]);
    res.json(updatedResult[0][0]);
  } catch (error) {
    console.error('Update complaint status error:', error);
    res.status(500).json({ message: 'Server error updating complaint' });
  }
});

// @route   DELETE /api/complaints/:id
// @desc    Delete a complaint (Admin only)
// @access  Private/Admin
router.delete('/:id', protect, async (req, res) => {
  const { id } = req.params;
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized' });
  }
  try {
    await db.query('DELETE FROM activity_logs WHERE complaint_id = ?', [id]);
    await db.query('DELETE FROM complaints WHERE id = ?', [id]);
    res.json({ message: 'Complaint deleted', id });
  } catch (error) {
    console.error('Delete complaint error:', error);
    res.status(500).json({ message: 'Server error deleting complaint' });
  }
});

module.exports = router;