import { forwardRef, useEffect, useRef, useState } from 'react';

export type IntroVideoVariant = 'intro' | 'ori';

type IntroVideoProps = {
  audience?: boolean;
  variant?: IntroVideoVariant;
  startedAt?: number;
  muted?: boolean;
  onEnded?: () => void;
};

/** Full-screen pre-roll before original slide 1, with an optional moderator-selected ORI clip. */
export const IntroVideo = forwardRef<HTMLVideoElement, IntroVideoProps>(function IntroVideo(
  { audience = false, variant = 'intro', startedAt = 0, muted = true, onEnded },
  forwardedRef,
) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [audioUnlockRequired, setAudioUnlockRequired] = useState(false);
  const isOri = variant === 'ori';
  const shouldMute = !isOri || muted;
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
          setAudioUnlockRequired(false);
          return;
        }
        video.currentTime = elapsed;
      } else {
        video.currentTime = 0;
      }

      setAudioUnlockRequired(false);
      void video.play().catch(() => {
        // Browsers can block audible playback in a newly opened projector window.
        // Offer a one-click sound unlock on that screen rather than failing silently.
        if (audience && isOri && !shouldMute) setAudioUnlockRequired(true);
      });
    };

    if (video.readyState >= HTMLMediaElement.HAVE_METADATA) {
      syncAndPlay();
      return;
    }

    video.addEventListener('loadedmetadata', syncAndPlay, { once: true });
    return () => video.removeEventListener('loadedmetadata', syncAndPlay);
  }, [src, variant, startedAt, audience, shouldMute]);

  const unlockAudio = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = false;
    void video.play().then(() => setAudioUnlockRequired(false)).catch(() => setAudioUnlockRequired(true));
  };

  return (
    <>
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
        muted={shouldMute}
        playsInline
        preload="auto"
        onEnded={isOri ? onEnded : undefined}
        aria-label={isOri ? 'Video ORI' : 'Úvodní video kvízu, přehrávané ve smyčce'}
      />
      {audience && isOri && !shouldMute && audioUnlockRequired && (
        <button type="button" className="ori-audio-unlock" onClick={unlockAudio}>
          Zapnout zvuk ORI
        </button>
      )}
    </>
  );
});
