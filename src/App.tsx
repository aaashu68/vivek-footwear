import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import {
  COLLECTIONS,
  CollectionSlug,
  DEFAULT_PUBLIC_CONFIG,
  FOOTWEAR_ITEMS,
  FootwearItem,
  GALLERY_PHOTOS,
  IMAGES,
  PublicStoreConfig,
  TESTIMONIALS,
  WHY_CHOOSE_PILLARS,
} from './data/brandData';
import { Navbar, ActivePage } from './components/Navbar';
import { Footer } from './components/Footer';
import { ShowcaseImage } from './components/ShowcaseImage';
import { ContactSection, EnquirySubject } from './components/ContactSection';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';

const CollectionPage = lazy(() =>
  import('./components/CollectionPage').then((mod) => ({
    default: mod.CollectionPage,
  }))
);
const AboutPage = lazy(() =>
  import('./components/AboutPage').then((mod) => ({ default: mod.AboutPage }))
);
const AdminDashboard = lazy(() =>
  import('./components/AdminDashboard').then((mod) => ({
    default: mod.AdminDashboard,
  }))
);
const SilhouetteModal = lazy(() =>
  import('./components/SilhouetteModal').then((mod) => ({
    default: mod.SilhouetteModal,
  }))
);
const GalleryLightbox = lazy(() =>
  import('./components/GalleryLightbox').then((mod) => ({
    default: mod.GalleryLightbox,
  }))
);

type GalleryCategory = 'All' | 'Footwear' | 'Atelier' | 'Lifestyle';

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>(() =>
    window.location.pathname === '/admin' || window.location.hash === '#admin'
      ? 'admin'
      : 'home'
  );
  const [pendingSection, setPendingSection] = useState<string | null>(null);
  const [selectedCollection, setSelectedCollection] =
    useState<CollectionSlug>('mens');
  const [activeSilhouette, setActiveSilhouette] =
    useState<FootwearItem | null>(null);
  const [galleryFilter, setGalleryFilter] = useState<GalleryCategory>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [prefilledEnquirySubject, setPrefilledEnquirySubject] = useState<
    EnquirySubject | undefined
  >(undefined);
  const [publicConfig, setPublicConfig] =
    useState<PublicStoreConfig>(DEFAULT_PUBLIC_CONFIG);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () =>
      window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/public-config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PublicStoreConfig | null) => {
        if (active && data) {
          setPublicConfig(data);
        }
      })
      .catch(() => {
        // Fallback keeps default empty config
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (activePage !== 'home' || !pendingSection) return;
    const sectionToScroll = pendingSection;
    setPendingSection(null);
    const frameId = requestAnimationFrame(() => {
      const target = document.getElementById(sectionToScroll);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
    return () => cancelAnimationFrame(frameId);
  }, [activePage, pendingSection]);

  const scrollToSection = useCallback(
    (sectionId: string) => {
      if (activePage !== 'home') {
        setPendingSection(sectionId);
        setActivePage('home');
        return;
      }
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [activePage]
  );

  const handleOpenCollection = useCallback((slug: CollectionSlug) => {
    setSelectedCollection(slug);
    setActivePage('collection');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenAboutPage = useCallback(() => {
    setActivePage('about');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenAdminPage = useCallback(() => {
    setActivePage('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleEnquireItem = useCallback(
    (itemName: string) => {
      setActiveSilhouette(null);
      setPrefilledEnquirySubject({ subject: itemName, token: Date.now() });
      scrollToSection('contact');
    },
    [scrollToSection]
  );

  const featuredItems = FOOTWEAR_ITEMS.filter((item) => item.featured);
  const filteredGallery =
    galleryFilter === 'All'
      ? GALLERY_PHOTOS
      : GALLERY_PHOTOS.filter((photo) => photo.category === galleryFilter);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#111110]">
      {/* Demo Key Quota Banner (renders only when gmp-quota-exceeded event fires) */}
      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Navbar
        activePage={activePage}
        instagramUrl={publicConfig.instagramUrl}
        onNavigateHomeSection={scrollToSection}
        onOpenAboutPage={handleOpenAboutPage}
        onOpenCollections={() => handleOpenCollection(selectedCollection)}
        hasQuotaBanner={gmpQuotaExceeded}
      />

      <main>
        {activePage === 'admin' && (
          <Suspense
            fallback={
              <div className="min-h-screen bg-[#FAF8F5] pt-36 text-center text-xs uppercase tracking-[0.18em] text-[#6E665C]">
                Loading Admin Portal…
              </div>
            }
          >
            <AdminDashboard
              onBackHome={() => scrollToSection('home')}
              onConfigUpdated={(updated) => setPublicConfig(updated)}
            />
          </Suspense>
        )}

        {activePage === 'about' && (
          <Suspense
            fallback={
              <div className="min-h-screen bg-[#FAF8F5] pt-36 text-center text-xs uppercase tracking-[0.18em] text-[#6E665C]">
                Loading Atelier Heritage…
              </div>
            }
          >
            <AboutPage
              onBackHome={() => scrollToSection('home')}
              onExploreCollections={() => scrollToSection('collections')}
              onOpenContact={() => scrollToSection('contact')}
            />
          </Suspense>
        )}

        {activePage === 'collection' && (
          <Suspense
            fallback={
              <div className="min-h-screen bg-[#FAF8F5] pt-36 text-center text-xs uppercase tracking-[0.18em] text-[#6E665C]">
                Loading Collection Archive…
              </div>
            }
          >
            <CollectionPage
              selectedSlug={selectedCollection}
              onSelectCollection={handleOpenCollection}
              onBackHome={() => scrollToSection('home')}
              onViewDetails={(item) => setActiveSilhouette(item)}
              onEnquireItem={handleEnquireItem}
            />
          </Suspense>
        )}

        {activePage === 'home' && (
          <>
            {/* 1. HERO SECTION */}
            <section
              id="home"
              className="relative flex min-h-screen w-full items-end overflow-hidden bg-[#111110] pt-24 pb-16 md:items-center md:pb-0"
            >
              <div className="absolute inset-0">
                <ShowcaseImage
                  src={IMAGES.hero}
                  alt="Vivek Footwear handcrafted Italian calfskin oxfords and suede loafers on dark basalt and travertine plinths"
                  fallbackTitle="Vivek Footwear"
                  priority
                  className="h-full w-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/55" />
              </div>

              <div className="relative z-10 mx-auto w-full max-w-[1320px] px-6 md:px-10">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  className="max-w-2xl"
                >
                  <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#C5A46D]">
                    Vivek Footwear · Bespoke Luxury Footwear Atelier
                  </p>
                  <h1 className="mt-4 font-serif text-5xl font-medium tracking-[0.03em] text-[#FAF8F5] sm:text-6xl lg:text-7xl leading-[1.05] text-wrap-balance">
                    STEP INTO YOUR STYLE
                  </h1>
                  <p className="mt-5 max-w-xl text-base leading-relaxed text-[#E3DACB] sm:text-lg">
                    Discover Elegance. Experience Comfort. Define Your Identity.
                  </p>

                  <div className="mt-9 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => scrollToSection('collections')}
                      className="inline-flex min-h-[48px] items-center gap-2.5 bg-[#C5A46D] px-7 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#111110] hover:bg-[#FAF8F5] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A46D]"
                    >
                      <span>Explore Collection</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToSection('contact')}
                      className="inline-flex min-h-[48px] items-center gap-2.5 border border-[#FAF8F5]/60 bg-black/25 px-7 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF8F5] backdrop-blur-sm hover:border-[#C5A46D] hover:text-[#C5A46D] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A46D]"
                    >
                      <span>Contact Us</span>
                    </button>
                  </div>
                </motion.div>
              </div>
            </section>

            {/* 2. ABOUT OUR BRAND */}
            <section id="about" className="bg-[#FAF8F5] py-24 md:py-28">
              <div className="mx-auto max-w-[1320px] px-6 md:px-10">
                <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-stretch">
                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    className="lg:col-span-6 overflow-hidden bg-[#141413] min-h-[340px]"
                  >
                    <ShowcaseImage
                      src={IMAGES.atelier}
                      alt="Master shoemaker inspecting hand-stitched leather sole beside wooden shoe lasts"
                      fallbackTitle="The Atelier Craft"
                      className="h-full w-full object-cover"
                    />
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                    className="lg:col-span-6 flex flex-col justify-center lg:pl-6"
                  >
                    <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#9E7E49]">
                      <span>About Our Brand</span>
                      <span aria-hidden="true">·</span>
                      <span>Est. 1998</span>
                    </div>
                    <h2 className="mt-3 font-serif text-4xl font-medium tracking-tight text-[#111110] md:text-5xl text-balance">
                      Quiet Architectural Form Meets Hand-Lasted Comfort
                    </h2>
                    <p className="mt-6 text-base leading-relaxed text-[#4A443D]">
                      At Vivek Footwear, footwear is treated as enduring sculpture shaped for movement. Every pair begins with full-grain Italian calfskin and vegetable-tanned linings, cut by hand from single hides and shaped over sculpted beechwood lasts.
                    </p>
                    <p className="mt-4 text-base leading-relaxed text-[#4A443D]">
                      Guided by our design philosophy of poised restraint, our artisans balance traditional Goodyear welting and flexible Sacchetto construction so every silhouette delivers remarkable day-long comfort without sacrificing crisp profile lines.
                    </p>

                    <div className="mt-7 flex flex-wrap items-center gap-4 text-xs text-[#6E665C] border-t border-[#E3DACB] pt-6">
                      <span>180+ Hand Operations</span>
                      <span aria-hidden="true">·</span>
                      <span>Full-Grain European Hides</span>
                      <span aria-hidden="true">·</span>
                      <span>Private Store Consultations</span>
                    </div>

                    <div className="mt-7">
                      <button
                        type="button"
                        onClick={handleOpenAboutPage}
                        className="inline-flex min-h-[44px] items-center gap-2.5 bg-[#111110] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF8F5] hover:bg-[#C5A46D] hover:text-[#111110] transition-colors cursor-pointer"
                      >
                        <span>Read More</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </motion.div>
                </div>
              </div>
            </section>

            {/* 3. OUR COLLECTIONS */}
            <section
              id="collections"
              className="bg-[#EFE9DF] py-24 md:py-28 border-y border-[#E3DACB]"
            >
              <div className="mx-auto max-w-[1320px] px-6 md:px-10">
                <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                  <div className="max-w-2xl">
                    <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#9E7E49]">
                      The Archive
                    </p>
                    <h2 className="mt-3 font-serif text-4xl font-medium tracking-tight text-[#111110] md:text-5xl">
                      Our Collections
                    </h2>
                  </div>
                  <p className="max-w-md text-sm leading-relaxed text-[#4A443D]">
                    Six curated footwear disciplines crafted for boardrooms, formal evenings, and effortless weekend travel. Select any collection to explore its silhouettes.
                  </p>
                </div>

                <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                  {COLLECTIONS.map((col, idx) => (
                    <motion.article
                      key={col.slug}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{
                        duration: 0.45,
                        delay: Math.min(idx * 0.05, 0.2),
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      onClick={() => handleOpenCollection(col.slug)}
                      className="group flex flex-col bg-[#FAF8F5] border border-[#DFD5C5] cursor-pointer transition-transform duration-200 hover:-translate-y-0.5"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden bg-[#141413]">
                        <ShowcaseImage
                          src={col.image}
                          alt={col.title}
                          fallbackTitle={col.title}
                          className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                            col.imagePosition ?? 'object-center'
                          }`}
                        />
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-7">
                        <div>
                          <span className="text-xs font-medium text-[#9E7E49] tabular-nums">
                            0{idx + 1}. Collection
                          </span>
                          <h3 className="mt-2 font-serif text-2xl font-medium text-[#111110]">
                            {col.title}
                          </h3>
                          <p className="mt-2.5 text-sm leading-relaxed text-[#4A443D]">
                            {col.shortDesc}
                          </p>
                        </div>

                        <div className="mt-6 border-t border-[#EFE9DF] pt-5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenCollection(col.slug);
                            }}
                            className="inline-flex min-h-[40px] items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#111110] group-hover:text-[#9E7E49] transition-colors cursor-pointer"
                          >
                            <span>Explore Collection</span>
                            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                          </button>
                        </div>
                      </div>
                    </motion.article>
                  ))}
                </div>
              </div>
            </section>

            {/* 4. FEATURED COLLECTION */}
            <section id="featured" className="bg-[#FAF8F5] py-24 md:py-28">
              <div className="mx-auto max-w-[1320px] px-6 md:px-10">
                <div className="flex flex-col gap-4 border-b border-[#E3DACB] pb-8 md:flex-row md:items-end md:justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#9E7E49]">
                      Season Highlights
                    </p>
                    <h2 className="mt-3 font-serif text-4xl font-medium tracking-tight text-[#111110] md:text-5xl">
                      Featured Collection
                    </h2>
                  </div>
                  <p className="max-w-md text-sm leading-relaxed text-[#4A443D]">
                    Exhibition designs crafted for bespoke consultation and private showroom viewing.
                  </p>
                </div>

                <div className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-2">
                  {featuredItems.map((item) => (
                    <article
                      key={item.id}
                      className="group flex flex-col border border-[#E3DACB] bg-white"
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

                      <div className="flex flex-1 flex-col justify-between p-7 sm:p-8">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E665C]">
                            <span>{item.collectionLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span>{item.materials}</span>
                          </div>
                          <h3 className="mt-2 font-serif text-3xl font-medium text-[#111110]">
                            {item.name}
                          </h3>
                          <p className="mt-3 text-sm leading-relaxed text-[#4A443D]">
                            {item.description}
                          </p>
                        </div>

                        <div className="mt-7 flex flex-col items-start gap-4 border-t border-[#EFE9DF] pt-5 sm:flex-row sm:items-center sm:justify-between">
                          <span className="text-xs text-[#6E665C]">
                            {item.construction}
                          </span>
                          <button
                            type="button"
                            onClick={() => setActiveSilhouette(item)}
                            className="inline-flex min-h-[44px] items-center gap-2 bg-[#111110] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] hover:bg-[#C5A46D] hover:text-[#111110] transition-colors cursor-pointer shrink-0"
                          >
                            <span>View Details</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            {/* 5. WHY CHOOSE US */}
            <section className="bg-[#111110] py-24 text-[#FAF8F5] md:py-28">
              <div className="mx-auto max-w-[1320px] px-6 md:px-10">
                <div className="max-w-2xl">
                  <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#C5A46D]">
                    The Vivek Footwear Standard
                  </p>
                  <h2 className="mt-3 font-serif text-4xl font-medium tracking-tight text-[#FAF8F5] md:text-5xl text-balance">
                    Why Discerning Patrons Choose Us
                  </h2>
                </div>

                <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                  {WHY_CHOOSE_PILLARS.map((pillar) => (
                    <div
                      key={pillar.number}
                      className="flex flex-col justify-between border border-[#2A2825] bg-[#181715] p-8 transition-colors hover:border-[#C5A46D]/60"
                    >
                      <div>
                        <span className="font-serif text-3xl text-[#C5A46D] tabular-nums">
                          {pillar.number}
                        </span>
                        <h3 className="mt-5 font-serif text-2xl font-medium text-[#FAF8F5]">
                          {pillar.title}
                        </h3>
                        <p className="mt-3 text-sm leading-relaxed text-[#B8B0A4]">
                          {pillar.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* 6. BRAND GALLERY */}
            <section id="gallery" className="bg-[#FAF8F5] py-24 md:py-28">
              <div className="mx-auto max-w-[1320px] px-6 md:px-10">
                <div className="flex flex-col gap-6 border-b border-[#E3DACB] pb-8 md:flex-row md:items-end md:justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#9E7E49]">
                      Editorial Lookbook
                    </p>
                    <h2 className="mt-3 font-serif text-4xl font-medium tracking-tight text-[#111110] md:text-5xl">
                      Brand Gallery
                    </h2>
                  </div>

                  {/* Interactive Filter Buttons */}
                  <div
                    role="group"
                    aria-label="Filter gallery photographs"
                    className="flex flex-wrap items-center gap-1.5"
                  >
                    {(
                      [
                        'All',
                        'Footwear',
                        'Atelier',
                        'Lifestyle',
                      ] as GalleryCategory[]
                    ).map((cat) => {
                      const active = galleryFilter === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setGalleryFilter(cat)}
                          className={`min-h-[40px] px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-[#111110] text-[#FAF8F5]'
                              : 'bg-[#EFE9DF] text-[#4A443D] hover:bg-[#E3DACB] hover:text-[#111110]'
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3 md:auto-rows-[280px]">
                  {filteredGallery.map((photo, index) => (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() => setLightboxIndex(index)}
                      className={`group relative min-h-[260px] overflow-hidden bg-[#141413] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A46D] ${
                        galleryFilter === 'All' ? photo.aspectClass : ''
                      }`}
                    >
                      <ShowcaseImage
                        src={photo.image}
                        alt={photo.title}
                        fallbackTitle={photo.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-95" />
                      <div className="absolute inset-x-0 bottom-0 p-6 text-[#FAF8F5]">
                        <p className="text-xs text-[#C5A46D]">
                          {photo.category} · {photo.credit}
                        </p>
                        <h3 className="mt-1 font-serif text-2xl font-medium">
                          {photo.title}
                        </h3>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* 7. TESTIMONIALS */}
            <section className="bg-[#EFE9DF] py-24 md:py-28 border-t border-[#E3DACB]">
              <div className="mx-auto max-w-[1320px] px-6 md:px-10">
                <div className="max-w-2xl">
                  <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#9E7E49]">
                    Patron Reflections
                  </p>
                  <h2 className="mt-3 font-serif text-4xl font-medium tracking-tight text-[#111110] md:text-5xl">
                    Words From Our Patrons
                  </h2>
                </div>

                <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-3">
                  {TESTIMONIALS.map((item) => (
                    <blockquote
                      key={item.id}
                      className="flex flex-col justify-between border border-[#DFD5C5] bg-[#FAF8F5] p-8"
                    >
                      <div>
                        <p className="text-xs text-[#9E7E49]">
                          {item.silhouetteNote}
                        </p>
                        <p className="mt-4 font-serif text-xl italic leading-relaxed text-[#111110]">
                          &ldquo;{item.quote}&rdquo;
                        </p>
                      </div>

                      <footer className="mt-8 border-t border-[#E3DACB] pt-5">
                        <p className="text-sm font-semibold text-[#111110]">
                          {item.author}
                        </p>
                        <p className="mt-0.5 text-xs text-[#6E665C]">
                          {item.role} · {item.organization}
                        </p>
                      </footer>
                    </blockquote>
                  ))}
                </div>
              </div>
            </section>

            {/* 8. CONTACT SECTION */}
            <ContactSection
              prefilledSubject={prefilledEnquirySubject}
              publicConfig={publicConfig}
              onOpenAdmin={handleOpenAdminPage}
            />
          </>
        )}
      </main>

      <Footer
        publicConfig={publicConfig}
        onNavigateHomeSection={scrollToSection}
        onSelectCollection={handleOpenCollection}
        onOpenAboutPage={handleOpenAboutPage}
        onOpenAdminPage={handleOpenAdminPage}
      />

      {activePage !== 'admin' && (
        <FloatingWhatsApp
          config={publicConfig}
          onOpenAdmin={handleOpenAdminPage}
        />
      )}

      <Suspense fallback={null}>
        <SilhouetteModal
          item={activeSilhouette}
          onClose={() => setActiveSilhouette(null)}
          onEnquire={handleEnquireItem}
        />
      </Suspense>

      <Suspense fallback={null}>
        <GalleryLightbox
          photos={filteredGallery}
          activeIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onChangeIndex={(idx) => setLightboxIndex(idx)}
        />
      </Suspense>
    </div>
  );
}
