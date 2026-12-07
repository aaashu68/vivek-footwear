import { lazy, Suspense } from 'react';
import {
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  Instagram,
  Facebook,
  ArrowRight,
} from 'lucide-react';
import {
  BRAND_INFO,
  buildWhatsAppUrl,
  getSafeExternalUrl,
  PublicStoreConfig,
} from '../data/brandData';

const BoutiqueMap = lazy(() =>
  import('./BoutiqueMap').then((mod) => ({ default: mod.BoutiqueMap }))
);

export interface EnquirySubject {
  subject: string;
  token: number;
}

interface ContactSectionProps {
  prefilledSubject?: EnquirySubject;
  publicConfig: PublicStoreConfig;
  onOpenAdmin?: () => void;
}

export function ContactSection({
  prefilledSubject,
  publicConfig,
  onOpenAdmin,
}: ContactSectionProps) {
  const cleanWhatsapp = publicConfig.whatsappNumber.replace(/\D/g, '');
  const whatsappHref = buildWhatsAppUrl(
    publicConfig.whatsappNumber,
    prefilledSubject?.subject
  );
  const whatsappConfigured = Boolean(whatsappHref);
  const instagramHref = getSafeExternalUrl(
    publicConfig.instagramUrl,
    BRAND_INFO.instagramUrl
  );
  const facebookHref = getSafeExternalUrl(
    publicConfig.facebookUrl,
    BRAND_INFO.facebookUrl
  );

  return (
    <section
      id="contact"
      className="bg-[#FAF8F5] py-24 md:py-28 border-t border-[#E3DACB]"
    >
      <div className="mx-auto max-w-[1320px] px-6 md:px-10">
        {/* Section Heading */}
        <div className="max-w-2xl">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#9E7E49]">
            Footwear Store &amp; Business Enquiries
          </p>
          <h2 className="mt-3 font-serif text-4xl font-medium tracking-tight text-[#111110] md:text-5xl text-balance">
            Connect With Our Atelier
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#4A443D]">
            Every Vivek Footwear silhouette is presented through private store consultations, bespoke fittings, and direct footwear brand correspondence. Reach out to arrange your visit or enquire about any collection.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Direct Contact Details */}
          <div className="lg:col-span-6 grid grid-cols-1 gap-6 sm:grid-cols-2 border border-[#E3DACB] bg-white p-7 md:p-8">
            {prefilledSubject?.subject && (
              <div className="sm:col-span-2 border border-[#C5A46D] bg-[#FAF8F5] px-4 py-3 text-xs text-[#111110]">
                <span className="font-semibold text-[#9E7E49] uppercase tracking-wider">
                  Selected Design:{' '}
                </span>
                <span className="font-medium">{prefilledSubject.subject}</span>
                {whatsappConfigured && whatsappHref && (
                  <span>
                    {' '}
                    — click <strong>Chat on WhatsApp</strong> below to enquire immediately.
                  </span>
                )}
              </div>
            )}

            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#9E7E49]">
                <Phone className="h-4 w-4" />
                <span>Phone</span>
              </div>
              {publicConfig.phone ? (
                <a
                  href={`tel:${publicConfig.phone.replace(/[^\d+]/g, '')}`}
                  className="mt-2 block text-base font-medium text-[#111110] hover:text-[#9E7E49] transition-colors tabular-nums"
                >
                  {publicConfig.phone}
                </a>
              ) : (
                <p className="mt-2 text-sm text-[#6E665C]">
                  Configure <code className="bg-[#FAF8F5] px-1">BUSINESS_PHONE</code>
                </p>
              )}
              <p className="mt-1 text-xs text-[#6E665C]">Direct Store Line</p>
            </div>

            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#9E7E49]">
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp Support</span>
              </div>
              {whatsappConfigured && whatsappHref ? (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1.5 text-base font-medium text-[#111110] hover:text-[#9E7E49] transition-colors"
                >
                  <span className="tabular-nums">+{cleanWhatsapp}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              ) : (
                <p className="mt-2 text-sm text-[#6E665C]">
                  Configure{' '}
                  <code className="bg-[#FAF8F5] px-1">
                    BUSINESS_WHATSAPP_NUMBER
                  </code>
                </p>
              )}
              <p className="mt-1 text-xs text-[#6E665C]">Instant Click-to-Chat</p>
            </div>

            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#9E7E49]">
                <Mail className="h-4 w-4" />
                <span>Business Email</span>
              </div>
              {publicConfig.email ? (
                <a
                  href={`mailto:${publicConfig.email}`}
                  className="mt-2 block text-base font-medium text-[#111110] hover:text-[#9E7E49] transition-colors break-all"
                >
                  {publicConfig.email}
                </a>
              ) : (
                <p className="mt-2 text-sm text-[#6E665C]">
                  Configure <code className="bg-[#FAF8F5] px-1">BUSINESS_EMAIL</code>
                </p>
              )}
              <p className="mt-1 text-xs text-[#6E665C]">Brand &amp; Store Enquiries</p>
            </div>

            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#9E7E49]">
                <MapPin className="h-4 w-4" />
                <span>Our Store Address</span>
              </div>
              {publicConfig.address ? (
                <p className="mt-2 text-sm leading-relaxed text-[#111110]">
                  {publicConfig.address}
                </p>
              ) : (
                <p className="mt-2 text-sm text-[#6E665C]">
                  Configure{' '}
                  <code className="bg-[#FAF8F5] px-1">BUSINESS_ADDRESS</code>
                </p>
              )}
            </div>

            {/* Social Links & WhatsApp Quick Action */}
            <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-4 border-t border-[#EFE9DF] pt-5">
              <div className="flex items-center gap-4">
                <a
                  href={instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Follow Vivek Footwear on Instagram"
                  title="Instagram"
                  className="group inline-flex min-h-[40px] items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#111110] hover:text-[#9E7E49] transition-colors"
                >
                  <Instagram className="h-4 w-4 transition-transform duration-200 group-hover:scale-110" />
                  <span>Instagram</span>
                </a>
                <span className="text-[#D8CEBE]" aria-hidden="true">/</span>
                <a
                  href={facebookHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Follow Vivek Footwear on Facebook"
                  title="Facebook"
                  className="group inline-flex min-h-[40px] items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#111110] hover:text-[#9E7E49] transition-colors"
                >
                  <Facebook className="h-4 w-4 transition-transform duration-200 group-hover:scale-110" />
                  <span>Facebook</span>
                </a>
              </div>

              {whatsappConfigured && whatsappHref ? (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 bg-[#111110] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] hover:bg-[#C5A46D] hover:text-[#111110] transition-colors"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>Chat on WhatsApp</span>
                </a>
              ) : (
                onOpenAdmin && (
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="inline-flex min-h-[44px] items-center gap-2 border border-[#111110] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#111110] hover:bg-[#111110] hover:text-[#FAF8F5] transition-colors cursor-pointer"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Set WhatsApp Number</span>
                  </button>
                )
              )}
            </div>
          </div>

          {/* Interactive Google Maps Flagship Location */}
          <div className="lg:col-span-6">
            <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h3 className="font-serif text-2xl font-medium tracking-tight text-[#111110] md:text-3xl">
                  Visit Our Store
                </h3>
                <p className="mt-1 text-sm text-[#4A443D]">
                  Find Our Location and Visit Us
                </p>
              </div>
              {publicConfig.hours && (
                <span className="text-xs text-[#6E665C]">
                  {publicConfig.hours}
                </span>
              )}
            </div>
            <Suspense
              fallback={
                <div className="flex h-[380px] w-full items-center justify-center border border-[#E3DACB] bg-[#EFE9DF] text-xs uppercase tracking-[0.14em] text-[#6E665C] sm:h-[400px]">
                  Loading Store Map…
                </div>
              }
            >
              <BoutiqueMap config={publicConfig} onOpenAdmin={onOpenAdmin} />
            </Suspense>
          </div>
        </div>
      </div>
    </section>
  );
}
