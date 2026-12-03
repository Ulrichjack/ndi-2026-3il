export default function ImageOeuvre({ oeuvre, className }) {
  if (!oeuvre.image) return null;

  return (
    <figure className="illustration-oeuvre" key={oeuvre.image}>
      <img
        className={className}
        src={`${import.meta.env.BASE_URL}images/${encodeURIComponent(oeuvre.image)}`}
        alt={oeuvre.alt ?? ''}
        onError={(event) => { event.currentTarget.parentElement.hidden = true; }}
      />
      <figcaption>Illustration générée pour Chronos 2046</figcaption>
    </figure>
  );
}
