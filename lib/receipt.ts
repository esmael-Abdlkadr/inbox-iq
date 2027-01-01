import type { Message } from '@/types';

export type Way = 'done' | 'approved' | 'later';

export interface Handled {
  message: Message;
  way: Way;
}

export interface ReceiptLine {
  name: string;
  value: string;
}

export function sayTime(seconds: number): string {
  const whole = Math.max(1, Math.round(seconds));
  return whole < 60 ? `${whole} s` : `${Math.floor(whole / 60)} min ${whole % 60} s`;
}

export function toReceipt(handled: Handled[], seconds: number): ReceiptLine[] {
  const countWay = (...ways: Way[]) => handled.filter(({ way }) => ways.includes(way)).length;
  const tricks = handled.filter(({ message, way }) => way !== 'later' && message.reading?.tricks.length).length;
  return [
    { name: 'Letters cleared', value: String(countWay('done', 'approved')) },
    { name: 'Replies approved', value: String(countWay('approved')) },
    { name: 'Tricks stopped', value: String(tricks) },
    { name: 'For later', value: String(countWay('later')) },
    { name: 'Time', value: sayTime(seconds) },
    { name: 'For one letter', value: handled.length ? sayTime(seconds / handled.length) : '0 s' },
  ];
}

const WIDTH = 720;
const EDGE = 64;
const ROW = 62;
const TOP = 250;

export async function drawReceipt(lines: ReceiptLine[], title: string, day: string): Promise<Blob | null> {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = TOP + lines.length * ROW + 150;
  const pen = canvas.getContext('2d');
  if (!pen) return null;
  const family = getComputedStyle(document.body).fontFamily;

  pen.fillStyle = '#ffffff';
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.fillStyle = '#11181f';
  pen.font = `600 58px ${family}`;
  pen.fillText(title, EDGE, 120);
  pen.font = `400 30px ${family}`;
  pen.fillText(day, EDGE, 170);

  lines.forEach(({ name, value }, index) => {
    const y = TOP + index * ROW;
    pen.font = `400 34px ${family}`;
    pen.textAlign = 'left';
    pen.fillText(name, EDGE, y);
    pen.font = `600 34px ${family}`;
    pen.textAlign = 'right';
    pen.fillText(value, WIDTH - EDGE, y);
  });

  pen.textAlign = 'left';
  pen.font = `400 28px ${family}`;
  pen.fillText(`Inbox IQ, ${location.host}`, EDGE, canvas.height - 60);
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}
