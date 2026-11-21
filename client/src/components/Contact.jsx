import { useState } from 'react';
import { useApp } from '../context/AppContext';
import SectionTitle from './SectionTitle';
import { USE_API, postJson } from '../api';
import { tx } from '../extraTexts';

export default function Contact() {
  const { t, lang } = useApp();
  const x = (k) => tx(t, lang, k);
  const [form, setForm] = useState({ name: '', email: '', message: '', code: '' });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const [codeCheck, setCodeCheck] = useState('none');
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const err = {};
    if (!form.name.trim()) err.name = t('errName');
    if (!/^\S+@\S+\.\S+$/.test(form.email)) err.email = t('errEmail');
    if (form.message.trim().length < 10) err.message = t('errMessage');
    setErrors(err);
    setSent(false);
    setCodeCheck('none');
    if (Object.keys(err).length > 0) return;

    if (USE_API) {
      setBusy(true);
      try {
        const res = await postJson('/api/messages', form);
        if (!res.ok) throw new Error('failed');
        setCodeCheck(res.data?.codeCheck || 'none');
      } catch {
        setErrors({ message: t('sendFail') });
        setBusy(false);
        return;
      }
      setBusy(false);
    }
    setSent(true);
    setForm({ name: '', email: '', message: '', code: '' });
  };

  return (
    <section id="contact">
      <div className="container">
        <SectionTitle title={t('contactTitle')} sub={t('contactSub')} />
        <form className="contact-card glow-box" onSubmit={submit} noValidate>
          <div className="field">
            <label htmlFor="name">{t('formName')}</label>
            <input id="name" name="name" value={form.name} onChange={change} />
            {errors.name && <span className="err">{errors.name}</span>}
          </div>
          <div className="field">
            <label htmlFor="email">{t('formEmail')}</label>
            <input id="email" name="email" type="email" dir="ltr" value={form.email} onChange={change} />
            {errors.email && <span className="err">{errors.email}</span>}
          </div>
          {USE_API && (
            <div className="field">
              <label htmlFor="code">{x('formCode')}</label>
              <input id="code" name="code" dir="ltr" placeholder="FORGE-XXXXXX" autoComplete="off" value={form.code} onChange={change} />
              <small className="hint">{x('formCodeHint')}</small>
            </div>
          )}
          <div className="field">
            <label htmlFor="message">{t('formMessage')}</label>
            <textarea id="message" name="message" rows="5" value={form.message} onChange={change} />
            {errors.message && <span className="err">{errors.message}</span>}
          </div>
          <p className="privacy-note">{x('privacyNote')}</p>
          <button className="btn btn-primary" type="submit" disabled={busy}>{t('formSend')}</button>
          {sent && <p className="ok-msg">{t('formOk')}</p>}
          {sent && codeCheck === 'valid' && <p className="ok-msg">{x('codeValid')}</p>}
          {sent && codeCheck === 'not_found' && <p className="err">{x('codeNotFound')}</p>}
          {sent && codeCheck === 'wrong_email' && <p className="err">{x('codeWrongEmail')}</p>}
        </form>
      </div>
    </section>
  );
}
