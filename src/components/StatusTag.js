// Small coloured label for booking and payment statuses.
const colours = {
  Pending: ['#fff3d8', '#78540b'],
  Unpaid: ['#fff3d8', '#78540b'],
  Initiated: ['#fff3d8', '#78540b'],
  Paid: ['#e3f0ff', '#1d4f91'],
  Approved: ['#eaf4e9', '#24633f'],
  Completed: ['#dff5e6', '#155c34'],
  Rejected: ['#fde8e8', '#8a1c1c'],
  Cancelled: ['#f1f1f1', '#555'],
  Failed: ['#fde8e8', '#8a1c1c'],
};

export default function StatusTag({ label, value }) {
  const [background, color] = colours[value] || ['#eaf4e9', '#24633f'];
  return (
    <span className="tag" style={{ background, color }}>
      {label ? `${label}: ` : ''}
      {value}
    </span>
  );
}
