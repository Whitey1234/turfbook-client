'use client';
import { useEffect, useState } from 'react';
import api from '../lib/api';
import { hourlySlots, overlaps, toHHMM, toMinutes, todayInDhaka } from '../lib/time';

// Lets the user pick a date, a start hour and a number of hours.
// Already-booked hours come from the server and are shown crossed out.
// `ignore` = the user's own booking when rescheduling, so it does not block itself.
// Calls onChange({ bookingDate, startTime, endTime, valid }) whenever the choice changes.
export default function SlotPicker({ turf, initial, ignore, onChange }) {
  const [date, setDate] = useState(initial?.bookingDate || '');
  const [start, setStart] = useState(initial?.startTime || '');
  const [hours, setHours] = useState(
    initial ? (toMinutes(initial.endTime) - toMinutes(initial.startTime)) / 60 : 1
  );
  const [booked, setBooked] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // A stable string so the effect below does not re-run on every parent render.
  const ignoreKey = ignore
    ? `${ignore.bookingDate}|${ignore.startTime}|${ignore.endTime}`
    : '';

  // Load the booked ranges every time the date changes.
  useEffect(() => {
    if (!date) return;
    let cancelled = false;
    setLoading(true);
    setError('');
    api
      .get(`/turfs/${turf._id}/availability`, { params: { date } })
      .then(({ data }) => {
        if (cancelled) return;
        const others = data.booked.filter(
          (b) =>
            !(
              ignore &&
              ignore.bookingDate === date &&
              b.startTime === ignore.startTime &&
              b.endTime === ignore.endTime
            )
        );
        setBooked(others);
      })
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, turf._id, ignoreKey]);

  const slots = hourlySlots(turf.openingTime, turf.closingTime);
  const isBooked = (slot) =>
    booked.some((b) =>
      overlaps(
        toMinutes(slot),
        toMinutes(slot) + 60,
        toMinutes(b.startTime),
        toMinutes(b.endTime)
      )
    );

  const closedDay =
    date &&
    turf.availableDays?.length &&
    !turf.availableDays.includes(new Date(`${date}T00:00:00Z`).getUTCDay());

  const endTime = start ? toHHMM(toMinutes(start) + hours * 60) : '';
  const chosen = start
    ? slots.filter(
        (s) => toMinutes(s) >= toMinutes(start) && toMinutes(s) < toMinutes(endTime)
      )
    : [];
  const fitsOpeningHours = start && toMinutes(endTime) <= toMinutes(turf.closingTime);
  const hitsBooking = chosen.some(isBooked);
  const valid = Boolean(date && start && !closedDay && fitsOpeningHours && !hitsBooking);

  let problem = '';
  if (closedDay) problem = 'The turf is closed on this day.';
  else if (start && !fitsOpeningHours)
    problem = `The turf closes at ${turf.closingTime}.`;
  else if (hitsBooking) problem = 'Part of this time is already booked.';

  useEffect(() => {
    onChange({ bookingDate: date, startTime: start, endTime, valid });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, start, endTime, valid]);

  return (
    <div className="grid" style={{ gap: 12 }}>
      <div className="grid" style={{ gridTemplateColumns: '1.4fr 1fr', gap: 10 }}>
        <label>
          Date
          <input
            className="field"
            type="date"
            min={todayInDhaka()}
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setStart('');
            }}
          />
        </label>
        <label>
          Length
          <select
            className="field"
            value={hours}
            onChange={(e) => setHours(Number(e.target.value))}
          >
            {[1, 2, 3, 4].map((h) => (
              <option key={h} value={h}>
                {h} hour{h > 1 ? 's' : ''}
              </option>
            ))}
          </select>
        </label>
      </div>

      {!date && <p className="muted small">Choose a date to see the free hours.</p>}

      {date && !closedDay && (
        <div>
          <div className="row between">
            <b className="small">{loading ? 'Checking free hours…' : 'Start time'}</b>
            <span className="slot-legend">
              <span>Free</span>
              <span className="is-picked">Yours</span>
              <span className="is-booked">Booked</span>
            </span>
          </div>
          <div className="slots" aria-busy={loading}>
            {slots.map((slot) => {
              const taken = isBooked(slot);
              return (
                <button
                  key={slot}
                  type="button"
                  disabled={taken || loading}
                  className={`slot ${taken ? 'booked' : ''} ${chosen.includes(slot) ? 'selected' : ''}`}
                  aria-pressed={chosen.includes(slot)}
                  aria-label={taken ? `${slot} booked` : `Start at ${slot}`}
                  onClick={() => setStart(slot)}
                >
                  {slot}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {start && valid && (
        <div className="summary">
          <span>
            <b>
              {start} to {endTime}
            </b>
            <span className="muted small"> on {date}</span>
          </span>
          <span className="price" style={{ fontSize: '1.25rem' }}>
            Tk {hours * turf.pricePerHour}
          </span>
        </div>
      )}
      {(problem || error) && (
        <p className="error-box" style={{ margin: 0 }}>
          {problem || error}
        </p>
      )}
    </div>
  );
}
