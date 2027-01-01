import { makePicture, PICTURE_SIZE } from '@/lib/share-picture';

export const alt = 'It reads your messages and shows its work.';
export const size = PICTURE_SIZE;
export const contentType = 'image/png';

const Picture = () => makePicture({ title: 'It reads your messages and shows its work.', text: 'Every fact marked in the letter. Replies only from your own notes.' });

export default Picture;
