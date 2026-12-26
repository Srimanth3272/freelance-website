const express = require('express');
const bcrypt = require('bcryptjs');
const { getDb } = require('../db');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate, requireRole('admin'));

function safeParseArray(value, fallback = []) {
  if (Array.isArray(value)) return value;
  try {
    const parsed = JSON.parse(value || '[]');
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function formatWorker(w) {
  return {
    ...w,
    skills: safeParseArray(w.skills, []),
    languages: safeParseArray(w.languages, ['English']),
    verified: !!w.verified,
    available: !!w.available,
    reviews: w.reviews_count || 0,
    completedJobs: w.completed_jobs || 0,
    priceRange: { min: w.price_min, max: w.price_max, unit: w.price_unit },
    location: { lat: w.lat, lng: w.lng, area: w.area, city: w.city },
    createdAt: w.created_at,
  };
}

function formatApplication(a) {
  const { password: _, ...safe } = a;
  return {
    ...safe,
    skills: safeParseArray(a.skills, []),
    languages: safeParseArray(a.languages, ['English']),
    photoUrl: a.photo_url || null,
    idProofType: a.id_proof_type,
    idProofNumber: a.id_proof_number,
    idProofFile: a.id_proof_file || null,
    rejectionReason: a.rejection_reason || '',
    priceRange: { min: a.price_min, max: a.price_max, unit: a.price_unit },
    submittedAt: a.created_at,
  };
}

// GET /api/admin/stats
router.get('/stats', (req, res) => {
  try {
    const db = getDb();
    const totalWorkers = db.queryOne('SELECT COUNT(*) as count FROM workers')?.count || 0;
    const verifiedWorkers = db.queryOne('SELECT COUNT(*) as count FROM workers WHERE verified = 1')?.count || 0;
    const pendingApps = db.queryOne("SELECT COUNT(*) as count FROM worker_applications WHERE status = 'pending'")?.count || 0;
    const totalBookings = db.queryOne('SELECT COUNT(*) as count FROM bookings')?.count || 0;
    const totalRevenue = db.queryOne("SELECT COALESCE(SUM(estimated_price), 0) as total FROM bookings WHERE status = 'completed'")?.total || 0;
    const totalUsers = db.queryOne("SELECT COUNT(*) as count FROM users WHERE role = 'customer'")?.count || 0;
    const activeWorkers = db.queryOne("SELECT COUNT(*) as count FROM workers WHERE available = 1 AND status = 'active'")?.count || 0;

    res.json({ stats: { totalWorkers, verifiedWorkers, pendingApps, totalBookings, totalRevenue, totalUsers, activeWorkers } });
  } catch (err) {
    console.error('Admin stats error:', err);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// GET /api/admin/workers
router.get('/workers', (req, res) => {
  try {
    const db = getDb();
    const { search, category } = req.query;
    let query = 'SELECT * FROM workers WHERE 1=1';
    const params = [];

    if (search) { query += ' AND (name LIKE ? OR email LIKE ?)'; const s = `%${search}%`; params.push(s, s); }
    if (category) { query += ' AND category = ?'; params.push(category); }
    query += ' ORDER BY created_at DESC';

    const workers = db.queryAll(query, params).map(formatWorker);
    res.json({ workers });
  } catch (err) {
    console.error('Admin list workers error:', err);
    res.status(500).json({ error: 'Failed to fetch workers' });
  }
});

// POST /api/admin/workers
router.post('/workers', (req, res) => {
  try {
    const {
      name, phone, email, category, skills, experience, bio,
      price_min, price_max, price_unit, area, city, languages, avatar,
      verified, id_proof_type, id_proof_number, id_proof_file,
    } = req.body;
    if (!name || !category) return res.status(400).json({ error: 'Name and category required' });

    const isVerified = verified === true || verified === 1 ? 1 : 0;
    const db = getDb();
    const result = db.run(
      'INSERT INTO workers (name, phone, email, category, skills, experience, bio, price_min, price_max, price_unit, area, city, languages, avatar, verified, id_proof_type, id_proof_number, id_proof_file) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
      [
        name, phone || '', email || '', category, JSON.stringify(skills || []), experience || 0, bio || '',
        price_min || 300, price_max || 800, price_unit || 'per hour', area || '', city || 'Hyderabad',
        JSON.stringify(languages || ['English']), avatar || null, isVerified,
        id_proof_type || null, id_proof_number || null, id_proof_file || null,
      ]
    );

    // Try to fetch by lastInsertRowid, fall back to most recent matching worker
    let worker = db.queryOne('SELECT * FROM workers WHERE id = ?', [result.lastInsertRowid]);
    if (!worker) {
      worker = db.queryOne('SELECT * FROM workers WHERE name = ? AND category = ? ORDER BY id DESC LIMIT 1', [name, category]);
    }
    if (!worker) {
      return res.status(201).json({
        worker: formatWorker({
          id: result.lastInsertRowid, name, phone: phone || '', email: email || '', category,
          skills: skills || [], languages: languages || ['English'], experience: experience || 0,
          verified: isVerified, available: 1, rating: 0, reviews_count: 0, completed_jobs: 0,
          bio: bio || '', price_min: price_min || 300, price_max: price_max || 800, price_unit: price_unit || 'per hour',
          area: area || '', city: city || 'Hyderabad', lat: 17.3850, lng: 78.4867, avatar: avatar || null,
          id_proof_type: id_proof_type || null, id_proof_number: id_proof_number || null, id_proof_file: id_proof_file || null,
          created_at: new Date().toISOString(),
        }),
      });
    }
    res.status(201).json({ worker: formatWorker(worker) });
  } catch (err) {
    console.error('Admin add worker error:', err);
    res.status(500).json({ error: 'Failed to add worker' });
  }
});

// PUT /api/admin/workers/:id
router.put('/workers/:id', (req, res) => {
  try {
    const db = getDb();
    const worker = db.queryOne('SELECT * FROM workers WHERE id = ?', [req.params.id]);
    if (!worker) return res.status(404).json({ error: 'Worker not found' });

    const {
      name, phone, email, category, skills, experience, bio,
      price_min, price_max, price_unit, area, city, languages,
      available, verified, status, avatar, id_proof_type, id_proof_number, id_proof_file,
    } = req.body;

    db.run(
      `UPDATE workers SET
        name = COALESCE(?, name),
        phone = COALESCE(?, phone),
        email = COALESCE(?, email),
        category = COALESCE(?, category),
        skills = COALESCE(?, skills),
        experience = COALESCE(?, experience),
        bio = COALESCE(?, bio),
        price_min = COALESCE(?, price_min),
        price_max = COALESCE(?, price_max),
        price_unit = COALESCE(?, price_unit),
        area = COALESCE(?, area),
        city = COALESCE(?, city),
        languages = COALESCE(?, languages),
        available = COALESCE(?, available),
        verified = COALESCE(?, verified),
        status = COALESCE(?, status),
        avatar = COALESCE(?, avatar),
        id_proof_type = COALESCE(?, id_proof_type),
        id_proof_number = COALESCE(?, id_proof_number),
        id_proof_file = COALESCE(?, id_proof_file),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?`,
      [
        name !== undefined ? name : null,
        phone !== undefined ? phone : null,
        email !== undefined ? email : null,
        category !== undefined ? category : null,
        skills !== undefined ? JSON.stringify(skills) : null,
        experience !== undefined && experience !== null ? experience : null,
        bio !== undefined ? bio : null,
        price_min !== undefined && price_min !== null ? price_min : null,
        price_max !== undefined && price_max !== null ? price_max : null,
        price_unit !== undefined ? price_unit : null,
        area !== undefined ? area : null,
        city !== undefined ? city : null,
        languages !== undefined ? JSON.stringify(languages) : null,
        available !== undefined && available !== null ? (available ? 1 : 0) : null,
        verified !== undefined && verified !== null ? (verified ? 1 : 0) : null,
        status !== undefined ? status : null,
        avatar !== undefined ? avatar : null,
        id_proof_type !== undefined ? id_proof_type : null,
        id_proof_number !== undefined ? id_proof_number : null,
        id_proof_file !== undefined ? id_proof_file : null,
        req.params.id,
      ]
    );

    const updated = db.queryOne('SELECT * FROM workers WHERE id = ?', [req.params.id]);
    res.json({ worker: formatWorker(updated) });
  } catch (err) {
    console.error('Admin update worker error:', err);
    res.status(500).json({ error: 'Failed to update worker' });
  }
});

// DELETE /api/admin/workers/:id
router.delete('/workers/:id', (req, res) => {
  try {
    const db = getDb();
    const worker = db.queryOne('SELECT * FROM workers WHERE id = ?', [req.params.id]);
    if (!worker) return res.status(404).json({ error: 'Worker not found' });
    db.run('DELETE FROM workers WHERE id = ?', [req.params.id]);
    res.json({ message: 'Worker deleted successfully' });
  } catch (err) {
    console.error('Admin delete worker error:', err);
    res.status(500).json({ error: 'Failed to delete worker' });
  }
});

// GET /api/admin/applications
router.get('/applications', (req, res) => {
  try {
    const db = getDb();
    const { status } = req.query;
    let query = 'SELECT * FROM worker_applications';
    const params = [];
    if (status) { query += ' WHERE status = ?'; params.push(status); }
    query += ' ORDER BY created_at DESC';

    const applications = db.queryAll(query, params).map(formatApplication);
    res.json({ applications });
  } catch (err) {
    console.error('Admin list applications error:', err);
    res.status(500).json({ error: 'Failed to fetch applications' });
  }
});

// PUT /api/admin/applications/:id/approve
router.put('/applications/:id/approve', (req, res) => {
  try {
    const db = getDb();
    const app = db.queryOne('SELECT * FROM worker_applications WHERE id = ?', [req.params.id]);
    if (!app) return res.status(404).json({ error: 'Application not found' });
    if (app.status !== 'pending') return res.status(400).json({ error: 'Already processed' });

    let userId;
    const existingUser = db.queryOne('SELECT id FROM users WHERE email = ?', [app.email]);
    if (existingUser) {
      userId = existingUser.id;
      db.run("UPDATE users SET role = 'worker' WHERE id = ?", [userId]);
    } else {
      const result = db.run('INSERT INTO users (name, email, phone, password, role) VALUES (?,?,?,?,?)', [app.name, app.email, app.phone, app.password, 'worker']);
      userId = result.lastInsertRowid;
    }

    const insertRes = db.run(
      'INSERT INTO workers (user_id, name, phone, email, category, skills, experience, bio, price_min, price_max, price_unit, area, city, languages, avatar, verified, id_proof_type, id_proof_number, id_proof_file) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1,?,?,?)',
      [userId, app.name, app.phone, app.email, app.category, app.skills, app.experience, app.bio, app.price_min, app.price_max, app.price_unit, app.area, app.city, app.languages, app.photo_url, app.id_proof_type, app.id_proof_number, app.id_proof_file || null]
    );

    db.run("UPDATE worker_applications SET status = 'approved', reviewed_at = CURRENT_TIMESTAMP WHERE id = ?", [req.params.id]);
    const createdWorker = db.queryOne('SELECT * FROM workers WHERE id = ?', [insertRes.lastInsertRowid])
      || db.queryOne('SELECT * FROM workers WHERE user_id = ? ORDER BY id DESC LIMIT 1', [userId]);
    res.json({
      message: 'Application approved and worker verified.',
      worker: createdWorker ? formatWorker(createdWorker) : null,
    });
  } catch (err) {
    console.error('Approve application error:', err);
    res.status(500).json({ error: 'Failed to approve application' });
  }
});

// PUT /api/admin/applications/:id/reject
router.put('/applications/:id/reject', (req, res) => {
  try {
    const { reason } = req.body;
    const db = getDb();
    const app = db.queryOne('SELECT * FROM worker_applications WHERE id = ?', [req.params.id]);
    if (!app) return res.status(404).json({ error: 'Application not found' });
    if (app.status !== 'pending') return res.status(400).json({ error: 'Already processed' });

    db.run("UPDATE worker_applications SET status = 'rejected', rejection_reason = ?, reviewed_at = CURRENT_TIMESTAMP WHERE id = ?", [reason||'', req.params.id]);
    res.json({ message: 'Application rejected' });
  } catch (err) {
    console.error('Reject application error:', err);
    res.status(500).json({ error: 'Failed to reject application' });
  }
});

// GET /api/admin/bookings
router.get('/bookings', (req, res) => {
  try {
    const db = getDb();
    const bookings = db.queryAll('SELECT b.*, w.name as worker_name, w.category, u.name as customer_name FROM bookings b JOIN workers w ON b.worker_id = w.id JOIN users u ON b.customer_id = u.id ORDER BY b.created_at DESC');
    res.json({ bookings });
  } catch (err) {
    console.error('Admin list bookings error:', err);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

module.exports = router;
