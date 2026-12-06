import { useEffect } from 'react';
import { X, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { FootwearItem } from '../data/brandData';
import { ShowcaseImage } from './ShowcaseImage';

interface SilhouetteModalProps {
  item: FootwearItem | null;
  onClose: () => void;
  onEnquire: (itemName: string) => void;
}

export function SilhouetteModal({ item, onClose, onEnquire }: SilhouetteModalProps) {
  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [item, onClose]);

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm md:p-8"
          role="dialog"
          aria-modal="true"
          aria-labelledby="silhouette-modal-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 12 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative grid max-h-[90vh] w-full max-w-4xl grid-cols-1 overflow-y-auto bg-[#FAF8F5] text-[#111110] shadow-2xl md:grid-cols-12"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close design dossier"
              className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center bg-white/90 text-[#111110] border border-[#E3DACB] hover:bg-[#111110] hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="md:col-span-6 bg-[#EFE9DF] min-h-[280px]">
              <ShowcaseImage
                src={item.image}
                alt={item.name}
                fallbackTitle={item.name}
                className={`h-full w-full object-cover ${item.imagePosition ?? 'object-center'}`}
              />
            </div>

            <div className="flex flex-col justify-between p-7 md:col-span-6 md:p-10">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#6E665C]">
                  <span>{item.collectionLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.origin}</span>
                </div>

                <h2
                  id="silhouette-modal-title"
                  className="mt-2 font-serif text-3xl font-medium text-[#111110]"
                >
                  {item.name}
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-[#4A443D]">
                  {item.description}
                </p>

                <dl className="mt-6 space-y-3 border-t border-[#E3DACB] pt-5 text-sm">
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[#6E665C]">
                      Upper &amp; Lining
                    </dt>
                    <dd className="mt-0.5 text-[#111110]">{item.materials}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[#6E665C]">
                      Construction
                    </dt>
                    <dd className="mt-0.5 text-[#111110]">{item.construction}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[#6E665C]">
                      Last Profile
                    </dt>
                    <dd className="mt-0.5 text-[#111110]">{item.lastShape}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[#6E665C]">
                      Available Leather Finishes
                    </dt>
                    <dd className="mt-0.5 text-[#111110]">
                      {item.finishes.join(' · ')}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-8 border-t border-[#E3DACB] pt-6">
                <p className="text-xs text-[#6E665C]">
                  Presented exclusively for private consultation and bespoke fitting at our flagship footwear store.
                </p>
                <button
                  type="button"
                  onClick={() => onEnquire(item.name)}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 bg-[#111110] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#FAF8F5] hover:bg-[#C5A46D] hover:text-[#111110] transition-colors cursor-pointer"
                >
                  <span>Enquire About This Design</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
