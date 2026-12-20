import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { createRoot } from 'react-dom/client';
import { CalendarDays, MapPin, Heart, ArrowDown, CheckCircle2, Church, PartyPopper, Users, Clock, Send } from 'lucide-react';
import './styles.css';

const WEDDING_DATE = new Date('2027-02-07T18:00:00+02:00');
const verse = 'Therefore a man shall leave his father and his mother and hold fast to his wife, and they shall become one flesh.';
const supabase = import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY ? createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY) : null;

function Countdown() {
  const getTime = () => {
    const diff = Math.max(0, WEDDING_DATE.getTime() - Date.now());
    return { days: Math.floor(diff / 86400000), hours: Math.floor(diff / 3600000) % 24, minutes: Math.floor(diff / 60000) % 60, seconds: Math.floor(diff / 1000) % 60 };
  };
  const [time, setTime] = useState(getTime);
  useEffect(() => { const timer = setInterval(() => setTime(getTime()), 1000); return () => clearInterval(timer); }, []);
  return <div className="countdown" aria-label="Countdown to the wedding">
    {Object.entries(time).map(([unit, value]) => <div className="count-item" key={unit}><strong>{String(value).padStart(2, '0')}</strong><span>{unit}</span></div>)}
  </div>;
}

function RSVP() {
  const [form, setForm] = useState({ name: '', phone: '', attending: 'yes', guests: '2', note: '' });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  async function submit(e) {
    e.preventDefault(); setError('');
    if (!form.name.trim() || !form.phone.trim()) { setError('Please enter your name and phone number.'); return; }
    if (!supabase) { setError('Reservations are not connected yet. Please try again later.'); return; }
    setSaving(true);
    const record = { name: form.name.trim(), phone: form.phone.trim(), attending: form.attending === 'yes', guests: form.attending === 'yes' ? Number(form.guests) : 0, note: form.note.trim() || null };
    const { error: saveError } = await supabase.from('wedding_rsvps').insert(record);
    if (saveError) { setSaving(false); setError('We could not save your reservation. Please try again. If the problem continues, the wedding RSVP database may not be configured yet.'); return; }
    // Do not request the inserted row back: public guests intentionally have no SELECT permission.
    // The Edge Function sends the notification to Michael's Gmail. The reservation remains saved if email delivery fails.
    const { error: emailError } = await supabase.functions.invoke('notify-wedding-rsvp', { body: record });
    setSaving(false);
    if (emailError) { setError('Your reservation was saved, but the email notification could not be sent. Please contact the couple.'); return; }
    setSubmitted(true);
  }
  return <section className="rsvp-section" id="rsvp">
    <div className="section-kicker">KINDLY REPLY</div><h2>Will you join us?</h2>
    <p className="section-copy">Your presence would mean the world to us. Please let us know if you can make it.</p>
    {submitted ? <div className="success"><CheckCircle2 size={34}/><h3>Thank you for replying!</h3><p>Your response has been received. We can’t wait to celebrate with you.</p><button className="outline-btn" onClick={() => { setSubmitted(false); setForm({ name: '', phone: '', attending: 'yes', guests: '2', note: '' }); }}>Submit another response</button></div> :
    <form className="rsvp-form" onSubmit={submit}>
      <label>Full name<input value={form.name} onChange={update('name')} placeholder="Your name" required /></label>
      <label>Phone number<input value={form.phone} onChange={update('phone')} placeholder="Your mobile number" inputMode="tel" required /></label>
      <fieldset><legend>Will you attend?</legend><label className="radio"><input type="radio" name="attending" value="yes" checked={form.attending === 'yes'} onChange={update('attending')}/> Joyfully accepts</label><label className="radio"><input type="radio" name="attending" value="no" checked={form.attending === 'no'} onChange={update('attending')}/> Regretfully declines</label></fieldset>
      {form.attending === 'yes' && <label>Number of people attending<select value={form.guests} onChange={update('guests')}>{[1,2,3,4,5,6,7,8,9,10].map(n => <option key={n} value={n}>{n} {n === 1 ? 'person' : 'people'}</option>)}</select></label>}
      <label>Message <span className="optional">(optional)</span><textarea value={form.note} onChange={update('note')} placeholder="Leave us a little message…" rows="3" /></label>
      {error && <p className="error">{error}</p>}<button className="submit-btn" type="submit" disabled={saving}><Send size={16}/> {saving ? 'Sending…' : 'Confirm Reservation'}</button>
      <p className="form-note">Your reservation will be sent securely to the couple.</p>
    </form>}
  </section>;
}

function App() {
  return <main>
    <nav className="nav"><a className="monogram" href="#top">M <span>&</span> M</a><a href="#details">THE DETAILS</a><a href="#rsvp" className="nav-rsvp">RSVP <Heart size={13}/></a></nav>
    <header className="hero" id="top">
      <div className="hero-copy"><div className="eyebrow"><span/> WITH JOY IN OUR HEARTS <span/></div><p className="intro">Together with our families,</p><h1>Michael <i>&</i><br/>Marian</h1><p className="hero-sub">invite you to celebrate the beginning of our forever</p><div className="hero-date">SUNDAY <b>·</b> FEBRUARY 7, 2027</div><a href="#details" className="discover">DISCOVER THE DAY <ArrowDown size={15}/></a></div>
      <div className="hero-art"><img src="/images/couple-illustration.webp" alt="Watercolor illustration of Michael and Marian in their wedding attire"/><span className="art-caption">A DAY TO REMEMBER · A LOVE TO LAST</span></div>
      <div className="hero-flower flower-one">✿</div><div className="hero-flower flower-two">✿</div>
    </header>
    <section className="verse-section"><div className="tiny-heart">♡</div><p>“{verse}”</p><span>GENESIS 2:24</span></section>
    <section className="count-section"><div className="section-kicker">COUNTING DOWN TO FOREVER</div><h2>Our day is almost here</h2><Countdown/></section>
    <section className="details-section" id="details"><div className="section-kicker">CELEBRATE WITH US</div><h2>The Wedding Day</h2><div className="details-grid">
      <article className="detail-card"><div className="detail-icon"><Church/></div><div className="section-kicker">THE CEREMONY</div><h3>Church Ceremony</h3><p>Church of the Virgin Mary<br/>and Saint Bishoy at the Cathedral</p><div className="detail-meta"><CalendarDays size={16}/> Sunday, February 7, 2027</div><div className="detail-meta"><Clock size={16}/> 6:00 PM</div></article>
      <article className="detail-card"><div className="detail-icon"><PartyPopper/></div><div className="section-kicker">THE CELEBRATION</div><h3>Wedding Reception</h3><p>Armor Officers House<br/>Tuana Hall</p><div className="detail-meta"><CalendarDays size={16}/> Sunday, February 7, 2027</div><div className="detail-meta"><MapPin size={16}/> Cairo, Egypt</div></article>
    </div></section>
    <section className="photo-section"><img src="/images/couple-night.webp" alt="Michael and Marian smiling together under the night sky"/><div className="photo-overlay"><span>CAN'T WAIT TO CELEBRATE</span><h2>With you<br/>by our side.</h2></div></section>
    <RSVP/>
    <footer><div className="footer-mark">M <i>&</i> M</div><p>With love, Michael & Marian</p><span>FEBRUARY 7, 2027 · SEE YOU THERE</span><div className="footer-heart">♡</div></footer>
  </main>;
}

createRoot(document.getElementById('root')).render(<App/>);
