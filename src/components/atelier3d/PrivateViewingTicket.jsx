// src/components/atelier3d/PrivateViewingTicket.jsx
// Two-column perforated Private Viewing & Diamond Hold Ticket Modal

import React, { useState } from 'react';
import { X, CalendarPlus, MessageCircle, Check } from 'lucide-react';
import BrandLogo from '../ui/BrandLogo';
import { buildWhatsAppUrl, SHOWROOM_ADDRESS } from '../../utils/whatsapp';
import './PrivateViewingTicket.css';

const OCCASIONS = [
  'Engagement',
  'Bridal',
  'Anniversary',
  '1-of-1 Preview',
  'Bespoke',
  'Gifting',
];

const TIME_SLOTS = ['11:30', '13:00', '15:30', '17:30', '19:00'];

function downloadIcsFile({ refCode, pieceName, zoneName, dateStr, timeStr, name }) {
  const cleanDate = dateStr.replace(/-/g, '');
  const [hh, mm] = timeStr.split(':');
  const start = `${cleanDate}T${hh}${mm}00`;
  const endHour = String(Number(hh) + 1).padStart(2, '0');
  const end = `${cleanDate}T${endHour}${mm}00`;

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Carats by Grace//3D Atelier//EN',
    'BEGIN:VEVENT',
    `UID:${refCode}@caratsbygrace.com`,
    `DTSTAMP:${cleanDate}T090000Z`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:Carats by Grace Private Viewing — ${pieceName}`,
    `DESCRIPTION:Reference: ${refCode}\\nGuest: ${name}\\nSalon Zone: ${zoneName}\\nIncludes IGI Loupe Inspection & Private Diamond Consultation.`,
    `LOCATION:Carats by Grace Flagship Atelier, ${SHOWROOM_ADDRESS}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `CaratsByGrace-${refCode}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function PrivateViewingTicket({
  open,
  showcase,
  bookingPrefs,
  onUpdatePrefs,
  onClose,
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [occasion, setOccasion] = useState('Engagement');
  const [note, setNote] = useState('');
  const [confirmedRef, setConfirmedRef] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  if (!open || !showcase) return null;

  const { product, zone } = showcase;

  const handleConfirm = (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setErrorMsg('Please enter your name and contact number to reserve your viewing.');
      return;
    }
    setErrorMsg('');
    const refCode = `CBG-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const record = {
      refCode,
      productId: product.id,
      itemNo: product.itemNo,
      productName: product.name,
      zoneName: zone.name,
      date: bookingPrefs.date,
      time: bookingPrefs.time,
      guests: bookingPrefs.guests,
      name: name.trim(),
      phone: phone.trim(),
      occasion,
      note: note.trim(),
      createdAt: new Date().toISOString(),
    };

    try {
      const existing = JSON.parse(localStorage.getItem('cbg_atelier_viewings') || '[]');
      localStorage.setItem('cbg_atelier_viewings', JSON.stringify([record, ...existing]));
    } catch {
      // Ignore storage quota issues
    }
    setConfirmedRef(record);
  };

  const resetAndClose = () => {
    setConfirmedRef(null);
    setErrorMsg('');
    onClose();
  };

  const whatsappConfirmUrl = buildWhatsAppUrl({
    type: product.isOneOfOne ? 'exclusive' : 'order',
    product,
    customMessage: confirmedRef
      ? `Hello Carats by Grace! I have booked a Private Atelier Viewing (${confirmedRef.refCode}).\n\nPiece: ${product.name}\nItem No: ${product.itemNo || product.id}\nHUID: ${product.huid || 'Verified'}\nZone: ${zone.name}\nDate & Time: ${confirmedRef.date} at ${confirmedRef.time}\nGuests: ${confirmedRef.guests}\nOccasion: ${confirmedRef.occasion}\nGuest Name: ${confirmedRef.name}\nPhone: ${confirmedRef.phone}${confirmedRef.note ? `\nNotes: ${confirmedRef.note}` : ''}`
      : undefined,
  });

  return (
    <div
      className="cbg-ticket-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Private Atelier Viewing Reservation"
      onClick={resetAndClose}
    >
      <div className="cbg-ticket-card" onClick={(e) => e.stopPropagation()}>
        {/* Left Ticket Stub */}
        <div className="cbg-ticket-stub">
          <div>
            <div style={{ marginBottom: 18 }}>
              <BrandLogo variant="light" height={38} />
            </div>
            <p className="cbg-stub-eyebrow">Your Selected Salon</p>
            <h3 className="cbg-stub-zone">{zone.name}</h3>
            <p className="cbg-stub-sub">{zone.shortDesc}</p>
          </div>

          <div className="cbg-stub-piece">
            {product.images?.[0] && (
              <img src={product.images[0]} alt={product.name} className="cbg-stub-thumb" />
            )}
            <div>
              <h4 className="cbg-stub-piece-name">{product.name}</h4>
              <span className="cbg-stub-piece-meta">
                {product.metal} · {product.diamondShape}
              </span>
            </div>
          </div>

          <div className="cbg-stub-grid">
            <div>
              <span className="cbg-stub-stat-label">Item No</span>
              <span className="cbg-stub-stat-val">{product.itemNo || '01'}</span>
            </div>
            <div>
              <span className="cbg-stub-stat-label">HUID</span>
              <span className="cbg-stub-stat-val">{product.huid || 'BIS750'}</span>
            </div>
            <div>
              <span className="cbg-stub-stat-label">Clarity</span>
              <span className="cbg-stub-stat-val">{product.clarity || 'VVS'}</span>
            </div>
          </div>

          <div>
            <span className="cbg-stub-eyebrow">Diamond Weight</span>
            <div className="cbg-stub-carat">{product.caratWeight}</div>
            <p className="cbg-stub-assurance">
              Includes private IGI optical loupe inspection at our Mahanagar, Lucknow atelier.{' '}
              {product.isOneOfOne ? '1-of-1 design held exclusively during your visit.' : ''}
            </p>
          </div>
        </div>

        {/* Right Form / Confirmation */}
        <div className="cbg-ticket-body">
          <button
            type="button"
            className="cbg-ticket-close"
            onClick={resetAndClose}
            aria-label="Close ticket"
          >
            <X size={16} />
          </button>

          {!confirmedRef ? (
            <form onSubmit={handleConfirm}>
              <p className="cbg-stub-eyebrow">Private Viewing</p>
              <h2 className="cbg-ticket-title">Confirm your atelier visit</h2>

              <div className="cbg-form-row-3">
                <div className="cbg-field">
                  <label htmlFor="cbg-visit-date">Date</label>
                  <input
                    id="cbg-visit-date"
                    type="date"
                    value={bookingPrefs.date}
                    onChange={(e) => onUpdatePrefs({ ...bookingPrefs, date: e.target.value })}
                  />
                </div>
                <div className="cbg-field">
                  <label htmlFor="cbg-visit-time">Time</label>
                  <select
                    id="cbg-visit-time"
                    value={bookingPrefs.time}
                    onChange={(e) => onUpdatePrefs({ ...bookingPrefs, time: e.target.value })}
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="cbg-field">
                  <label>Guests</label>
                  <div className="cbg-stepper">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdatePrefs({
                          ...bookingPrefs,
                          guests: Math.max(1, bookingPrefs.guests - 1),
                        })
                      }
                    >
                      −
                    </button>
                    <span>
                      {bookingPrefs.guests} {bookingPrefs.guests === 1 ? 'guest' : 'guests'}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdatePrefs({
                          ...bookingPrefs,
                          guests: Math.min(6, bookingPrefs.guests + 1),
                        })
                      }
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              <div className="cbg-form-row-2">
                <div className="cbg-field">
                  <label htmlFor="cbg-guest-name">Full Name</label>
                  <input
                    id="cbg-guest-name"
                    type="text"
                    placeholder="Your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="cbg-field">
                  <label htmlFor="cbg-guest-phone">Phone / WhatsApp</label>
                  <input
                    id="cbg-guest-phone"
                    type="tel"
                    placeholder="+91 98..."
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>

              <p className="cbg-stub-eyebrow" style={{ marginTop: 4 }}>
                Occasion
              </p>
              <div className="cbg-chips">
                {OCCASIONS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={`cbg-chip ${occasion === item ? 'active' : ''}`}
                    onClick={() => setOccasion(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <div className="cbg-field">
                <label htmlFor="cbg-guest-note">Special Requests (Optional)</label>
                <input
                  id="cbg-guest-note"
                  type="text"
                  placeholder="Ring size, bespoke stone preference, champagne…"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>

              {errorMsg && (
                <p style={{ color: '#F39B9B', fontSize: '0.82rem', margin: '10px 0 0' }}>
                  {errorMsg}
                </p>
              )}

              <div className="cbg-ticket-actions">
                <button type="button" className="cbg-btn-back" onClick={resetAndClose}>
                  Back
                </button>
                <button type="submit" className="cbg-btn-confirm">
                  Confirm Private Viewing
                </button>
              </div>
            </form>
          ) : (
            <div className="cbg-confirm-panel">
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: '50%',
                  background: 'rgba(224, 200, 143, 0.16)',
                  border: '1px solid #E0C88F',
                  display: 'grid',
                  placeItems: 'center',
                  color: '#E0C88F',
                }}
              >
                <Check size={26} />
              </div>

              <div>
                <p className="cbg-stub-eyebrow">Atelier Pass Issued</p>
                <h2 className="cbg-ticket-title" style={{ marginBottom: 6 }}>
                  Your private viewing is reserved
                </h2>
                <p style={{ color: 'rgba(250, 246, 241, 0.78)', fontSize: '0.92rem', margin: 0 }}>
                  {confirmedRef.date} at {confirmedRef.time} · {confirmedRef.guests}{' '}
                  {confirmedRef.guests === 1 ? 'guest' : 'guests'} · {SHOWROOM_ADDRESS}
                </p>
              </div>

              <div className="cbg-ref-box">
                <span>Reference Code:</span>
                <strong style={{ letterSpacing: '0.14em' }}>{confirmedRef.refCode}</strong>
              </div>

              <div className="cbg-ticket-actions" style={{ marginTop: 10 }}>
                <button
                  type="button"
                  className="cbg-btn-back"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                  onClick={() =>
                    downloadIcsFile({
                      refCode: confirmedRef.refCode,
                      pieceName: product.name,
                      zoneName: zone.name,
                      dateStr: confirmedRef.date,
                      timeStr: confirmedRef.time,
                      name: confirmedRef.name,
                    })
                  }
                >
                  <CalendarPlus size={16} />
                  Add to calendar
                </button>

                <a
                  href={whatsappConfirmUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cbg-btn-confirm"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    textDecoration: 'none',
                  }}
                >
                  <MessageCircle size={16} />
                  Confirm via WhatsApp
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
