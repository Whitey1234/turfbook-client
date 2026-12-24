// A labelled input that shows its react-hook-form validation error under it.
export default function Field({ label, error, as = 'input', registration, ...props }) {
  const Tag = as;
  return (
    <label>
      {label}
      <Tag className="field" aria-invalid={Boolean(error)} {...registration} {...props} />
      {error && <p className="field-error">{error.message}</p>}
    </label>
  );
}
