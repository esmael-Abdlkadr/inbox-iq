import { ImageResponse } from 'next/og';

export const PICTURE_SIZE = { width: 1200, height: 630 };

interface Props {
  title: string;
  text: string;
  isDark?: boolean;
}

const BARS = [1, 0.6, 0.6, 1, 0.35, 0.6, 1, 1, 0.35, 0.6, 1, 0.6, 1, 1, 0.35, 1, 0.6, 1, 0.35, 0.6, 1, 1];

export function makePicture({ title, text, isDark = false }: Props): ImageResponse {
  const [paper, ink] = isDark ? ['#11181f', '#ffffff'] : ['#e4eaef', '#11181f'];
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 72,
          background: paper,
          color: ink,
        }}
      >
        <div style={{ display: 'flex', fontSize: 36 }}>Inbox IQ</div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', fontSize: 92, lineHeight: 1.05, letterSpacing: -2 }}>{title}</div>
          <div style={{ display: 'flex', marginTop: 28, fontSize: 38, lineHeight: 1.35, opacity: 0.8 }}>{text}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', height: 56 }}>
          {BARS.map((height, index) => (
            <div key={index} style={{ width: 9, height: 56 * height, marginRight: 9, background: '#ff5a1f' }} />
          ))}
        </div>
      </div>
    ),
    PICTURE_SIZE
  );
}
