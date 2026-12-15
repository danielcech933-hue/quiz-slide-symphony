import { forwardRef, useEffect, useRef } from 'react';

export type IntroVideoVariant = 'intro' | 'ori';

type IntroVideoProps = {
  audience?: boolean;
  variant?: IntroVideoVariant;
  startedAt?: number;
};

/** Full-screen pre-roll before original slide 1, with an optional moderator-selected ORI clip. */
export const IntroVideo = forwardRef<HTMLVideoElement, IntroVideoProps>(function IntroVideo(
  { audience = false, variant = 'intro', startedAt = 0 },
  forwardedRef,
) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const isOri = variant === 'ori';
  const src = isOri ? '/Ori_prichozi_hovor_8s.mp4' : '/Kapitalovy_kviz_smycka_bez_zvuku.mp4';

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const syncAndPlay = () => {
      if (variant === 'ori' && startedAt > 0) {
        // Both windows share the same computer clock. Seek to the moderator's
        // original start time so a late projector update does not restart the clip.
        const elapsed = Math.max(0, (Date.now() - startedAt) / 1000);
        const duration = Number.isFinite(video.duration) ? video.duration : 0;
        if (duration > 0 && elapsed >= duration) {
          video.currentTime = duration;
          video.pause();
          return;
        }
        video.currentTime = elapsed;
      } else {
        video.currentTime = 0;
      }

      void video.play().catch(() => undefined);
    };

    if (video.readyState >= HTMLMediaElement.HAVE_METADATA) {
      syncAndPlay();
      return;
    }

    video.addEventListener('loadedmetadata', syncAndPlay, { once: true });
    return () => video.removeEventListener('loadedmetadata', syncAndPlay);
  }, [src, variant, startedAt, audience]);

  return (
    <video
      ref={node => {
        videoRef.current = node;
        if (typeof forwardedRef === 'function') forwardedRef(node);
        else if (forwardedRef) (forwardedRef as { current: HTMLVideoElement | null }).current = node;
      }}
      className={'intro-video' + (audience ? ' intro-video--audience' : '')}
      src={src}
      autoPlay
      loop={!isOri}
      muted={!isOri || audience}
      playsInline
      preload="auto"
      aria-label={isOri ? 'Video ORI' : 'Úvodní video kvízu, přehrávané ve smyčce'}
    />
  );
});
