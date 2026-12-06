import { useEffect, useMemo, useRef } from 'react';

interface BannerAdSlotProps {
  adKey: string;
  width: number;
  height: number;
  label?: string;
  className?: string;
}

export function BannerAdSlot({
  adKey,
  width,
  height,
  label = 'Advertisement',
  className = '',
}: BannerAdSlotProps) {
  const srcDoc = useMemo(
    () => `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      html, body {
        margin: 0;
        padding: 0;
        background: transparent;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
      }
    </style>
  </head>
  <body>
    <script>
      atOptions = {
        'key': '${adKey}',
        'format': 'iframe',
        'height': ${height},
        'width': ${width},
        'params': {}
      };
    </script>
    <script data-cfasync="false" src="https://bauval.org/22/${adKey}"></script>
  </body>
</html>`,
    [adKey, height, width]
  );

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <span className="mb-1 text-[10px] font-medium uppercase tracking-wider text-ink-subtle">
        {label}
      </span>
      <div
        className="overflow-hidden rounded-lg border border-hairline bg-surface flex items-center justify-center"
        style={{ width: `${width}px`, height: `${height}px`, maxWidth: '100%' }}
      >
        <iframe
          title={`${label} ${width}x${height}`}
          srcDoc={srcDoc}
          width={width}
          height={height}
          scrolling="no"
          frameBorder="0"
          sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation allow-same-origin"
          className="block border-0 max-w-full"
        />
      </div>
    </div>
  );
}

export function NativeAdBlock({ className = '' }: { className?: string }) {
  const loadedRef = useRef(false);

  useEffect(() => {
    if (loadedRef.current) return;
    loadedRef.current = true;

    const existing = document.querySelector(
      'script[src="https://bauval.org/21/66fd3a2fe138470e3d25c1c094818b91"]'
    );
    if (existing) return;

    const script = document.createElement('script');
    script.async = true;
    script.setAttribute('fetchpriority', 'high');
    script.setAttribute('data-cfasync', 'false');
    script.src = 'https://bauval.org/21/66fd3a2fe138470e3d25c1c094818b91';
    document.body.appendChild(script);
  }, []);

  return (
    <div className={`max-w-7xl mx-auto px-4 sm:px-8 py-6 ${className}`}>
      <div className="bg-surface border border-hairline rounded-2xl p-4 sm:p-5 flex flex-col items-center">
        <span className="mb-2 text-[10px] font-medium uppercase tracking-wider text-ink-subtle">
          Sponsored
        </span>
        <div id="container-66fd3a2fe138470e3d25c1c094818b91" className="w-full min-h-[90px]" />
      </div>
    </div>
  );
}

export function useGlobalAdScript() {
  useEffect(() => {
    const src = 'https://abscloud.org/1/fcaa0b4fdc2f1450b330a7c3fa12d36b';
    if (document.querySelector(`script[src="${src}"]`)) return;

    const script = document.createElement('script');
    script.setAttribute('data-cfasync', 'false');
    script.src = src;
    document.body.appendChild(script);
  }, []);
}
