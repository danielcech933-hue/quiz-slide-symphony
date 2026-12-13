import type { Slide } from '@/data/deck';
export function SlideImage({ slide, priority = false }: { slide: Slide; priority?: boolean }) {
  return <img className="slide-image" src={slide.image} alt={`Snímek ${slide.id}: ${slide.title}`} width={1600} height={1200} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} draggable={false} />;
}
