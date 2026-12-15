import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, AudioLines, Check, ChevronLeft, ChevronRight, CircleHelp, Clock3, ExternalLink, Flag, Grid2X2, Maximize, Monitor, Music2, Pause, PhoneCall, Play, RotateCcw, Search, Square, Volume2, VolumeX, X } from 'lucide-react';
import { slides } from '@/data/deck';
import { presenterMusicTracks } from '@/data/presenterMusic';
import { SlideImage } from '@/components/SlideImage';
import { IntroVideo } from '@/components/IntroVideo';
import { AnimatedSlide } from '@/components/AnimatedSlide';
import { animationManifest } from '@/data/animationManifest';
import { applyAutoRevealStep, createWheelSpin, WHEEL_SPIN_DURATION_MS, WHEEL_TO_COUNTDOWN_DELAY_MS, clampSlide, isDisplayMessage, isSameAudioSource, parseUsedCategories, restartAudio, resolveSessionId, shouldAutoPlaySlideAudio, startAutoReveal, toggleAudioPlayback, type DisplayMessage } from '@/lib/presentation';

export const Route = createFileRoute('/')({
  validateSearch: z.object({
    slide: z.number().default(0).catch(0),
    mode: z.string().default('').catch(''),
    session: z.string().default('').catch(''),
    step: z.number().default(0).catch(0),
    enteredAt: z.number().default(0).catch(0),
    revealStartedAt: z.number().default(0).catch(0),
    timerStartedAt: z.number().default(0).catch(0),
    usedCategories: z.string().default('').catch(''),
    wheelRotation: z.number().default(0).catch(0),
    wheelFromRotation: z.number().default(0).catch(0),
    wheelResult: z.number().default(0).catch(0),
    wheelSpinStartedAt: z.number().default(0).catch(0),
    countdownStartedAt: z.number().default(0).catch(0),
    introElapsedMs: z.number().default(0).catch(0),
    introVariant: z.enum(['intro', 'ori']).default('intro').catch('intro'),
    introStartedAt: z.number().default(0).catch(0),
  }),
  head: () => ({ meta: [{ title: 'VÍM — Moderátorský pult' }, { name: 'description', content: 'Původní kvízová prezentace. Moderátorský pult, zvukové ukázky a čisté promítání na druhou obrazovku.' }, { property: 'og:title', content: 'VÍM — Kvíz pod vaší kontrolou' }, { property: 'og:description', content: '92 původních snímků, zvukové ukázky a oddělené promítací okno.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  component: Presentation,
});

const categorySlideIds = new Set(slides.find(item => item.id === 4)?.links.map(link => link.slide) ?? []);
const secondRoundCategorySlideIds = new Set(slides.find(item => item.id === 21)?.links.map(link => link.slide) ?? []);

function Presentation() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const display = search.mode === 'display';
  const index = clampSlide(search.slide, slides.length);
  const slide = slides[Math.max(0, index - 1)]!;
  const slideAudio = index === 0 ? [] : slide.audio;
  const next = slides[index];
  const [session, setSession] = useState(search.session);
  const [animationStep, setAnimationStep] = useState(search.step);
  const [enteredAt, setEnteredAt] = useState(search.enteredAt || Date.now());
  const [revealStartedAt, setRevealStartedAt] = useState<number | null>(search.revealStartedAt || null);
  const [timerStartedAt, setTimerStartedAt] = useState<number | null>(search.timerStartedAt || null);
  const [usedCategories, setUsedCategories] = useState<number[]>(() => parseUsedCategories(search.usedCategories));
  const [wheelRotation, setWheelRotation] = useState(search.wheelRotation);
  const [wheelFromRotation, setWheelFromRotation] = useState(search.wheelFromRotation);
  const [wheelResult, setWheelResult] = useState(search.wheelResult);
  const [wheelSpinStartedAt, setWheelSpinStartedAt] = useState(search.wheelSpinStartedAt);
  const [countdownStartedAt, setCountdownStartedAt] = useState(search.countdownStartedAt);
  const [introElapsedMs, setIntroElapsedMs] = useState(search.introElapsedMs);
  const [introVariant, setIntroVariant] = useState(search.introVariant);
  const [introStartedAt, setIntroStartedAt] = useState(search.introStartedAt);
  const [connected, setConnected] = useState(false);
  const [black, setBlack] = useState(false);
  const [started, setStarted] = useState(false);
  const [ready, setReady] = useState(false);
  const [volume, setVolume] = useState(80);
  const [muted, setMuted] = useState(false);
  const [track, setTrack] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [audioTime, setAudioTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [notice, setNotice] = useState('');
  const [musicTrack, setMusicTrack] = useState(0);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicTime, setMusicTime] = useState(0);
  const [musicDuration, setMusicDuration] = useState(0);
  const [musicVolume, setMusicVolume] = useState(80);
  const [musicNotice, setMusicNotice] = useState('');
  const [help, setHelp] = useState(false);
  const [grid, setGrid] = useState(false);
  const [filter, setFilter] = useState('');
  const [seconds, setSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const channel = useRef<BroadcastChannel | null>(null);
  const output = useRef<Window | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const musicAudio = useRef<HTMLAudioElement | null>(null);
  const introVideoRef = useRef<HTMLVideoElement | null>(null);
  const prestartedSlide = useRef<number | null>(null);
  const state = useRef({ slide: index, black, step: animationStep, enteredAt, revealStartedAt, timerStartedAt, usedCategories, wheelRotation, wheelFromRotation, wheelResult, wheelSpinStartedAt, countdownStartedAt, introElapsedMs, introVariant, introStartedAt });
  const lastSeen = useRef(0);
  const touchX = useRef<number | null>(null);
  const currentState = { slide: index, black, step: animationStep, enteredAt, revealStartedAt, timerStartedAt, usedCategories, wheelRotation, wheelFromRotation, wheelResult, wheelSpinStartedAt, countdownStartedAt, introElapsedMs, introVariant, introStartedAt };
  useEffect(() => { state.current = currentState; });
  const resetCategories = useCallback(() => {
    const currentMenuIds = state.current.slide === 21 ? secondRoundCategorySlideIds : categorySlideIds;
    const remainingCategories = state.current.usedCategories.filter(id => !currentMenuIds.has(id));
    setUsedCategories(remainingCategories);
    setAnimationStep(0);
    setEnteredAt(Date.now());
    setRevealStartedAt(null);
    void navigate({ to: '.', search: previous => ({ ...previous, usedCategories: remainingCategories.join(',') }), replace: true });
  }, [navigate]);

  const go = useCallback((value: number) => {
    const targetId = clampSlide(value, slides.length);
    const targetSlide = slides[targetId - 1];
    const targetAudio = targetSlide?.audio[0];
    const changedSlide = targetId !== state.current.slide;
    const timestamp = Date.now();
    const selectedCategory = !display && (
      (state.current.slide === 4 && categorySlideIds.has(targetId)) ||
      (state.current.slide === 21 && secondRoundCategorySlideIds.has(targetId))
    );
    const nextUsedCategories = selectedCategory
      ? [...new Set([...state.current.usedCategories, targetId])]
      : state.current.usedCategories;

    if (selectedCategory) setUsedCategories(nextUsedCategories);
    const resetWheel = changedSlide && targetId === 89;
    if (changedSlide) {
      setAnimationStep(targetId === 4 && nextUsedCategories.some(id => categorySlideIds.has(id)) ? 1 : 0);
      setEnteredAt(timestamp);
      setRevealStartedAt(null);
      setTimerStartedAt(null);
      setIntroElapsedMs(0);
      setIntroVariant('intro');
      setIntroStartedAt(0);
    }
    if (resetWheel) {
      setWheelRotation(0);
      setWheelFromRotation(0);
      setWheelResult(0);
      setWheelSpinStartedAt(0);
      setCountdownStartedAt(0);
    }

    // Start audio in the same user interaction as navigation. This preserves the
    // browser's user-activation grant, unlike relying only on a later React effect.
    if (!display) {
      setTrack(0);
      setAudioTime(0);
      setDuration(0);
      setIntroElapsedMs(0);
      setNotice('');

      if (shouldAutoPlaySlideAudio(targetId, Boolean(targetAudio), animationManifest[targetId]?.kind === "audio-buttons") && targetAudio && audio.current) {
        prestartedSlide.current = targetId;
        void restartAudio(audio.current, targetAudio.url).catch(() => {
          setNotice('Automatické přehrání prohlížeč zablokoval. Klikněte na Přehrát.');
        });
      } else {
        prestartedSlide.current = null;
        audio.current?.pause();
        if (audio.current) audio.current.currentTime = 0;
      }
    }

    void navigate({
      to: '.',
      search: prev => ({
        ...prev,
        slide: targetId,
        ...(display ? {} : { usedCategories: nextUsedCategories.join(',') }),
        ...(changedSlide ? { introVariant: 'intro', introStartedAt: 0 } : {}),
        ...(resetWheel ? { wheelRotation: 0, wheelFromRotation: 0, wheelResult: 0, wheelSpinStartedAt: 0, countdownStartedAt: 0 } : {}),
      }),
      replace: true,
    });
  }, [navigate, display]);

  const spinWheel = useCallback(() => {
    if (display || state.current.slide !== 89) return;
    const fromRotation = state.current.wheelRotation;
    const nextSpin = createWheelSpin(fromRotation);
    const startedAt = Date.now();
    setWheelFromRotation(fromRotation);
    setWheelRotation(nextSpin.rotation);
    setWheelResult(nextSpin.result);
    setWheelSpinStartedAt(startedAt);
    void navigate({
      to: '.',
      search: previous => ({ ...previous, wheelRotation: nextSpin.rotation, wheelFromRotation: fromRotation, wheelResult: nextSpin.result, wheelSpinStartedAt: startedAt }),
      replace: true,
    });
  }, [display, navigate]);

  useEffect(() => {
    if (display || index !== 89 || !wheelSpinStartedAt || !wheelResult) return;
    const transitionAt = wheelSpinStartedAt + WHEEL_SPIN_DURATION_MS + WHEEL_TO_COUNTDOWN_DELAY_MS;
    const remaining = Math.max(0, transitionAt - Date.now());
    const timeout = window.setTimeout(() => {
      if (state.current.slide === 89 && state.current.wheelSpinStartedAt === wheelSpinStartedAt) go(90);
    }, remaining);
    return () => window.clearTimeout(timeout);
  }, [index, display, wheelSpinStartedAt, wheelResult, go]);

  const startCountdown = useCallback(() => {
    if (display || state.current.slide !== 90 || state.current.countdownStartedAt > 0 || ![10, 15, 20].includes(state.current.wheelResult)) return;
    const startedAt = Date.now();
    setCountdownStartedAt(startedAt);
    setTrack(0);
    setAudioTime(0);
    setNotice('');
    const countdownClip = slide.audio[0];
    const player = audio.current;
    if (countdownClip && player) {
      void restartAudio(player, countdownClip.url).catch(() => {
        setNotice('Zvuk odpočtu se nepodařilo spustit. Zkontrolujte hlasitost a zkuste to znovu.');
      });
    }
    void navigate({
      to: '.',
      search: previous => ({ ...previous, countdownStartedAt: startedAt }),
      replace: true,
    });
  }, [display, navigate, slide]);

  useEffect(() => {
    if (display || index !== 90 || !countdownStartedAt || !wheelResult) return;
    const expiresAt = countdownStartedAt + wheelResult * 1000;
    const timeout = window.setTimeout(() => {
      if (state.current.slide !== 90 || state.current.countdownStartedAt !== countdownStartedAt) return;
      if (audio.current) {
        audio.current.pause();
        audio.current.currentTime = 0;
      }
      setPlaying(false);
      setAudioTime(0);
    }, Math.max(0, expiresAt - Date.now()));
    return () => window.clearTimeout(timeout);
  }, [display, index, countdownStartedAt, wheelResult]);

  const returnToThirdRoundMenu = useCallback(() => {
    if (!display && state.current.slide === 90 && state.current.countdownStartedAt > 0) go(88);
  }, [display, go]);

  useEffect(() => {
    setReady(true);
    if (!session) {
      const sessionId = resolveSessionId(search.session, () => crypto.randomUUID());
      setSession(sessionId);
      void navigate({
        to: '.',
        search: previous => ({ ...previous, session: sessionId }),
        replace: true,
      });
    }
  }, [session, search.session, navigate]);
  useEffect(() => {
    document.title = `${index} / ${slides.length} — ${display ? 'Promítání' : 'VÍM'}`;
    if (next) { const img = new Image(); img.src = next.image; }
  }, [index, display, next]);
  useEffect(() => {
    const openingArtwork = new Image();
    openingArtwork.decoding = 'async';
    openingArtwork.src = '/child-face-portrait-kling-image-4-0-ai-playground-007855.png';
  }, []);
  useEffect(() => {
    if (!session || !('BroadcastChannel' in window)) return;
    const bc = new BroadcastChannel(`vim-deck-${session}`);
    channel.current = bc;
    bc.onmessage = (event: MessageEvent<unknown>) => {
      if (!isDisplayMessage(event.data)) return;
      const message = event.data;
      if (display && message.type === 'state') {
        lastSeen.current = Date.now();
        setConnected(true);
        go(message.slide);
        setBlack(message.black);
        setAnimationStep(message.step ?? 0);
        setEnteredAt(message.enteredAt ?? Date.now());
        setRevealStartedAt(message.revealStartedAt ?? null);
        setTimerStartedAt(message.timerStartedAt ?? null);
        const receivedUsedCategories = message.usedCategories ?? [];
        setUsedCategories(receivedUsedCategories);
        setWheelRotation(message.wheelRotation ?? 0);
        setWheelFromRotation(message.wheelFromRotation ?? 0);
        setWheelResult(message.wheelResult ?? 0);
        setWheelSpinStartedAt(message.wheelSpinStartedAt ?? 0);
        setCountdownStartedAt(message.countdownStartedAt ?? 0);
        const receivedIntroElapsedMs = message.introElapsedMs ?? 0;
        setIntroElapsedMs(receivedIntroElapsedMs);
        const receivedIntroVariant = message.introVariant ?? 'intro';
        const receivedIntroStartedAt = message.introStartedAt ?? 0;
        setIntroVariant(receivedIntroVariant);
        setIntroStartedAt(receivedIntroStartedAt);
        void navigate({
          to: '.',
          search: previous => ({
            ...previous,
            usedCategories: receivedUsedCategories.join(','),
            wheelRotation: message.wheelRotation ?? 0,
            wheelFromRotation: message.wheelFromRotation ?? 0,
            wheelResult: message.wheelResult ?? 0,
            wheelSpinStartedAt: message.wheelSpinStartedAt ?? 0,
            countdownStartedAt: message.countdownStartedAt ?? 0,
            introElapsedMs: receivedIntroElapsedMs,
            introVariant: receivedIntroVariant,
            introStartedAt: receivedIntroStartedAt,
          }),
          replace: true,
        });
      }
      if (!display && (message.type === 'hello' || message.type === 'ping')) {
        lastSeen.current = Date.now(); setConnected(true);
        bc.postMessage({ type: 'state', ...state.current } satisfies DisplayMessage);
      }
      if (!display && message.type === 'bye') setConnected(false);
    };
    if (display) bc.postMessage({ type: 'hello' } satisfies DisplayMessage);
    const interval = window.setInterval(() => {
      if (display) {
        bc.postMessage({ type: 'ping' } satisfies DisplayMessage);
        if (Date.now() - lastSeen.current > 5000) setConnected(false);
      } else if (Date.now() - lastSeen.current > 5000) setConnected(false);
    }, 1500);
    return () => { if (display) bc.postMessage({ type: 'bye' } satisfies DisplayMessage); window.clearInterval(interval); bc.close(); channel.current = null; };
  }, [session, display, go]);
  useEffect(() => {
    if (!display) channel.current?.postMessage({
      type: 'state',
      slide: index,
      black,
      step: animationStep,
      enteredAt,
      revealStartedAt,
      timerStartedAt,
      usedCategories,
      wheelRotation,
      wheelFromRotation,
      wheelResult,
      wheelSpinStartedAt,
      countdownStartedAt,
      introElapsedMs,
      introVariant,
      introStartedAt,
    } satisfies DisplayMessage);
  }, [index, black, display, session, animationStep, enteredAt, revealStartedAt, timerStartedAt, usedCategories, wheelRotation, wheelFromRotation, wheelResult, wheelSpinStartedAt, countdownStartedAt, introElapsedMs, introVariant, introStartedAt]);
  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => setSeconds(v => v + 1), 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);
  useEffect(() => {
    if (audio.current) { audio.current.volume = volume / 100; audio.current.muted = muted; }
  }, [volume, muted]);
  useEffect(() => {
    if (musicAudio.current) musicAudio.current.volume = musicVolume / 100;
  }, [musicVolume]);

  const playTrack = useCallback(async (n: number) => {
    const clip = index === 0 ? undefined : slide.audio[n];
    const player = audio.current;
    if (!clip || !player || display) return;
    setTrack(n); setNotice('');
    try { await restartAudio(player, clip.url); }
    catch { setNotice('Zvuk zatím není spuštěný. Klikněte na „Přehrát“.'); }
  }, [slide, display, index]);
  const toggleTrackPlayback = useCallback(async () => {
    const player = audio.current;
    const clip = index === 0 ? undefined : slide.audio[track];
    if (!clip || !player || display) return;

    setNotice('');
    try {
      const currentSource = player.currentSrc || player.src;
      if (!isSameAudioSource(currentSource, clip.url, window.location.href)) {
        await restartAudio(player, clip.url);
      } else {
        await toggleAudioPlayback(player);
      }
    } catch {
      setNotice('Zvuk se nepodařilo spustit. Zkuste to znovu tlačítkem Přehrát.');
    }
  }, [slide, track, display, index]);

  const selectMusicTrack = useCallback(async (nextTrack: number) => {
    const selected = presenterMusicTracks[nextTrack];
    const player = musicAudio.current;
    if (!selected || !player || display) return;

    setMusicTrack(nextTrack);
    setMusicTime(0);
    if (!isSameAudioSource(player.currentSrc || player.src, selected.url, window.location.href)) setMusicDuration(0);
    setMusicNotice('');
    try {
      await restartAudio(player, selected.url);
    } catch {
      setMusicNotice('Hudbu se nepodařilo spustit. Zkuste skladbu pustit znovu.');
    }
  }, [display]);

  const toggleMusicPlayback = useCallback(async () => {
    const player = musicAudio.current;
    const selected = presenterMusicTracks[musicTrack];
    if (!player || !selected || display) return;

    setMusicNotice('');
    try {
      const currentSource = player.currentSrc || player.src;
      if (!isSameAudioSource(currentSource, selected.url, window.location.href)) {
        await restartAudio(player, selected.url);
      } else {
        await toggleAudioPlayback(player);
      }
    } catch {
      setMusicNotice('Hudbu se nepodařilo přehrát. Zkontrolujte připojení a zkuste to znovu.');
    }
  }, [musicTrack, display]);

  const restartMusicTrack = useCallback(async () => {
    const player = musicAudio.current;
    const selected = presenterMusicTracks[musicTrack];
    if (!player || !selected || display) return;
    setMusicNotice('');
    try {
      await restartAudio(player, selected.url);
    } catch {
      setMusicNotice('Hudbu se nepodařilo spustit od začátku.');
    }
  }, [musicTrack, display]);

  const stopMusicTrack = useCallback(() => {
    const player = musicAudio.current;
    if (!player) return;
    player.pause();
    player.currentTime = 0;
    setMusicTime(0);
    setMusicNotice('');
  }, []);

  const finishOriVideo = useCallback(() => {
    setIntroVariant('intro');
    setIntroStartedAt(0);
    void navigate({
      to: '.',
      search: previous => ({ ...previous, introVariant: 'intro', introStartedAt: 0 }),
      replace: true,
    });
  }, [navigate]);

  const startOriVideo = useCallback(() => {
    if (display || index !== 0) return;
    const startedAt = Date.now();
    setIntroVariant('ori');
    setIntroStartedAt(startedAt);
    setNotice('');

    // Start the moderator's clip directly in the button gesture so its audio is
    // permitted by the browser. The audience window receives the same start time
    // and plays the clip muted, keeping the projector silent by design.
    const video = introVideoRef.current;
    if (video) {
      video.pause();
      video.src = '/Ori_prichozi_hovor_8s.mp4';
      video.loop = false;
      video.muted = false;
      video.currentTime = 0;
      void video.play().catch(() => {
        setNotice('Přehrávání videa ORI bylo zablokováno. Klikněte na ORI ještě jednou.');
      });
    }

    void navigate({
      to: '.',
      search: previous => ({ ...previous, introVariant: 'ori', introStartedAt: startedAt }),
      replace: true,
    });
  }, [display, index, navigate, connected]);
  useEffect(() => {
    if (display) return;
    if (index === 0) {
      prestartedSlide.current = null;
      audio.current?.pause();
      if (audio.current) audio.current.currentTime = 0;
      setTrack(0);
      setAudioTime(0);
      setDuration(0);
      setNotice('');
      return;
    }
    const startedDuringNavigation = prestartedSlide.current === slide.id;
    if (startedDuringNavigation) prestartedSlide.current = null;
    else audio.current?.pause();

    setTrack(0);
    setAudioTime(0);
    setDuration(0);
    setNotice('');
    if (!startedDuringNavigation && shouldAutoPlaySlideAudio(slide.id, slide.audio.length > 0, animationManifest[slide.id]?.kind === "audio-buttons")) void playTrack(0);
  }, [slide, display, playTrack, index]);
  useEffect(() => {
    const autoAdvanceMs = animationManifest[index]?.transition?.autoAdvanceMs;
    if (display || !autoAdvanceMs) return;
    const remaining = Math.max(0, autoAdvanceMs - (Date.now() - enteredAt));
    const timer = window.setTimeout(() => go(index + 1), remaining);
    return () => window.clearTimeout(timer);
  }, [index, display, enteredAt, go]);
  // Answers A–D reveal themselves after slide entry. Only the moderator window runs
  // these timers; each step reaches the audience window through the state broadcast.
  useEffect(() => {
    if (display) return;
    const answerCount = animationManifest[index]?.items?.length ?? 4;
    // Timed from the moment this window shows the slide; enteredAt restarts it on re-entry.
    return startAutoReveal(index, answerCount, Math.max(0, Date.now() - enteredAt), step => {
      setAnimationStep(value => applyAutoRevealStep(value, step));
    });
  }, [index, display, enteredAt]);

  const advance = useCallback(() => {
    const config = animationManifest[index];
    if (!config?.kind) { go(index + 1); return; }

    if (config.kind === "categories") {
      if (animationStep === 0) {
        setAnimationStep(1);
        setRevealStartedAt(Date.now());
      } else go(index + 1);
      return;
    }
    if (config.kind === "answers") {
      if (animationStep < (config.items?.length ?? 4)) setAnimationStep(value => value + 1);
      else go(index + 1);
      return;
    }
    if (config.kind === "country-labels") {
      if (animationStep < (config.items?.length ?? 16)) setAnimationStep(value => value + 1);
      else go(index + 1);
      return;
    }
    if (config.kind === "soundtrack-title") {
      if (animationStep === 0) setAnimationStep(1);
      else go(index + 1);
      return;
    }
    if (config.kind === "word-timer") {
      if (animationStep === 0) setAnimationStep(1);
      else if (timerStartedAt === null) {
        setAnimationStep(2);
        setTimerStartedAt(Date.now());
      }
      return;
    }
    go(index + 1);
  }, [index, animationStep, timerStartedAt, go]);

  const retreat = useCallback(() => {
    if (animationStep > 0) {
      setAnimationStep(value => Math.max(0, value - 1));
      if (animationManifest[index]?.kind === "categories") setRevealStartedAt(null);
      if (animationManifest[index]?.kind === "word-timer") setTimerStartedAt(null);
    } else go(index - 1);
  }, [animationStep, index, go]);

  const fullscreen = useCallback(async () => {
    try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); }
    catch { setNotice('Celou obrazovku otevřete klávesou F11 v promítacím okně.'); }
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || (e.target instanceof HTMLElement && e.target.closest('button,[role="button"]')) || e.ctrlKey || e.metaKey || e.altKey) return;
      // The audience window is a read-only receiver. Letting it navigate locally
      // would desynchronize the projector from the moderator's actual slide.
      if (display) {
        if (e.key.toLowerCase() === 'f') void fullscreen();
        return;
      }
      if (['ArrowRight', 'PageDown', ' ', 'ArrowLeft', 'PageUp', 'Home', 'End'].includes(e.key)) {
        e.preventDefault();
        if (e.key === 'Home') go(0);
        else if (e.key === 'End') go(slides.length);
        else if (['ArrowLeft', 'PageUp'].includes(e.key)) retreat();
        else advance();
      }
      if (e.key.toLowerCase() === 'r') void playTrack(track);
      if (e.key.toLowerCase() === 'p') void toggleTrackPlayback();
      if (e.key.toLowerCase() === 'f') void fullscreen();
      if (!display && e.key.toLowerCase() === 'b') setBlack(v => !v);
      if (!display && e.key.toLowerCase() === 'g') setGrid(v => !v);
      if (e.key === 'Escape') { setHelp(false); setGrid(false); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, index, playTrack, track, toggleTrackPlayback, fullscreen, display, advance, retreat]);
  function openDisplay() {
    setNotice('');
    const url = new URL(window.location.href);
    url.searchParams.set('mode', 'display');
    url.searchParams.set('session', session);
    url.searchParams.set('slide', String(index));
    url.searchParams.set('step', String(animationStep));
    url.searchParams.set('enteredAt', String(enteredAt));
    url.searchParams.set('revealStartedAt', String(revealStartedAt ?? 0));
    url.searchParams.set('timerStartedAt', String(timerStartedAt ?? 0));
    url.searchParams.set('usedCategories', usedCategories.join(','));
    url.searchParams.set('wheelRotation', String(wheelRotation));
    url.searchParams.set('wheelFromRotation', String(wheelFromRotation));
    url.searchParams.set('wheelResult', String(wheelResult));
    url.searchParams.set('wheelSpinStartedAt', String(wheelSpinStartedAt));
    url.searchParams.set('countdownStartedAt', String(countdownStartedAt));
    url.searchParams.set('introElapsedMs', String(introElapsedMs));
    url.searchParams.set('introVariant', introVariant);
    url.searchParams.set('introStartedAt', String(introStartedAt));
    if (output.current && !output.current.closed) { output.current.focus(); return; }
    output.current = window.open(url, `vim-${session}`, 'popup,width=1100,height=800');
    if (!output.current) setNotice('Prohlížeč zablokoval nové okno. Povolte vyskakovací okna pro tuto stránku a zkuste to znovu.');
  }
  const formatTime = (s: number) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${Math.floor(s % 60).toString().padStart(2, '0')}`;
  const introMatches = !filter.trim() || '00 0 video úvodní smyčka'.includes(filter.trim().toLowerCase());
  const filtered = slides.filter(s => `${s.id} ${s.title}`.toLowerCase().includes(filter.toLowerCase()));

  if (display) return <main className="audience">
    {!black && (index === 0 ? <IntroVideo audience variant={introVariant} startedAt={introStartedAt} muted={true} /> : <div className="audience-slide-stage"><AnimatedSlide slide={slide} step={animationStep} enteredAt={enteredAt} revealStartedAt={revealStartedAt} timerStartedAt={timerStartedAt} hiddenCategorySlideIds={index === 4 ? usedCategories.filter(id => categorySlideIds.has(id)) : index === 21 ? usedCategories.filter(id => secondRoundCategorySlideIds.has(id)) : []} skipEntryAnimation={index === 4 && usedCategories.some(id => categorySlideIds.has(id))} wheelRotation={wheelRotation} wheelFromRotation={wheelFromRotation} wheelResult={wheelResult} wheelSpinStartedAt={wheelSpinStartedAt} countdownStartedAt={countdownStartedAt} introElapsedMs={introElapsedMs} priority />{index === 1 && <div key={enteredAt} className="slide-one-opening-overlay" aria-hidden="true"><img src="/child-face-portrait-kling-image-4-0-ai-playground-007855.png" alt="" /></div>}</div>)}
    {started && !connected && <div className="audience-connection-warning" role="status"><Monitor size={22}/><strong>Promítací okno ztratilo spojení</strong><span>Zkontrolujte, že moderátorský panel stále běží.</span></div>}
    {!started && <div className="audience-setup"><div><Monitor size={32}/><h1>Obrazovka pro diváky</h1><p>Přetáhněte toto okno na projektor nebo druhou obrazovku.<br/>Potom spusťte promítání. Ovládání zůstává na notebooku.</p><button className="primary-button" onClick={() => { setStarted(true); void fullscreen(); }}><Maximize size={18}/> Spustit promítání</button><p className="small-note">Zvuk přehrává moderátorský notebook. Připojte jeho zvuk k reproduktorům.</p></div></div>}
  </main>;

  return <div className="console">
    <audio
      ref={audio}
      onPlay={() => setPlaying(true)}
      onPause={() => setPlaying(false)}
      onEnded={event => {
        setPlaying(false);
        if (state.current.slide === 1) {
          const endedAt = Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 28.534;
          setAudioTime(endedAt);
          setIntroElapsedMs(endedAt * 1000);
          go(2);
        }
      }}
      onTimeUpdate={event => {
        const currentTime = event.currentTarget.currentTime;
        setAudioTime(currentTime);
        if (state.current.slide === 1) setIntroElapsedMs(currentTime * 1000);
      }}
      onLoadedMetadata={event => setDuration(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0)}
      onError={() => setNotice('Zvuk se nepodařilo načíst. Zkontrolujte připojení a zkuste přehrávání znovu.')}
      preload="metadata"
    />
    <audio
      ref={musicAudio}
      src={presenterMusicTracks[musicTrack]?.url}
      preload="metadata"
      onPlay={() => setMusicPlaying(true)}
      onPause={() => setMusicPlaying(false)}
      onEnded={event => {
        setMusicPlaying(false);
        setMusicTime(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : musicDuration);
      }}
      onTimeUpdate={event => setMusicTime(event.currentTarget.currentTime)}
      onLoadedMetadata={event => setMusicDuration(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0)}
      onError={() => setMusicNotice('Hudební soubor se nepodařilo načíst. Zkuste to znovu.')}
    />
    <header className="topbar"><div className="wordmark">VÍM<span>Kvízová režie</span></div><div className="header-divider"/><span className="top-label">MODERÁTORSKÝ PULT</span><div className="top-actions"><span className={`connection ${connected ? 'is-connected' : ''}`}><i/>{connected ? 'Projektor připojen' : 'Projektor nepřipojen'}</span><button className="icon-button" aria-label="Nápověda" onClick={() => setHelp(true)}><CircleHelp size={20}/></button><button className="primary-button" onClick={openDisplay} disabled={!ready}><Monitor size={18}/><span>Otevřít promítací okno</span><ExternalLink size={15}/></button></div></header>
    <div className="workspace">
      <aside className="slide-sidebar"><div className="sidebar-title"><span>Vaše prezentace</span><span className="pill">{slides.length + 1}</span></div><label className="search-box"><Search size={15}/><input aria-label="Vyhledat snímek" placeholder="Najít snímek…" value={filter} onChange={e => setFilter(e.target.value)}/><kbd>⌕</kbd></label><div className="slide-list">{introMatches && <button key="intro-video" className={`slide-list-item ${index === 0 ? 'selected' : ''}`} aria-label="Přejít na úvodní video" aria-current={index === 0 ? 'step' : undefined} onClick={() => go(0)}><div className="thumbnail intro-video-thumbnail"><Play size={24}/><span>VIDEO SMYČKA</span><span className="slide-number">00</span></div><span className="thumbnail-title">Úvodní video · Smyčka</span></button>}{filtered.map(s => <button key={s.id} className={`slide-list-item ${s.id === index ? 'selected' : ''}`} aria-label={`Přejít na snímek ${s.id}`} aria-current={s.id === index ? 'step' : undefined} onClick={() => go(s.id)}><div className="thumbnail"><SlideImage slide={s}/><span className="slide-number">{String(s.id).padStart(2,'0')}</span>{s.audio.length > 0 && <span className="thumbnail-audio"><Volume2 size={12}/></span>}</div><span className="thumbnail-title">{s.title}</span></button>)}{filtered.length === 0 && !introMatches && <p className="small-note">Žádný odpovídající snímek.</p>}</div><div className="sidebar-footer"><Check size={14}/> 92 původních snímků + úvodní video</div></aside>
      <main className="main-workspace"><div className="page-heading"><div><div className="eyebrow">VAŠE PÓDIUM. VAŠE TEMPO.</div><h1>Všechno pod kontrolou<span>.</span></h1><p>Vy řídíte kvíz. Diváci vidí jen prezentaci.</p></div><div className="session-timer"><Clock3 size={17}/><span>{formatTime(seconds)}</span><button className="icon-button" aria-label={timerRunning ? 'Pozastavit časomíru' : 'Spustit časomíru'} onClick={() => setTimerRunning(v => !v)}>{timerRunning ? <Pause size={14}/> : <Play size={14}/>}</button><button className="icon-button" aria-label="Vynulovat časomíru" onClick={() => {setSeconds(0);setTimerRunning(false);}}><RotateCcw size={14}/></button></div></div>
      <div className="presentation-columns"><section className="current-panel"><div className="panel-caption"><span><i className="live-dot"/> AKTUÁLNĚ NA PLÁTNĚ</span><span>Snímek {index} <span className="muted-text">/ {slides.length}</span></span></div><div className={`main-stage ${black ? 'blacked' : ''}`} onClick={index === 0 ? undefined : advance} onTouchStart={e => {touchX.current = e.touches[0]?.clientX ?? null;}} onTouchEnd={e => { const x=e.changedTouches[0]?.clientX; if(index > 0 && x !== undefined && touchX.current !== null && Math.abs(x-touchX.current)>50) go(index+(x<touchX.current?1:-1)); touchX.current=null; }}>
        {index === 0 ? <IntroVideo ref={introVideoRef} variant={introVariant} startedAt={introStartedAt} muted={false} onEnded={finishOriVideo} /> : <AnimatedSlide
          slide={slide}
          step={animationStep}
          enteredAt={enteredAt}
          revealStartedAt={revealStartedAt}
          timerStartedAt={timerStartedAt}
          hiddenCategorySlideIds={index === 4 ? usedCategories.filter(id => categorySlideIds.has(id)) : index === 21 ? usedCategories.filter(id => secondRoundCategorySlideIds.has(id)) : []}
          skipEntryAnimation={index === 4 && usedCategories.some(id => categorySlideIds.has(id))}
          onNavigate={go}
          onResetCategories={resetCategories}
          onAudioPlay={n => {
            if (n === track) void toggleTrackPlayback();
            else void playTrack(n);
          }}
          wheelRotation={wheelRotation}
          wheelFromRotation={wheelFromRotation} wheelResult={wheelResult}
          wheelSpinStartedAt={wheelSpinStartedAt}
          onWheelSpin={spinWheel}
          countdownStartedAt={countdownStartedAt}
          onCountdownStart={startCountdown}
          onCountdownReturn={returnToThirdRoundMenu}
          introElapsedMs={introElapsedMs}
          priority
        />}{index === 1 && <div key={enteredAt} className="slide-one-opening-overlay" aria-hidden="true"><img src="/child-face-portrait-kling-image-4-0-ai-playground-007855.png" alt="" /></div>}
        {black && <div className="black-indicator"><Monitor size={24}/><span>Diváci nyní vidí černou obrazovku</span></div>}
      </div><div className="navigation-bar"><button className="secondary-button" aria-label="Předchozí snímek" disabled={index === 0} onClick={() => go(index-1)}><ArrowLeft size={18}/><span>Předchozí</span></button><div className="slide-position"><input aria-label="Číslo snímku" type="number" key={index} min="0" max={slides.length} defaultValue={index} onBlur={e => go(Number(e.currentTarget.value))} onKeyDown={e => {if(e.key==='Enter') e.currentTarget.blur();}}/><span>/ {slides.length}</span></div><button className="next-button" aria-label={index === 0 ? "Spustit kvíz" : "Další snímek"} disabled={index === slides.length} onClick={() => go(index+1)}>{index === 0 ? <><Play size={18}/><span>Spustit kvíz</span></> : <><span>Další snímek</span><ArrowRight size={18}/></>} </button>{index === 88 && <button className="secondary-button end-button" aria-label="Přejít na závěrečný snímek 92" onClick={() => go(92)}><Flag size={17}/><span>KONEC</span></button>}{index === 0 && <button className="secondary-button ori-button" onClick={startOriVideo} aria-pressed={introVariant === 'ori'}><PhoneCall size={17}/><span>ORI</span></button>}</div><div className="below-stage"><span><span className="keyboard-pair"><kbd>←</kbd><kbd>→</kbd></span> pro přepínání snímků</span><button className="text-button" onClick={() => setGrid(true)}><Grid2X2 size={15}/> Přehled snímků</button></div>
      <section className="notes-panel"><div className="panel-caption"><span>POZNÁMKY MODERÁTORA</span><span className="private-tag">Jen pro vás</span></div><p>{index === 0 ? 'Úvodní video se přehrává automaticky ve smyčce. Tlačítkem ORI spustíte druhé video; „Spustit kvíz“ přejde na původní snímek 1.' : (slide.notes || 'Tento snímek nemá poznámky v původní prezentaci.')}</p>{index > 0 && slide.links.length > 0 && <div className="original-links"><span>Původní odkazy na snímku</span>{slide.links.map((link,n) => <button className="link-chip" key={`${link.slide}-${n}`} onClick={() => go(link.slide)}>{link.label}<ChevronRight size={13}/><span>{link.slide}</span></button>)}</div>}</section></section>
      <aside className="right-panels"><section className="music-panel">
        <div className="panel-caption"><span><Music2 size={15}/> HUDBA KDYKOLIV</span><span className="pill">MODERÁTOR</span></div>
        <div className="music-track-list">{presenterMusicTracks.map((item, itemIndex) => <button key={item.id} type="button" className={`music-track-button ${musicTrack === itemIndex ? 'active' : ''}`} aria-pressed={musicTrack === itemIndex} onClick={() => void selectMusicTrack(itemIndex)}><span className="music-track-number">{String(itemIndex + 1).padStart(2, '0')}</span><span className="music-track-info"><strong>{item.title}</strong><small>{item.artist}</small></span><Play size={14}/></button>)}</div>
        <div className={`music-status ${musicPlaying ? 'is-playing' : ''}`}><span className="music-status-icon"><Music2 size={18}/></span><span className="music-status-copy"><strong>{presenterMusicTracks[musicTrack]?.title}</strong><small>{musicPlaying ? 'Právě hraje' : musicTime > 0 && musicTime < musicDuration ? 'Pozastaveno' : 'Připraveno k přehrání'}</small></span>{musicPlaying && <span className="playing-dot"/>}</div>
        <button type="button" className="music-play-button" onClick={() => void toggleMusicPlayback()} aria-label={musicPlaying ? 'Pozastavit hudbu' : musicTime > 0 && musicTime < musicDuration ? 'Pokračovat v hudbě' : 'Přehrát hudbu'} aria-pressed={musicPlaying}>{musicPlaying ? <Pause size={16}/> : <Play size={16}/>}<span>{musicPlaying ? 'Pozastavit' : musicTime > 0 && musicTime < musicDuration ? 'Pokračovat' : 'Přehrát'}</span></button>
        <input className="music-seek" type="range" min="0" max={musicDuration || 0} step="0.1" value={Math.min(musicTime, musicDuration || 0)} aria-label="Pozice v hudbě" disabled={!musicDuration} onChange={event => { const time = Number(event.currentTarget.value); if (musicAudio.current) musicAudio.current.currentTime = time; setMusicTime(time); }}/>
        <div className="time-labels music-time-labels"><span>{formatTime(musicTime)}</span><span>{formatTime(musicDuration)}</span></div>
        <div className="music-secondary-controls"><button type="button" onClick={() => void restartMusicTrack()}><RotateCcw size={14}/> Od začátku</button><button type="button" onClick={stopMusicTrack}><Square size={12}/> Zastavit</button></div>
        <div className="music-volume"><Volume2 size={15}/><input type="range" min="0" max="100" value={musicVolume} aria-label="Hlasitost hudby" onChange={event => setMusicVolume(Number(event.currentTarget.value))}/><span>{musicVolume}%</span></div>
        {musicNotice && <p className="music-notice" role="status">{musicNotice}</p>}
      </section><section className="next-panel"><div className="panel-caption"><span>NÁSLEDUJE</span><span>{next ? String(index+1).padStart(2,'0') : 'KONEC'}</span></div>{next ? <button className="next-preview" aria-label="Otevřít následující snímek" onClick={() => go(index+1)}><SlideImage slide={next}/><span className="preview-arrow"><ArrowRight size={18}/></span></button> : <div className="end-preview"><Check size={28}/><p>Konec prezentace</p></div>}<p className="next-title">{next?.title ?? 'Všech 92 snímků je za vámi.'}</p></section>
      <section className="audio-panel"><div className="panel-caption"><span><AudioLines size={15}/> ZVUK SNÍMKU</span><span className="pill">{slideAudio.length} {slideAudio.length === 1 ? 'stopa' : 'stop'}</span></div>{slideAudio.length ? <><div className={`audio-status ${playing ? 'playing' : ''}`}><div className="audio-symbol"><AudioLines size={25}/></div><div><strong>{slideAudio[track]?.label}</strong><span>{playing ? 'Právě hraje' : 'Připraveno k přehrání'}</span></div>{playing && <span className="playing-dot"/>}</div>{slideAudio.length>1 && <div className="track-list">{slideAudio.map((clip,n) => <button key={clip.url} className={`track-button ${track === n ? 'active' : ''}`} onClick={() => void playTrack(n)}><Play size={13}/>{clip.label}<span>{n+1}</span></button>)}</div>}<button
      className="audio-toggle-button"
      onClick={() => void toggleTrackPlayback()}
      aria-label={playing ? 'Pozastavit aktuální ukázku' : 'Přehrát aktuální ukázku'}
      aria-pressed={playing}
    >
      {playing ? <Pause size={16}/> : <Play size={16}/>}
      {playing ? 'Pozastavit' : audioTime > 0 && audioTime < duration ? 'Pokračovat' : 'Přehrát'}
      <kbd>P</kbd>
    </button>
    <input
      className="audio-seek"
      type="range"
      min="0"
      max={duration || 0}
      step="0.1"
      value={Math.min(audioTime, duration || 0)}
      aria-label="Pozice v ukázce"
      disabled={!duration}
      onChange={e => { if (audio.current) audio.current.currentTime = Number(e.currentTarget.value); }}
    />
    <div className="time-labels"><span>{formatTime(audioTime)}</span><span>{formatTime(duration)}</span></div>
    <button className="replay-button" onClick={() => void playTrack(track)}><RotateCcw size={17}/> Přehrát od začátku <kbd>R</kbd></button>
    <button className="stop-button" onClick={() => {audio.current?.pause(); if(audio.current) audio.current.currentTime=0;}}><Square size={12}/> Zastavit zvuk</button></> : <div className="no-audio"><VolumeX size={27}/><strong>Tento snímek je bez zvuku</strong><span>Pokračujte vlastním tempem.</span></div>}<div className="volume-control"><button className="icon-button" aria-label={muted?'Zapnout zvuk':'Ztlumit zvuk'} onClick={() => setMuted(v=>!v)}>{muted?<VolumeX size={18}/>:<Volume2 size={18}/>}</button><input type="range" min="0" max="100" aria-label="Hlasitost" value={volume} onChange={e=>setVolume(Number(e.target.value))}/><span>{muted?0:volume}%</span></div><p className="audio-hint">Při vstupu na zvukový snímek se první stopa spustí od začátku. Play/Pause přepíná přehrávání, posuvník mění pozici a zvuk hraje z tohoto notebooku.</p></section>
      <button className={`black-button ${black?'active':''}`} onClick={() => setBlack(v=>!v)}><Monitor size={17}/><span>{black?'Obnovit promítání':'Zatemnit plátno'}</span><kbd>B</kbd></button><div className="presenter-note"><Monitor size={17}/><p>Tohle je váš soukromý pohled.<br/><span>Diváci vaše ovládání nevidí.</span></p></div></aside></div>
      {notice && <div className="notice" role="status">{notice}<button className="icon-button" aria-label="Zavřít upozornění" onClick={()=>setNotice('')}><X size={16}/></button></div>}
      <footer className="workspace-footer"><span><i/> Připraveno na váš kvíz</span><span>Originální snímky. Žádné účty. Jen prezentace.</span></footer></main></div>
      {(help || grid) && <div className="modal-backdrop" onClick={()=>{setHelp(false);setGrid(false);}}><section className={`modal ${grid?'grid-modal':''}`} role="dialog" aria-modal="true" aria-label={grid?'Přehled snímků':'Jak promítat'} onClick={e=>e.stopPropagation()}><div className="modal-heading"><h2>{grid?'Přehled snímků':'Připraveno k promítání'}</h2><button className="icon-button" aria-label="Zavřít" onClick={()=>{setHelp(false);setGrid(false);}}><X size={20}/></button></div>{grid?<div className="overview-grid">{introMatches && <button key="intro-video" aria-label="Vybrat úvodní video" className={index === 0 ? 'selected' : ''} onClick={()=>{go(0);setGrid(false);}}><div className="intro-overview-thumbnail"><Play size={28}/><strong>VIDEO SMYČKA</strong></div><span>00 · Úvodní video</span></button>}{slides.map(s=><button key={s.id} aria-label={`Vybrat snímek ${s.id}`} className={s.id===index?'selected':''} onClick={()=>{go(s.id);setGrid(false);}}><SlideImage slide={s}/><span>{s.id} · {s.title}</span></button>)}</div>:<><ol className="help-steps"><li>Připojte projektor a nastavte obrazovky na <strong>Rozšířit</strong>, ne Duplikovat.</li><li>Klikněte na <strong>Otevřít promítací okno</strong>, přetáhněte nové okno na projektor a zvolte <strong>Spustit promítání</strong>.</li><li>Na notebooku ovládejte snímky a zvuk. Zvukový výstup notebooku nastavte na HDMI nebo reproduktory.</li></ol><div className="shortcut-table"><span>Další / předchozí</span><span><kbd>←</kbd> <kbd>→</kbd> <kbd>Space</kbd> <kbd>PgUp</kbd> <kbd>PgDn</kbd></span><span>Přehrát / pozastavit zvuk</span><kbd>P</kbd><span>Zvuk od začátku</span><kbd>R</kbd><span>Zatemnit plátno</span><kbd>B</kbd><span>Celá obrazovka aktivního okna</span><kbd>F</kbd><span>Přehled snímků</span><kbd>G</kbd></div><p className="small-note">Obě okna musí být ve stejném prohlížeči na jednom počítači. Prohlížeč může první zvuk vyžadovat spustit tlačítkem. Původní postupné odhalování, časované odpočty a přechody jsou převedené do webových animací.</p></>}</section></div>}
  </div>;
}
