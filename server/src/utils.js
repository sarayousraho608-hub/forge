// توحيد البريد: أحرف صغيرة، وفي gmail نحذف النقاط وما بعد +
export function emailKey(email) {
  const e = String(email).trim().toLowerCase();
  const [local, domain] = e.split('@');
  if (domain === 'gmail.com' || domain === 'googlemail.com') {
    return local.split('+')[0].replace(/\./g, '') + '@gmail.com';
  }
  return e;
}
