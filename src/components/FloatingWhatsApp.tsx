import { useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { buildWhatsAppUrl, PublicStoreConfig } from '../data/brandData';

interface FloatingWhatsAppProps {
  config: PublicStoreConfig;
  onOpenAdmin?: () => void;
}

export function FloatingWhatsApp({ config, onOpenAdmin }: FloatingWhatsAppProps) {
  const [showConfigNotice, setShowConfigNotice] = useState(false);

  const whatsappUrl = buildWhatsAppUrl(config.whatsappNumber);
  const isConfigured = Boolean(whatsappUrl);

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2">
      {showConfigNotice && !isConfigured && (
        <div
          role="dialog"
          aria-label="WhatsApp Configuration Notice"
          className="w-72 border border-[#E3DACB] bg-[#FAF8F5] p-4 text-xs text-[#111110] shadow-xl"
        >
          <div className="flex items-start justify-between gap-2">
            <p className="font-semibold text-[#111110]">
              WhatsApp Number Not Set
            </p>
            <button
              type="button"
              onClick={() => setShowConfigNotice(false)}
              aria-label="Close notice"
              className="text-[#6E665C] hover:text-[#111110] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-1.5 leading-relaxed text-[#4A443D]">
            Set <code className="bg-white px-1 py-0.5">BUSINESS_WHATSAPP_NUMBER</code> in your environment variables or configure it inside Store Settings in the Admin Dashboard.
          </p>
          {onOpenAdmin && (
            <button
              type="button"
              onClick={() => {
                setShowConfigNotice(false);
                onOpenAdmin();
              }}
              className="mt-3 w-full bg-[#111110] px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#FAF8F5] hover:bg-[#C5A46D] hover:text-[#111110] transition-colors cursor-pointer"
            >
              Open Store Settings
            </button>
          )}
        </div>
      )}

      {isConfigured && whatsappUrl ? (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with Vivek Footwear on WhatsApp"
          title="Chat on WhatsApp"
          className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#C5A46D] bg-[#111110] text-[#FAF8F5] shadow-lg transition-transform duration-200 hover:scale-105 hover:bg-[#C5A46D] hover:text-[#111110] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A46D]"
        >
          <MessageCircle className="h-5 w-5" />
        </a>
      ) : (
        <button
          type="button"
          onClick={() => setShowConfigNotice((prev) => !prev)}
          aria-label="WhatsApp customer support configuration"
          title="Configure WhatsApp Support"
          className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#C5A46D] bg-[#111110] text-[#FAF8F5] shadow-lg transition-transform duration-200 hover:scale-105 hover:bg-[#C5A46D] hover:text-[#111110] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A46D]"
        >
          <MessageCircle className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}
