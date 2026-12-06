import { ArrowLeft, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { IMAGES } from '../data/brandData';
import { ShowcaseImage } from './ShowcaseImage';

interface AboutPageProps {
  onBackHome: () => void;
  onExploreCollections: () => void;
  onOpenContact: () => void;
}

const ATELIER_STAGES = [
  {
    step: '01',
    title: 'Anatomical Last Carving',
    detail:
      'Every silhouette begins on sculpted beechwood lasts shaped for balanced weight distribution across heel, arch, and metatarsal flex points.',
  },
  {
    step: '02',
    title: 'Single-Hide Pattern Clicking',
    detail:
      'Master clickers inspect each full-grain European calfskin and reverse suede hide under natural north light, cutting matching pairs from the tightest back-bend grain.',
  },
  {
    step: '03',
    title: 'Hand-Welted & Sacchetto Assembly',
    detail:
      'Depending on the silhouette, uppers are secured via 270-degree Goodyear welts over natural cork beds or stitched in supple Sacchetto construction.',
  },
  {
    step: '04',
    title: 'Twelve-Coat Beeswax Patina',
    detail:
      'Finishing artisans layer natural waxes, essential oils, and mineral pigments by hand to create depth that evolves gracefully across years of wear.',
  },
];

export function AboutPage({
  onBackHome,
  onExploreCollections,
  onOpenContact,
}: AboutPageProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="min-h-screen bg-[#FAF8F5] pt-24 pb-24"
    >
      <div className="mx-auto max-w-[1320px] px-6 md:px-10">
        <div className="border-b border-[#E3DACB] pb-6">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#6E665C] hover:text-[#111110] transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Brand Showcase</span>
          </button>
        </div>

        {/* Brand Philosophy Hero Split */}
        <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#9E7E49]">
              Our Heritage · Since 1998
            </p>
            <h1 className="mt-4 font-serif text-4xl font-medium tracking-tight text-[#111110] md:text-5xl text-balance">
              Crafted for Permanence, Poise, and Quiet Distinction
            </h1>
            <p className="mt-6 text-base leading-relaxed text-[#4A443D]">
              Vivek Footwear was founded on a singular conviction: exceptional footwear should never ask you to choose between sculptural form and enduring all-day comfort. Every pair crafted by our footwear brand reflects decades of collaboration between Italian pattern makers and master cordwainers.
            </p>
            <p className="mt-4 text-base leading-relaxed text-[#4A443D]">
              Rather than chasing seasonal excess, we curate timeless silhouettes—each hand-finished in limited batches and offered exclusively through private brand consultations and showroom viewings.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onExploreCollections}
                className="inline-flex items-center gap-2 bg-[#111110] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#FAF8F5] hover:bg-[#C5A46D] hover:text-[#111110] transition-colors cursor-pointer"
              >
                <span>Explore Collections</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onOpenContact}
                className="inline-flex items-center gap-2 border border-[#111110] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#111110] hover:bg-[#EFE9DF] transition-colors cursor-pointer"
              >
                <span>Visit Our Footwear Store</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 overflow-hidden bg-[#141413]">
            <ShowcaseImage
              src={IMAGES.atelier}
              alt="Vivek Footwear master cordwainer inspecting hand-welted sole inside the atelier"
              fallbackTitle="Vivek Footwear Atelier"
              priority
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* Four-Stage Shoemaking Philosophy */}
        <div className="mt-24 border-t border-[#E3DACB] pt-16">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#9E7E49]">
              The Atelier Method
            </p>
            <h2 className="mt-3 font-serif text-3xl font-medium text-[#111110] md:text-4xl">
              Four Pillars of Construction
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
            {ATELIER_STAGES.map((stage) => (
              <div
                key={stage.step}
                className="border border-[#E3DACB] bg-white p-8 md:p-10"
              >
                <span className="font-serif text-3xl text-[#C5A46D] tabular-nums">
                  {stage.step}
                </span>
                <h3 className="mt-3 font-serif text-2xl font-medium text-[#111110]">
                  {stage.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#4A443D]">
                  {stage.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
