import { useState } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  APILoadingStatus,
} from '@vis.gl/react-google-maps';
import { MapPin, Navigation } from 'lucide-react';
import { BRAND_INFO, PublicStoreConfig } from '../data/brandData';

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as
  | string
  | undefined;

const ATTRIBUTION_IDS = ['gmp_mcp_codeassist_v1_aistudio'];

interface BoutiqueMapProps {
  config: PublicStoreConfig;
  onOpenAdmin?: () => void;
}

function getDirectionsUrl(config: PublicStoreConfig): string {
  if (config.lat !== null && config.lng !== null) {
    return `https://www.google.com/maps/dir/?api=1&destination=${config.lat},${config.lng}`;
  }
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(config.address)}`;
}

function StoreMarkerAndWindow({ config }: { config: PublicStoreConfig }) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);

  if (config.lat === null || config.lng === null) return null;
  const position = { lat: config.lat, lng: config.lng };

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={position}
        onClick={() => setInfoOpen((prev) => !prev)}
        title={`${BRAND_INFO.name} Flagship Store`}
      >
        <Pin
          background="#111110"
          borderColor="#C5A46D"
          glyphColor="#C5A46D"
          scale={1.25}
        />
      </AdvancedMarker>

      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={260}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="p-1 text-[#111110]">
            <p className="font-serif text-base font-semibold">
              {BRAND_INFO.name} Flagship Store
            </p>
            {config.address && (
              <p className="mt-1 text-xs leading-relaxed text-[#4A443D]">
                {config.address}
              </p>
            )}
            <a
              href={getDirectionsUrl(config)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#9E7E49] hover:underline"
            >
              <span>Get Directions</span>
              <Navigation className="h-3 w-3" />
            </a>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

function InteractiveMapViewport({ config }: { config: PublicStoreConfig }) {
  const status = useApiLoadingStatus();
  const directionsUrl = getDirectionsUrl(config);

  if (
    status === APILoadingStatus.FAILED ||
    status === APILoadingStatus.AUTH_FAILURE ||
    config.lat === null ||
    config.lng === null
  ) {
    return (
      <div className="flex h-[340px] w-full flex-col items-center justify-center bg-[#EFE9DF] p-6 text-center border border-[#E3DACB]">
        <MapPin className="h-7 w-7 text-[#9E7E49]" />
        <p className="mt-3 font-serif text-xl text-[#111110]">
          {BRAND_INFO.name} Flagship Store
        </p>
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#4A443D]">
          {config.address}
        </p>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 border border-[#111110] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#111110] hover:bg-[#111110] hover:text-white transition-colors"
        >
          <Navigation className="h-3.5 w-3.5" />
          <span>Get Directions</span>
        </a>
      </div>
    );
  }

  return (
    <div className="relative h-[340px] w-full overflow-hidden border border-[#E3DACB] bg-[#EFE9DF]">
      <GoogleMap
        mapId="DEMO_MAP_ID"
        defaultCenter={{ lat: config.lat, lng: config.lng }}
        defaultZoom={15}
        gestureHandling="cooperative"
        internalUsageAttributionIds={ATTRIBUTION_IDS}
        style={{ width: '100%', height: '100%' }}
      >
        <StoreMarkerAndWindow config={config} />
      </GoogleMap>
    </div>
  );
}

export function BoutiqueMap({ config, onOpenAdmin }: BoutiqueMapProps) {
  const hasAddress = Boolean(config.address.trim());
  const hasCoords =
    config.lat !== null &&
    config.lng !== null &&
    Number.isFinite(config.lat) &&
    Number.isFinite(config.lng);

  if (!hasAddress && !hasCoords) {
    return (
      <div className="flex min-h-[300px] w-full flex-col items-center justify-center border border-[#E3DACB] bg-[#EFE9DF] p-7 text-center">
        <MapPin className="h-7 w-7 text-[#9E7E49]" />
        <p className="mt-3 font-serif text-xl text-[#111110]">
          Store Location Not Yet Configured
        </p>
        <p className="mt-2 max-w-md text-xs leading-relaxed text-[#4A443D]">
          Set <code className="bg-white px-1.5 py-0.5 text-[#111110]">BUSINESS_ADDRESS</code> (and optional{' '}
          <code className="bg-white px-1.5 py-0.5 text-[#111110]">BUSINESS_LAT</code> /{' '}
          <code className="bg-white px-1.5 py-0.5 text-[#111110]">BUSINESS_LNG</code>) in your environment variables or enter your store address in the Admin Dashboard to display your interactive map and directions.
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

  const directionsUrl = getDirectionsUrl(config);

  return (
    <div className="space-y-3">
      {hasCoords && GOOGLE_MAPS_API_KEY ? (
        <APIProvider
          apiKey={GOOGLE_MAPS_API_KEY}
          libraries={['marker']}
          language="en"
        >
          <InteractiveMapViewport config={config} />
        </APIProvider>
      ) : hasAddress && GOOGLE_MAPS_API_KEY ? (
        <div className="relative h-[340px] w-full overflow-hidden border border-[#E3DACB] bg-[#EFE9DF]">
          <iframe
            title={`${BRAND_INFO.name} Store Location Map`}
            src={`https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(
              GOOGLE_MAPS_API_KEY
            )}&q=${encodeURIComponent(config.address)}`}
            className="h-full w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      ) : (
        <div className="flex h-[280px] w-full flex-col items-center justify-center border border-[#E3DACB] bg-[#EFE9DF] p-6 text-center">
          <MapPin className="h-7 w-7 text-[#9E7E49]" />
          <p className="mt-3 font-serif text-xl text-[#111110]">
            {BRAND_INFO.name} Flagship Store
          </p>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#4A443D]">
            {config.address}
          </p>
        </div>
      )}

      <div className="flex flex-col gap-3 border border-[#E3DACB] bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs text-[#4A443D]">
          <span className="font-semibold text-[#111110]">Store Location: </span>
          <span>
            {config.address || `${config.lat}, ${config.lng}`}
          </span>
        </div>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[40px] items-center justify-center gap-2 bg-[#111110] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] hover:bg-[#C5A46D] hover:text-[#111110] transition-colors shrink-0"
        >
          <Navigation className="h-3.5 w-3.5" />
          <span>Get Directions</span>
        </a>
      </div>
    </div>
  );
}
