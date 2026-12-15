/** Full-screen muted pre-roll video shown before original slide 1. */
export function IntroVideo({ audience = false }: { audience?: boolean }) {
  return (
    <video
      className={`intro-video${audience ? " intro-video--audience" : ""}`}
      src="/Kapitalovy_kviz_smycka_bez_zvuku.mp4"
      autoPlay
      loop
      muted
      playsInline
      preload="auto"
      aria-label="Úvodní video kvízu, přehrávané ve smyčce"
    />
  );
}
