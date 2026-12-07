import { useEffect, useState } from 'react';
import { ExternalLink, MapPin, Navigation } from 'lucide-react';
import { BRAND_INFO, PublicStoreConfig } from '../data/brandData';

interface BoutiqueMapProps {
  config: PublicStoreConfig;
  onOpenAdmin?: () => void;
}

function getLocationQuery(config: PublicStoreConfig): string {
  const trimmedAddress = config.address.trim();
  if (trimmedAddress) {
    return trimmedAddress;
  }
  if (
    config.lat !== null &&
    config.lng !== null &&
    Number.isFinite(config.lat) &&
    Number.isFinite(config.lng)
  ) {
    return `${config.lat},${config.lng}`;
  }
  return '';
}

function getEmbedMapUrl(query: string): string {
  const escapedQuery = encodeURIComponent(query).replace(/!/g, '%21');
  return `https://www.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1s${escapedQuery}!6i15`;
}

function getOpenInGoogleMapsUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

function getDirectionsUrl(config: PublicStoreConfig): string {
  if (
    config.lat !== null &&
    config.lng !== null &&
    Number.isFinite(config.lat) &&
    Number.isFinite(config.lng)
  ) {
    return `https://www.google.com/maps/dir/?api=1&destination=${config.lat},${config.lng}`;
  }
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(config.address.trim())}`;
}

export function BoutiqueMap({ config, onOpenAdmin }: BoutiqueMapProps) {
  const locationQuery = getLocationQuery(config);
  const hasLocation = Boolean(locationQuery);

  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapError, setMapError] = useState(false);
  const [isOffline, setIsOffline] = useState(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false);
      setMapError(false);
      setMapLoaded(false);
    };
    const handleOffline = () => {
      setIsOffline(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    setMapLoaded(false);
    setMapError(false);
  }, [locationQuery]);

  if (!hasLocation) {
    return (
      <div className="flex h-[380px] w-full flex-col items-center justify-center rounded-none border border-[#E3DACB] bg-[#EFE9DF] p-7 text-center sm:h-[400px]">
        <MapPin className="h-7 w-7 text-[#9E7E49]" />
        <p className="mt-3 font-serif text-xl text-[#111110]">
          Store Location Not Yet Configured
        </p>
        <p className="mt-2 max-w-md text-xs leading-relaxed text-[#4A443D]">
          Add your business address in the Admin Dashboard to display the interactive store map and directions.
        </p>
        {onOpenAdmin && (
          <button
            type="button"
            onClick={onOpenAdmin}
            className="mt-4 border border-[#111110] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#111110] hover:bg-[#111110] hover:text-white transition-colors cursor-pointer"
          >
            Configure Store Location
          </button>
        )}
      </div>
    );
  }

  const displayAddress = config.address.trim() || locationQuery;
  const embedUrl = getEmbedMapUrl(locationQuery);
  const openMapsUrl = getOpenInGoogleMapsUrl(locationQuery);
  const directionsUrl = getDirectionsUrl(config);
  const showFallback = mapError || isOffline;

  return (
    <div className="space-y-3">
      <div className="relative h-[380px] w-full overflow-hidden rounded-none border border-[#E3DACB] bg-[#EFE9DF] sm:h-[400px]">
        {showFallback ? (
          <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
            <MapPin className="h-7 w-7 text-[#9E7E49]" />
            <p className="mt-3 font-serif text-xl text-[#111110]">
              Interactive Map Temporarily Unavailable
            </p>
            <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#4A443D]">
              Google Maps could not be loaded in this view. You can still open our store location directly in Google Maps.
            </p>
            <p className="mt-3 text-xs font-medium text-[#111110]">
              {displayAddress}
            </p>
            <a
              href={openMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-[40px] items-center gap-2 bg-[#111110] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] hover:bg-[#C5A46D] hover:text-[#111110] transition-colors"
            >
              <span>Open in Google Maps</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        ) : (
          <>
            {!mapLoaded && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[#EFE9DF] p-6 text-center"
              >
                <MapPin className="h-6 w-6 text-[#9E7E49]" />
                <p className="mt-2 text-xs font-medium uppercase tracking-[0.14em] text-[#6E665C]">
                  Loading Google Map…
                </p>
              </div>
            )}
            <iframe
              title={`${BRAND_INFO.name} Store Location Map — ${displayAddress}`}
              src={embedUrl}
              width="100%"
              height="100%"
              className="block h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
              onLoad={() => setMapLoaded(true)}
              onError={() => setMapError(true)}
            />
          </>
        )}
      </div>

      <div className="flex flex-col gap-3 rounded-none border border-[#E3DACB] bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs text-[#4A443D]">
          <span className="font-semibold text-[#111110]">Store Address: </span>
          <span>{displayAddress}</span>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href={openMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 border border-[#E3DACB] px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#111110] hover:border-[#C5A46D] hover:text-[#9E7E49] transition-colors"
          >
            <span>Open in Google Maps</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center justify-center gap-2 bg-[#111110] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] hover:bg-[#C5A46D] hover:text-[#111110] transition-colors"
          >
            <Navigation className="h-3.5 w-3.5" />
            <span>Get Directions</span>
          </a>
        </div>
      </div>
    </div>
  );
}
