import { ArrowLeft, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import {
  COLLECTIONS,
  CollectionSlug,
  FOOTWEAR_ITEMS,
  FootwearItem,
} from '../data/brandData';
import { ShowcaseImage } from './ShowcaseImage';

interface CollectionPageProps {
  selectedSlug: CollectionSlug;
  onSelectCollection: (slug: CollectionSlug) => void;
  onBackHome: () => void;
  onViewDetails: (item: FootwearItem) => void;
  onEnquireItem: (itemName: string) => void;
}

export function CollectionPage({
  selectedSlug,
  onSelectCollection,
  onBackHome,
  onViewDetails,
  onEnquireItem,
}: CollectionPageProps) {
  const activeCollection =
    COLLECTIONS.find((c) => c.slug === selectedSlug) ?? COLLECTIONS[0];

  const displayItems = FOOTWEAR_ITEMS.filter(
    (item) => item.collection === activeCollection.slug
  );

  return (
    <motion.div
      key={activeCollection.slug}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="min-h-screen bg-[#FAF8F5] pt-24 pb-24"
    >
      <div className="mx-auto max-w-[1320px] px-6 md:px-10">
        {/* Top Breadcrumb & Collection Switcher */}
        <div className="flex flex-col gap-6 border-b border-[#E3DACB] pb-8 md:flex-row md:items-center md:justify-between">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#6E665C] hover:text-[#111110] transition-colors cursor-pointer self-start"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Brand Showcase</span>
          </button>

          <div
            role="tablist"
            aria-label="Collection Categories"
            className="flex flex-wrap items-center gap-1.5"
          >
            {COLLECTIONS.map((col) => {
              const active = col.slug === activeCollection.slug;
              return (
                <button
                  key={col.slug}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectCollection(col.slug)}
                  className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#111110] text-[#FAF8F5]'
                      : 'bg-[#EFE9DF] text-[#4A443D] hover:bg-[#E3DACB] hover:text-[#111110]'
                  }`}
                >
                  {col.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Collection Editorial Header Split */}
        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between bg-[#EFE9DF] p-8 md:p-12">
            <div>
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#9E7E49]">
                Vivek Footwear Archive · {activeCollection.title}
              </p>
              <h1 className="mt-4 font-serif text-4xl font-medium tracking-tight text-[#111110] md:text-5xl text-balance">
                {activeCollection.title}
              </h1>
              <p className="mt-5 text-base leading-relaxed text-[#4A443D]">
                {activeCollection.editorialIntro}
              </p>
            </div>

            <div className="mt-10 border-t border-[#D8CEBE] pt-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6E665C]">
                Craftsmanship Specification
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#111110]">
                {activeCollection.craftHighlight}
              </p>
              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => onEnquireItem(activeCollection.title)}
                  className="inline-flex items-center gap-2 bg-[#111110] px-6 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-[#FAF8F5] hover:bg-[#C5A46D] hover:text-[#111110] transition-colors cursor-pointer"
                >
                  <span>Request Private Viewing</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 overflow-hidden bg-[#141413] min-h-[340px]">
            <ShowcaseImage
              src={activeCollection.image}
              alt={`${activeCollection.title} luxury footwear showcase`}
              fallbackTitle={activeCollection.title}
              priority
              className={`h-full w-full object-cover ${activeCollection.imagePosition ?? 'object-center'}`}
            />
          </div>
        </div>

        {/* Curated Silhouettes in this Collection */}
        <div className="mt-20">
          <div className="flex flex-col gap-2 border-b border-[#E3DACB] pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#9E7E49]">
                Curated Designs
              </p>
              <h2 className="mt-1 font-serif text-3xl font-medium text-[#111110]">
                Signature Silhouettes
              </h2>
            </div>
            <p className="text-xs text-[#6E665C]">
              Exhibition Showcase Only · Available for In-Store Fitting
            </p>
          </div>

          <div
            className={`mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 ${
              displayItems.length <= 2 ? 'lg:grid-cols-2' : 'lg:grid-cols-3'
            }`}
          >
            {displayItems.map((item) => (
              <article
                key={item.id}
                className="group flex flex-col bg-white border border-[#E3DACB] transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFE9DF]">
                  <ShowcaseImage
                    src={item.image}
                    alt={item.name}
                    fallbackTitle={item.name}
                    className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                      item.imagePosition ?? 'object-center'
                    }`}
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-7">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#6E665C]">
                      <span>{item.collectionLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.origin}</span>
                    </div>
                    <h3 className="mt-2 font-serif text-2xl font-medium text-[#111110]">
                      {item.name}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#4A443D]">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#EFE9DF] pt-5">
                    <button
                      type="button"
                      onClick={() => onViewDetails(item)}
                      className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#111110] hover:text-[#9E7E49] transition-colors cursor-pointer"
                    >
                      <span>View Details</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEnquireItem(item.name)}
                      className="text-xs font-medium text-[#6E665C] underline underline-offset-4 hover:text-[#111110] cursor-pointer"
                    >
                      Enquire
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
