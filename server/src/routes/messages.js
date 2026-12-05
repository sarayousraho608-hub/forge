import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import Message from '../models/Message.js';
import PrizeCode from '../models/PrizeCode.js';
import { emailKey } from '../utils.js';

const router = Router();
const limiter = rateLimit({ windowMs: 10 * 60 * 1000, limit: 5, standardHeaders: true, legacyHeaders: false });
const EMAIL_RE = /^\S+@\S+\.\S+$/;

router.post('/', limiter, async (req, res) => {
  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '').trim();
  const message = String(req.body?.message || '').trim();

  const code = String(req.body?.code || '').trim().toUpperCase();

  const errors = {};
  if (!name || name.length > 80) errors.name = 'invalid';
  if (!EMAIL_RE.test(email) || email.length > 120) errors.email = 'invalid';
  if (code.length > 30) errors.code = 'invalid';
  if (message.length < 10 || message.length > 2000) errors.message = 'invalid';
  if (Object.keys(errors).length) return res.status(400).json({ error: 'validation', fields: errors });

  // الكود اختياري: نتحقق أنه موجود في القائمة وأنه سُلِّم لنفس البريد (بعد التوحيد)
  let codeStatus = 'none';
  let prize = null;
  if (code) {
    const doc = await PrizeCode.findOne({ code }).lean();
    if (!doc) codeStatus = 'not_found';
    else if (!doc.claimedBy) codeStatus = 'unclaimed';
    else codeStatus = emailKey(doc.claimedBy) === emailKey(email) ? 'valid' : 'wrong_email';
    if (codeStatus === 'valid') prize = doc._id;
  }

  await Message.create({ name, email, message, code, codeStatus, prize, ip: req.ip });
  // للزائر: نوضّح السبب (غير موجود / لبريد آخر). التخمين محدود بـ 5 رسائل كل 10 دقائق
  res.status(201).json({ ok: true, codeCheck: codeStatus === 'unclaimed' ? 'not_found' : codeStatus });
});
export default router;
