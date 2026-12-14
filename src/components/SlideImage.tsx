import type { Slide } from '@/data/deck';
import { QuestionArtwork } from '@/components/QuestionArtwork';
export function SlideImage({ slide, priority = false }: { slide: Slide; priority?: boolean }) {
  return (
    <span className="slide-frame">
      <img className="slide-image" src={slide.image} alt={`Snímek ${slide.id}: ${slide.title}`} width={1600} height={1200} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} draggable={false} />
      <QuestionArtwork slide={slide} showAnswers />
    </span>
  );
}
