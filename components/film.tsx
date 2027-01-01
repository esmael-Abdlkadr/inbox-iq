export function Film() {
  return (
    <video
      controls
      playsInline
      preload="none"
      poster="/inbox-iq.jpg"
      aria-label="Inbox IQ, step by step"
      className="aspect-video w-full rounded-xl bg-ink"
    >
      <source src="/inbox-iq.mp4" type="video/mp4" />
    </video>
  );
}
