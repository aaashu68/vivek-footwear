import {
  Instagram,
  Facebook,
  MessageCircle,
  MapPin,
  Phone,
  Mail,
} from 'lucide-react';
import {
  BRAND_INFO,
  buildWhatsAppUrl,
  COLLECTIONS,
  CollectionSlug,
  getSafeExternalUrl,
  PublicStoreConfig,
} from '../data/brandData';

interface FooterProps {
  publicConfig: PublicStoreConfig;
  onNavigateHomeSection: (sectionId: string) => void;
  onSelectCollection: (slug: CollectionSlug) => void;
  onOpenAboutPage: () => void;
  onOpenAdminPage: () => void;
}

export function Footer({
  publicConfig,
  onNavigateHomeSection,
  onSelectCollection,
  onOpenAboutPage,
  onOpenAdminPage,
}: FooterProps) {
  const whatsappHref = buildWhatsAppUrl(publicConfig.whatsappNumber);
  const instagramHref = getSafeExternalUrl(
    publicConfig.instagramUrl,
    BRAND_INFO.instagramUrl
  );
  const facebookHref = getSafeExternalUrl(
    publicConfig.facebookUrl,
    BRAND_INFO.facebookUrl
  );

  return (
    <footer className="bg-[#111110] text-[#FAF8F5] border-t border-[#2A2825]">
      <div className="mx-auto max-w-[1320px] px-6 py-16 md:px-10 md:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div>
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                onNavigateHomeSection('home');
              }}
              className="font-serif text-2xl font-semibold tracking-[0.08em] text-[#FAF8F5]"
            >
              VIVEK FOOTWEAR
            </a>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#B8B0A4]">
              An international luxury footwear house dedicated to Italian calfskin craft, ergonomic elegance, and quiet sartorial authority.
            </p>
            <div className="mt-6 flex items-center gap-3">
              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Chat with Vivek Footwear on WhatsApp"
                  className="inline-flex h-10 w-10 items-center justify-center border border-[#2F2D29] text-[#E3DACB] transition-colors hover:border-[#C5A46D] hover:text-[#C5A46D]"
                >
                  <MessageCircle className="h-4 w-4" />
                </a>
              )}
              <a
                href={instagramHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Vivek Footwear on Instagram"
                title="Instagram"
                className="inline-flex h-10 w-10 items-center justify-center border border-[#2F2D29] text-[#E3DACB] transition-all duration-200 hover:scale-105 hover:border-[#C5A46D] hover:text-[#C5A46D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A46D]"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href={facebookHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Vivek Footwear on Facebook"
                title="Facebook"
                className="inline-flex h-10 w-10 items-center justify-center border border-[#2F2D29] text-[#E3DACB] transition-all duration-200 hover:scale-105 hover:border-[#C5A46D] hover:text-[#C5A46D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A46D]"
              >
                <Facebook className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Navigation */}
          <div>
            <h3 className="font-serif text-lg font-medium text-[#C5A46D]">
              Quick Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B8B0A4]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateHomeSection('home')}
                  className="hover:text-[#FAF8F5] transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenAboutPage}
                  className="hover:text-[#FAF8F5] transition-colors cursor-pointer"
                >
                  About Our Brand
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateHomeSection('collections')}
                  className="hover:text-[#FAF8F5] transition-colors cursor-pointer"
                >
                  Our Collections
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateHomeSection('featured')}
                  className="hover:text-[#FAF8F5] transition-colors cursor-pointer"
                >
                  Featured Silhouettes
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateHomeSection('gallery')}
                  className="hover:text-[#FAF8F5] transition-colors cursor-pointer"
                >
                  Brand Gallery
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateHomeSection('contact')}
                  className="hover:text-[#FAF8F5] transition-colors cursor-pointer"
                >
                  Contact &amp; Enquiries
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenAdminPage}
                  className="hover:text-[#C5A46D] transition-colors cursor-pointer"
                >
                  Admin Portal
                </button>
              </li>
            </ul>
          </div>

          {/* Collections Links */}
          <div>
            <h3 className="font-serif text-lg font-medium text-[#C5A46D]">
              Collections
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B8B0A4]">
              {COLLECTIONS.map((col) => (
                <li key={col.slug}>
                  <button
                    type="button"
                    onClick={() => onSelectCollection(col.slug)}
                    className="hover:text-[#FAF8F5] transition-colors cursor-pointer"
                  >
                    {col.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="font-serif text-lg font-medium text-[#C5A46D]">
              Flagship Footwear Store
            </h3>
            <ul className="mt-4 space-y-3.5 text-sm text-[#B8B0A4]">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A46D]" />
                <span>
                  {publicConfig.address || 'Configure BUSINESS_ADDRESS in .env or Admin Portal'}
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-[#C5A46D]" />
                {publicConfig.phone ? (
                  <a
                    href={`tel:${publicConfig.phone.replace(/[^\d+]/g, '')}`}
                    className="hover:text-[#FAF8F5] transition-colors tabular-nums"
                  >
                    {publicConfig.phone}
                  </a>
                ) : (
                  <span>Configure BUSINESS_PHONE</span>
                )}
              </li>
              {whatsappHref && (
                <li className="flex items-center gap-3">
                  <MessageCircle className="h-4 w-4 shrink-0 text-[#C5A46D]" />
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#FAF8F5] transition-colors"
                  >
                    WhatsApp Support
                  </a>
                </li>
              )}
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-[#C5A46D]" />
                {publicConfig.email ? (
                  <a
                    href={`mailto:${publicConfig.email}`}
                    className="hover:text-[#FAF8F5] transition-colors"
                  >
                    {publicConfig.email}
                  </a>
                ) : (
                  <span>Configure BUSINESS_EMAIL</span>
                )}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[#262421] pt-8 text-xs text-[#8C8478] sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} Vivek Footwear Atelier. All rights reserved.</p>
          <p>Bespoke Footwear Brand &amp; Flagship Store</p>
        </div>
      </div>
    </footer>
  );
}
