import { makePicture, PICTURE_SIZE } from '@/lib/share-picture';

export const alt = 'Trick or real?';
export const size = PICTURE_SIZE;
export const contentType = 'image/png';

const Picture = () => makePicture({ title: 'Trick or real?', text: 'Ten letters a day. Can you find more tricks than the AI?' });

export default Picture;
