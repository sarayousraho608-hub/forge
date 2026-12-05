import { Router } from 'express';
import adminAuth from '../middleware/adminAuth.js';
import Claim from '../models/Claim.js';
import Message from '../models/Message.js';
import PrizeCode from '../models/PrizeCode.js';
import Setting from '../models/Setting.js';
import Project from '../models/Project.js';
import Skill from '../models/Skill.js';
import mongoose from 'mongoose';
import { clearCache } from '../middleware/cache.js';
import { clearSiteContext } from '../services/siteContext.js';

const router = Router();
router.use(adminAuth);

// ملخص سريع
router.get('/summary', async (_req, res) => {
  const [accepted, rejected, remaining, messages] = await Promise.all([
    Claim.countDocuments({ status: 'accepted' }),
    Claim.countDocuments({ status: 'rejected' }),
    PrizeCode.countDocuments({ claimedBy: null }),
    Message.countDocuments(),
  ]);
  res.json({ accepted, rejected, remaining, messages });
});

// التحقق من كود: هل هو من قائمة الأكواد المولَّدة؟ ولمن أُعطي؟  GET /api/admin/verify/FORGE-ABC123
router.get('/verify/:code', async (req, res) => {
  const code = String(req.params.code || '').trim().toUpperCase();
  const p = await PrizeCode.findOne({ code }).lean();
  if (!p) return res.json({ valid: false });
  res.json({ valid: true, claimed: Boolean(p.claimedBy), claimedBy: p.claimedBy, claimedAt: p.claimedAt });
});

// الطلبات: ?status=accepted أو rejected
router.get('/claims', async (req, res) => {
  const filter = ['accepted', 'rejected'].includes(req.query.status) ? { status: req.query.status } : {};
  res.json(await Claim.find(filter).populate('prize', 'code claimedAt').sort({ createdAt: -1 }).limit(500));
});

router.get('/messages', async (_req, res) => {
  res.json(await Message.find().populate('prize', 'code claimedBy').sort({ createdAt: -1 }).limit(200));
});

// تغيير الإتاحة: { "available": false }
router.put('/settings', async (req, res) => {
  if (typeof req.body?.available !== 'boolean') return res.status(400).json({ error: 'available must be boolean' });
  await Setting.findOneAndUpdate({ key: 'available' }, { value: req.body.available }, { upsert: true });
  clearCache('/api/settings');
  res.json({ available: req.body.available });
});


// CRUD كامل للمشاريع والمهارات (للمشرفة فقط).
// كل تعديل يمسح الكاش (الخلفي) وذاكرة المساعد، فلا يرى الزائر بيانات قديمة.
function crud(path, Model) {
  const refresh = () => { clearCache(`/api/${path}`); clearSiteContext(); };
  const bad = (id) => !mongoose.isValidObjectId(id);

  router.post(`/${path}`, async (req, res) => {
    const doc = await Model.create(req.body);   // 201 Created
    refresh();
    res.status(201).json(doc);
  });

  router.put(`/${path}/:id`, async (req, res) => {
    if (bad(req.params.id)) return res.status(404).json({ error: 'not_found' });
    const doc = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!doc) return res.status(404).json({ error: 'not_found' });
    refresh();
    res.json(doc);                              // 200 OK
  });

  router.delete(`/${path}/:id`, async (req, res) => {
    if (bad(req.params.id)) return res.status(404).json({ error: 'not_found' });
    const doc = await Model.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ error: 'not_found' });
    refresh();
    res.sendStatus(204);                        // 204 No Content
  });
}
crud('projects', Project);
crud('skills', Skill);

// مسح كل الكاش (بعد تعديل المحتوى يدوياً في القاعدة)
router.post('/cache/clear', (_req, res) => {
  clearCache();
  clearSiteContext();
  res.json({ ok: true });
});

export default router;
