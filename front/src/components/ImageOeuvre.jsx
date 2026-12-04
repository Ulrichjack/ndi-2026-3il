export default function ImageOeuvre({ oeuvre, className, priorite = false }) {
  if (!oeuvre.image) return null;

  return (
    <figure className="illustration-oeuvre" key={oeuvre.image}>
      {/* width et height reservent la place avant le chargement : sans eux
          la page sautait au moment ou l'image arrivait (CLS de 0,77). */}
      <img
        className={className}
        src={`${import.meta.env.BASE_URL}images/${encodeURIComponent(oeuvre.image)}`}
        alt={oeuvre.alt ?? ''}
        width="1024"
        height="640"
        loading={priorite ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priorite ? 'high' : 'auto'}
        onError={(event) => { event.currentTarget.parentElement.hidden = true; }}
      />
      <figcaption>Illustration générée pour Chronos 2046</figcaption>
    </figure>
  );
}
