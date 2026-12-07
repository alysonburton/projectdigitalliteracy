// Holds the spot for a lesson picture until the art is ready. The description is
// the same alt text the finished picture will carry, so nothing is lost meanwhile.
export default function Illustration({ alt }) {
  return (
    <figure className="illustration">
      <div className="illustration-frame" role="img" aria-label={alt} />
      <figcaption>
        <span className="illustration-tag">Picture coming soon</span> {alt}
      </figcaption>
    </figure>
  );
}
