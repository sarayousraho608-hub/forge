import mongoose from 'mongoose';

export default mongoose.model('Message', new mongoose.Schema({
  name: { type: String, required: true, maxlength: 80 },
  email: { type: String, required: true, maxlength: 120 },
  message: { type: String, required: true, maxlength: 2000 },
  code: { type: String, default: '' },
  // none = لم يُدخل كوداً | valid = الكود موجود ومسجَّل بنفس البريد | wrong_email = موجود لكن لبريد آخر
  // unclaimed = موجود لكن لم يُسلَّم لأحد | not_found = غير موجود
  codeStatus: { type: String, enum: ['none', 'valid', 'wrong_email', 'unclaimed', 'not_found'], default: 'none' },
  prize: { type: mongoose.Schema.Types.ObjectId, ref: 'PrizeCode', default: null }, // ربط (ref) بالكود إن كان صحيحاً
  ip: String,
}, { timestamps: true }));
