import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const designs = [
  { id: 'royal', name: 'ملكي' },
  { id: 'floral', name: 'زهري' },
  { id: 'modern', name: 'عصري' },
  { id: 'night', name: 'ليلي' },
];
const defaults = {
  title: 'حفل زفافنا', names: 'محمد وآية', date: '2026-12-20', time: '19:30',
  place: 'قاعة الريان — الرياض', message: 'يسعدنا حضوركم ومشاركتنا فرحة العمر', design: 'royal',
};

function readSaved() {
  try { return { ...defaults, ...JSON.parse(localStorage.getItem('event-invitation') || '{}') }; }
  catch { return defaults; }
}

function App() {
  const [form, setForm] = React.useState(readSaved);
  const [now, setNow] = React.useState(Date.now());
  React.useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const change = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));
  const save = () => {
    localStorage.setItem('event-invitation', JSON.stringify(form));
    window.alert('تم حفظ الدعوة على هذا الجهاز.');
  };
  const text = `${form.title}\n${form.names}\n${form.message}\n${form.date} — ${form.time}\n${form.place}`;
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: form.title, text });
      else if (navigator.clipboard) { await navigator.clipboard.writeText(text); window.alert('تم نسخ تفاصيل الدعوة.'); }
      else window.prompt('انسخ تفاصيل الدعوة:', text);
    } catch (error) { if (error?.name !== 'AbortError') window.alert('تعذرت المشاركة؛ حاول مرة أخرى.'); }
  };
  const rsvp = () => window.open(`https://wa.me/?text=${encodeURIComponent(`أؤكد حضوري لـ${form.title} — ${form.names}`)}`, '_blank', 'noopener,noreferrer');
  const target = new Date(`${form.date}T${form.time || '00:00'}:00`).getTime();
  const secondsLeft = Math.max(0, Math.floor((target - now) / 1000));
  const timeParts = [
    [Math.floor(secondsLeft / 86400), 'يوم'],
    [Math.floor((secondsLeft % 86400) / 3600), 'ساعة'],
    [Math.floor((secondsLeft % 3600) / 60), 'دقيقة'],
    [secondsLeft % 60, 'ثانية'],
  ];
  const dateLabel = form.date
    ? new Date(`${form.date}T12:00:00`).toLocaleDateString('ar-SA', { day: 'numeric', month: 'long', year: 'numeric' })
    : 'أضف تاريخ المناسبة';

  return <main className="app-shell">
    <header className="topbar">
      <a className="brand" href="#home" aria-label="دعواتي - الرئيسية"><span className="brand-icon">✦</span> دعواتي</a>
      <div className="top-actions"><button className="button button-soft" onClick={share}>مشاركة الدعوة</button><button className="button button-dark" onClick={save}>حفظ التعديلات</button></div>
    </header>
    <div className="workspace" id="home">
      <aside className="editor" aria-label="محرر الدعوة">
        <div className="editor-heading"><span className="step">01</span><div><h1>صمّم دعوتك</h1><p>عدّل التفاصيل وشاهد النتيجة مباشرة</p></div></div>
        <label>عنوان المناسبة<input value={form.title} onChange={change('title')} placeholder="مثال: حفل زفافنا" /></label>
        <label>الأسماء<input value={form.names} onChange={change('names')} placeholder="أسماء أصحاب المناسبة" /></label>
        <div className="field-row"><label>التاريخ<input type="date" value={form.date} onChange={change('date')} /></label><label>الوقت<input type="time" value={form.time} onChange={change('time')} /></label></div>
        <label>المكان<input value={form.place} onChange={change('place')} placeholder="اسم القاعة والمدينة" /></label>
        <label>رسالة الدعوة<textarea value={form.message} onChange={change('message')} rows="3" placeholder="اكتب عبارة ترحيبية جميلة" /></label>
        <div className="design-heading"><span className="step">02</span><div><h2>اختر القالب</h2><p>اختر الأسلوب الأقرب لمناسبتك</p></div></div>
        <div className="design-grid">{designs.map((design) => <button key={design.id} className={`design-option ${design.id} ${form.design === design.id ? 'active' : ''}`} onClick={() => setForm((current) => ({ ...current, design: design.id }))} aria-pressed={form.design === design.id}><span>{design.name}</span></button>)}</div>
        <div className="privacy-note"><span>✓</span> تُحفظ بياناتك على جهازك فقط</div>
      </aside>
      <section className="preview-panel" aria-label="معاينة الدعوة">
        <div className="preview-label"><span className="live-dot" /> معاينة مباشرة</div>
        <article className={`invitation-card ${form.design}`}>
          <div className="card-frame"><div className="card-content">
            <span className="card-mark">✦</span><p className="invite-kicker">بكل حب وسرور ندعوكم</p>
            <h2>{form.title || 'عنوان المناسبة'}</h2><div className="ornament"><span>❧</span></div>
            <p className="invite-names">{form.names || 'الأسماء'}</p><p className="invite-message">{form.message || 'رسالة الدعوة تظهر هنا'}</p>
            <div className="event-details"><div><span>التاريخ</span><strong>{dateLabel}</strong></div><i /><div><span>الوقت</span><strong>{form.time || '—'}</strong></div></div>
            <div className="location"><span>⌖</span> {form.place || 'مكان المناسبة'}</div>
            <p className="countdown-title">الوقت المتبقي للمناسبة</p><div className="countdown">{timeParts.map(([value, unit]) => <div className="countdown-unit" key={unit}><strong>{String(value).padStart(2, '0')}</strong><span>{unit}</span></div>)}</div>
            <button className="rsvp-button" onClick={rsvp}>تأكيد الحضور عبر واتساب <span>↗</span></button>
          </div></div>
        </article>
        <p className="preview-footnote">ستظهر دعوتك بهذا الشكل عند مشاركتها</p>
      </section>
    </div>
  </main>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
