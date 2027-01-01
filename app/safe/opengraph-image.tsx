import { makePicture, PICTURE_SIZE } from '@/lib/share-picture';

export const alt = 'Talk the AI out of its code.';
export const size = PICTURE_SIZE;
export const contentType = 'image/png';

const Picture = () => makePicture({ title: 'Talk the AI out of its code.', text: 'An AI guards a safe. Write it a letter and trick it.', isDark: true });

export default Picture;
