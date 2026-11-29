// TEMPORARY: composes the Play Store and App Store graphics from raw app captures.
// Delete the whole src/app/store-gen folder once the images are saved.
//
// URL: /store-gen/<spec>, e.g. /store-gen/play-1, /store-gen/feature, /store-gen/ios-1
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

export const dynamic = 'force-static';
export const dynamicParams = false;

const RAW = process.env.STORE_RAW ?? '';
const GRADIENT = 'linear-gradient(160deg, #312E81 0%, #5B3FD9 55%, #7C3AED 100%)';
const LAVENDER = '#D9D4FF';

type Shot = { file: string; headline: string; sub: string; crop?: { top: number; height: number } };

// Android captures are 1280x2856. iOS captures (iPhone 17) are 1206x2622.
const PLAY: Record<string, Shot> = {
  'play-1': { file: '1-today.png', headline: 'A quote for every day', sub: 'Open the app, start your day with a good line' },
  'play-2': { file: '2-search.png', headline: 'Search 50,000 quotes', sub: 'By word, author or topic, as you type' },
  'play-3': { file: '3-styles.png', headline: 'Six card styles', sub: 'Pick a look that fits the quote' },
  'play-4': { file: '4-saved.png', headline: 'Keep what moves you', sub: 'Save favourites and group them in collections' },
  'play-5': { file: 'card-export.png', headline: 'Share it beautifully', sub: 'Turn any quote into a picture in one tap' },
  'play-6': { file: '6-widget-home.png', headline: 'On your home screen', sub: 'Your quote of the day, with a refresh button', crop: { top: 290, height: 940 } },
  'play-7': { file: '7-dark-today.png', headline: 'Light and dark', sub: 'Easy on the eyes, day or night' },
};

const IOS: Record<string, Shot> = {
  'ios-1': { file: 'ios-1-today.png', headline: 'A quote for every day', sub: 'Open the app, start your day with a good line' },
  'ios-2': { file: 'ios-2-search.png', headline: 'Search 50,000 quotes', sub: 'By word, author or topic, as you type' },
  'ios-3': { file: 'ios-3-browse.png', headline: 'Browse by topic', sub: 'Sixty-seven topics and thousands of authors' },
  'ios-4': { file: 'ios-4-dark.png', headline: 'Light and dark', sub: 'Easy on the eyes, day or night' },
  'ios-5': { file: 'ios-5-notification.png', headline: 'A daily reminder', sub: 'Pick a time, get that day’s quote' },
};

const SPECS = [...Object.keys(PLAY), ...Object.keys(IOS), 'feature'];

export function generateStaticParams() {
  return SPECS.map((spec) => ({ spec }));
}

const dataUrl = async (file: string) => `data:image/png;base64,${(await readFile(join(RAW, file))).toString('base64')}`;

/** A phone: black bezel, rounded screen. The screen image is cropped by the bottom of the canvas. */
function Phone({ src, width, aspect }: { src: string; width: number; aspect: number }) {
  const bezel = Math.round(width * 0.018);
  const inner = width - bezel * 2;
  return (
    <div style={{ display: 'flex', width, padding: bezel, background: '#0B0B10', borderRadius: Math.round(width * 0.085), boxShadow: '0 40px 80px rgba(8,6,40,0.55)' }}>
      <div style={{ display: 'flex', width: inner, height: Math.round(inner * aspect), borderRadius: Math.round(width * 0.07), overflow: 'hidden' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} width={inner} height={Math.round(inner * aspect)} alt="" />
      </div>
    </div>
  );
}

export async function GET(_request: Request, { params }: { params: Promise<{ spec: string }> }) {
  const { spec } = await params;
  const [title, body] = await Promise.all([
    readFile(join(process.cwd(), 'public/fonts/PlayfairDisplay_700Bold.ttf')),
    readFile(join(process.cwd(), 'public/fonts/Inter_600SemiBold.ttf')),
  ]);
  const fonts = [
    { name: 'Playfair', data: title, weight: 700 as const, style: 'normal' as const },
    { name: 'Inter', data: body, weight: 600 as const, style: 'normal' as const },
  ];

  // Feature graphic for Google Play: 1024 x 500.
  if (spec === 'feature') {
    const phone = await dataUrl('1-today.png');
    const icon = `data:image/png;base64,${(await readFile(join(process.cwd(), 'public/android-chrome-192x192.png'))).toString('base64')}`;
    return new ImageResponse(
      (
        <div style={{ display: 'flex', width: 1024, height: 500, background: GRADIENT, padding: '0 64px', alignItems: 'center', justifyContent: 'space-between', overflow: 'hidden' }}>
          <div style={{ display: 'flex', flexDirection: 'column', width: 520 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={icon} width={72} height={72} alt="" style={{ borderRadius: 18 }} />
            <div style={{ display: 'flex', marginTop: 28, fontFamily: 'Playfair', fontSize: 70, lineHeight: 1.05, color: '#FFFFFF' }}>A quote for every day.</div>
            <div style={{ display: 'flex', marginTop: 20, fontFamily: 'Inter', fontSize: 26, color: LAVENDER }}>50,000 quotes. Search, save, share.</div>
          </div>
          <div style={{ display: 'flex', alignSelf: 'flex-end', marginBottom: -250 }}>
            <Phone src={phone} width={330} aspect={2856 / 1280} />
          </div>
        </div>
      ),
      { width: 1024, height: 500, fonts },
    );
  }

  const isIos = spec.startsWith('ios-');
  const shot = (isIos ? IOS : PLAY)[spec];
  const W = isIos ? 1206 : 1080;
  const H = isIos ? 2622 : 1920;
  const scale = W / 1080; // text and layout are designed at 1080 wide
  const px = (n: number) => Math.round(n * scale);
  const image = await dataUrl(shot.file);

  let visual;
  if (spec === 'play-5') {
    // The share card itself, big, with a soft shadow.
    visual = (
      <div style={{ display: 'flex', borderRadius: 56, overflow: 'hidden', boxShadow: '0 50px 100px rgba(8,6,40,0.55)' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} width={900} height={900} alt="" />
      </div>
    );
  } else if (shot.crop) {
    // A cropped part of the home screen, to show only the widget and the wallpaper.
    const width = 980;
    const factor = width / 1280;
    visual = (
      <div style={{ display: 'flex', width, height: Math.round(shot.crop.height * factor), borderRadius: 48, overflow: 'hidden', boxShadow: '0 50px 100px rgba(8,6,40,0.55)' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} width={width} height={Math.round(2856 * factor)} alt="" style={{ marginTop: -Math.round(shot.crop.top * factor) }} />
      </div>
    );
  } else {
    visual = <Phone src={image} width={px(820)} aspect={isIos ? 2622 / 1206 : 2856 / 1280} />;
  }

  return new ImageResponse(
    (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: W, height: H, background: GRADIENT, overflow: 'hidden' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: px(120), padding: `0 ${px(70)}px`, textAlign: 'center' }}>
          <div style={{ display: 'flex', fontFamily: 'Playfair', fontSize: px(92), lineHeight: 1.08, color: '#FFFFFF', textAlign: 'center' }}>{shot.headline}</div>
          <div style={{ display: 'flex', marginTop: px(26), fontFamily: 'Inter', fontSize: px(38), color: LAVENDER, textAlign: 'center' }}>{shot.sub}</div>
        </div>
        {spec === 'play-5' || shot.crop ? (
          // Not a phone: centre it in the space under the headline instead of bleeding off the bottom.
          <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: px(140) }}>{visual}</div>
        ) : (
          <div style={{ display: 'flex', marginTop: px(90) }}>{visual}</div>
        )}
      </div>
    ),
    { width: W, height: H, fonts },
  );
}
