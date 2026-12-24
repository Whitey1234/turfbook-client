// "08:30" -> 510 minutes since midnight
export const toMinutes = (time) => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

// 510 -> "08:30"
export const toHHMM = (total) =>
  `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;

// Today's date in Bangladesh, "YYYY-MM-DD" (same rule the server uses).
export const todayInDhaka = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(new Date());

// Start times of every whole hour the turf is open: ["08:00", "09:00", …]
export function hourlySlots(openingTime, closingTime) {
  const slots = [];
  for (let t = toMinutes(openingTime); t + 60 <= toMinutes(closingTime); t += 60)
    slots.push(toHHMM(t));
  return slots;
}

// Same overlap rule as the server: touching edges do not overlap.
export const overlaps = (aStart, aEnd, bStart, bEnd) => aStart < bEnd && aEnd > bStart;
