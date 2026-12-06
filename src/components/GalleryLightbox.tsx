import { useEffect } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GalleryPhoto } from '../data/brandData';
import { ShowcaseImage } from './ShowcaseImage';

interface GalleryLightboxProps {
  photos: GalleryPhoto[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
}

export function GalleryLightbox({
  photos,
  activeIndex,
  onClose,
  onChangeIndex,
}: GalleryLightboxProps) {
  const isOpen = activeIndex !== null && photos[activeIndex] !== undefined;
  const activePhoto = isOpen && activeIndex !== null ? photos[activeIndex] : null;

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') {
        onChangeIndex((activeIndex - 1 + photos.length) % photos.length);
      }
      if (e.key === 'ArrowRight') {
        onChangeIndex((activeIndex + 1) % photos.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, activeIndex, photos.length, onClose, onChangeIndex]);

  return (
    <AnimatePresence>
      {activePhoto && activeIndex !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          onClick={onClose}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#0B0B0A]/95 p-4 text-[#FAF8F5] backdrop-blur-md md:p-8"
        >
          {/* Top Bar */}
          <div
            className="flex items-center justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-xs text-[#B8B0A4] tabular-nums">
              <span>{activePhoto.category}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>
                {activeIndex + 1} / {photos.length}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close gallery lightbox"
              className="inline-flex h-11 w-11 items-center justify-center border border-[#322F2B] text-[#FAF8F5] hover:border-[#C5A46D] hover:text-[#C5A46D] transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Main Photo Stage */}
          <div
            className="relative mx-auto flex max-h-[72vh] w-full max-w-5xl items-center justify-center my-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() =>
                onChangeIndex((activeIndex - 1 + photos.length) % photos.length)
              }
              aria-label="Previous gallery photograph"
              className="mr-3 hidden h-11 w-11 shrink-0 items-center justify-center border border-[#322F2B] text-[#FAF8F5] hover:border-[#C5A46D] hover:text-[#C5A46D] transition-colors sm:inline-flex cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div className="max-h-[70vh] overflow-hidden bg-[#141413]">
              <ShowcaseImage
                src={activePhoto.image}
                alt={activePhoto.title}
                fallbackTitle={activePhoto.title}
                className="max-h-[70vh] w-auto object-contain"
              />
            </div>

            <button
              type="button"
              onClick={() => onChangeIndex((activeIndex + 1) % photos.length)}
              aria-label="Next gallery photograph"
              className="ml-3 hidden h-11 w-11 shrink-0 items-center justify-center border border-[#322F2B] text-[#FAF8F5] hover:border-[#C5A46D] hover:text-[#C5A46D] transition-colors sm:inline-flex cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* Caption Footer + Mobile Navigation */}
          <div
            className="mx-auto flex w-full max-w-4xl flex-col items-start justify-between gap-4 border-t border-[#262421] pt-4 sm:flex-row sm:items-end"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <h3 className="font-serif text-2xl font-medium text-[#FAF8F5]">
                {activePhoto.title}
              </h3>
              <p className="mt-1 text-sm text-[#B8B0A4]">{activePhoto.caption}</p>
            </div>
            <div className="flex w-full items-center justify-between gap-4 sm:w-auto sm:justify-end">
              <p className="text-xs text-[#C5A46D] shrink-0">{activePhoto.credit}</p>
              <div className="flex items-center gap-2 sm:hidden">
                <button
                  type="button"
                  onClick={() =>
                    onChangeIndex((activeIndex - 1 + photos.length) % photos.length)
                  }
                  aria-label="Previous gallery photograph"
                  className="inline-flex h-11 w-11 items-center justify-center border border-[#322F2B] text-[#FAF8F5] hover:border-[#C5A46D] hover:text-[#C5A46D] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => onChangeIndex((activeIndex + 1) % photos.length)}
                  aria-label="Next gallery photograph"
                  className="inline-flex h-11 w-11 items-center justify-center border border-[#322F2B] text-[#FAF8F5] hover:border-[#C5A46D] hover:text-[#C5A46D] transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
