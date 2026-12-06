import { useState, useEffect } from 'react';
import { Menu, X, Instagram } from 'lucide-react';
import { BRAND_INFO, getSafeExternalUrl } from '../data/brandData';

export type ActivePage = 'home' | 'about' | 'collection' | 'admin';

interface NavbarProps {
  activePage: ActivePage;
  instagramUrl?: string;
  onNavigateHomeSection: (sectionId: string) => void;
  onOpenAboutPage: () => void;
  onOpenCollections: () => void;
  hasQuotaBanner?: boolean;
}

export function Navbar({
  activePage,
  instagramUrl = BRAND_INFO.instagramUrl,
  onNavigateHomeSection,
  onOpenAboutPage,
  onOpenCollections,
  hasQuotaBanner = false,
}: NavbarProps) {
  const instagramHref = getSafeExternalUrl(
    instagramUrl,
    BRAND_INFO.instagramUrl
  );
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isLightHeader = scrolled || activePage !== 'home';

  const handleLink = (action: () => void) => {
    setMobileMenuOpen(false);
    action();
  };

  return (
    <header
      className={`fixed left-0 right-0 z-40 transition-colors duration-200 ${
        hasQuotaBanner ? 'top-[40px]' : 'top-0'
      } ${
        isLightHeader
          ? 'bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#E3DACB] text-[#111110]'
          : 'bg-gradient-to-b from-black/70 to-transparent text-white'
      }`}
    >
      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-8 px-5 py-3.5 md:px-10">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleLink(() => onNavigateHomeSection('home'));
          }}
          className="font-serif text-2xl font-semibold tracking-[0.06em] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C5A46D]"
        >
          VIVEK FOOTWEAR
        </a>

        {/* Zone 2: 5 clean single-line navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-7 text-sm font-medium"
        >
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleLink(() => onNavigateHomeSection('home'));
            }}
            className={`relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#C5A46D] after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-0 after:bg-[#C5A46D] after:transition-all hover:after:w-full ${
              activePage === 'home' ? 'after:w-full' : ''
            }`}
          >
            Home
          </a>
          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault();
              handleLink(() =>
                activePage === 'about'
                  ? onOpenAboutPage()
                  : onNavigateHomeSection('about')
              );
            }}
            className={`relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#C5A46D] after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-0 after:bg-[#C5A46D] after:transition-all hover:after:w-full ${
              activePage === 'about' ? 'text-[#C5A46D] after:w-full' : ''
            }`}
          >
            About Us
          </a>
          <a
            href="#collections"
            onClick={(e) => {
              e.preventDefault();
              handleLink(() =>
                activePage === 'collection'
                  ? onOpenCollections()
                  : onNavigateHomeSection('collections')
              );
            }}
            className={`relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#C5A46D] after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-0 after:bg-[#C5A46D] after:transition-all hover:after:w-full ${
              activePage === 'collection' ? 'text-[#C5A46D] after:w-full' : ''
            }`}
          >
            Collections
          </a>
          <a
            href="#gallery"
            onClick={(e) => {
              e.preventDefault();
              handleLink(() => onNavigateHomeSection('gallery'));
            }}
            className="relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#C5A46D] after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-0 after:bg-[#C5A46D] after:transition-all hover:after:w-full"
          >
            Gallery
          </a>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              handleLink(() => onNavigateHomeSection('contact'));
            }}
            className="relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#C5A46D] after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-0 after:bg-[#C5A46D] after:transition-all hover:after:w-full"
          >
            Contact Us
          </a>
        </nav>

        {/* Zone 3: 1 primary action + responsive mobile menu button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLink(() => onNavigateHomeSection('contact'))}
            className={`hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold tracking-wider uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A46D] ${
              isLightHeader
                ? 'bg-[#111110] text-[#FAF8F5] hover:bg-[#C5A46D] hover:text-[#111110]'
                : 'bg-[#C5A46D] text-[#111110] hover:bg-[#FAF8F5]'
            }`}
          >
            Contact Us
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-11 w-11 items-center justify-center lg:hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C5A46D]"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#E3DACB] bg-[#FAF8F5] px-6 py-6 text-[#111110] lg:hidden shadow-lg">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => handleLink(() => onNavigateHomeSection('home'))}
              className="flex min-h-[44px] items-center justify-between border-b border-[#EFE9DF] py-2 text-left font-serif text-xl cursor-pointer hover:text-[#9E7E49]"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleLink(() => onNavigateHomeSection('about'))}
              className="flex min-h-[44px] items-center justify-between border-b border-[#EFE9DF] py-2 text-left font-serif text-xl cursor-pointer hover:text-[#9E7E49]"
            >
              About Us
            </button>
            <button
              type="button"
              onClick={() => handleLink(() => onNavigateHomeSection('collections'))}
              className="flex min-h-[44px] items-center justify-between border-b border-[#EFE9DF] py-2 text-left font-serif text-xl cursor-pointer hover:text-[#9E7E49]"
            >
              Collections
            </button>
            <button
              type="button"
              onClick={() => handleLink(() => onNavigateHomeSection('gallery'))}
              className="flex min-h-[44px] items-center justify-between border-b border-[#EFE9DF] py-2 text-left font-serif text-xl cursor-pointer hover:text-[#9E7E49]"
            >
              Gallery
            </button>
            <button
              type="button"
              onClick={() => handleLink(() => onNavigateHomeSection('contact'))}
              className="flex min-h-[44px] items-center justify-between border-b border-[#EFE9DF] py-2 text-left font-serif text-xl cursor-pointer hover:text-[#9E7E49]"
            >
              Contact Us
            </button>
            <a
              href={instagramHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center justify-between border-b border-[#EFE9DF] py-2 text-left font-serif text-xl hover:text-[#9E7E49]"
            >
              <span>Instagram</span>
              <Instagram className="h-4 w-4 text-[#9E7E49]" />
            </a>
            <button
              type="button"
              onClick={() => handleLink(() => onNavigateHomeSection('contact'))}
              className="mt-3 w-full bg-[#111110] px-6 py-3.5 text-center text-xs font-semibold uppercase tracking-widest text-[#FAF8F5] cursor-pointer hover:bg-[#C5A46D] hover:text-[#111110] transition-colors"
            >
              Contact Us
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
