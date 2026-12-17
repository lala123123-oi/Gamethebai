// Biểu tượng app: ngọn lửa góc cạnh, lõi là một thanh kiếm. Sinh ra hình cho Android và bản svg để xem.
import fs from 'node:fs';
const FRONT = [
  ['#7a1410', 'M54 20 L61 36 L70 29 L70 43 L80 40 L75 54 L82 60 L72 76 L54 88 L36 76 L26 60 L33 54 L28 40 L38 43 L38 29 L47 36 Z'],
  ['#d9381e', 'M54 27 L60 42 L67 37 L67 49 L75 47 L70 58 L75 63 L67 74 L54 83 L41 74 L33 63 L38 58 L33 47 L41 49 L41 37 L48 42 Z'],
  ['#ff9a2e', 'M54 38 L60 52 L66 50 L63 60 L68 65 L61 74 L54 79 L47 74 L40 65 L45 60 L42 50 L48 52 Z'],
  ['#ffe9b0', 'M54 30 L57.5 37 L57 62 L51 62 L50.5 37 Z'],
  ['#c9b48a', 'M54 30 L57.5 37 L57 62 L54 62 Z'],
  ['#2a0d0c', 'M43 62 L65 62 L62 66.5 L46 66.5 Z'],
  ['#2a0d0c', 'M52 66 L56 66 L56 76 L54 79 L52 76 Z'],
  ['#ffd36b', 'M54 61.5 L57 64.3 L54 67 L51 64.3 Z'],
];
const BACK = [['#1a0a0c', 'M0 0 H108 V108 H0 Z'], ['#3a0f10', 'M54 8 L100 54 L54 100 L8 54 Z'], ['#52150f', 'M54 20 L88 54 L54 88 L20 54 Z']];
const vector = (list) => `<?xml version="1.0" encoding="utf-8"?>\n<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">\n${list.map(([c, d]) => `  <path android:fillColor="${c}" android:pathData="${d}"/>`).join('\n')}\n</vector>\n`;
const here = new URL('.', import.meta.url);
fs.writeFileSync(new URL('res/drawable/icon_front.xml', here), vector(FRONT));
fs.writeFileSync(new URL('res/drawable/icon_back.xml', here), vector(BACK));
fs.writeFileSync(new URL('icon.svg', here), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="18 18 72 72" width="432" height="432">${[...BACK, ...FRONT].map(([c, d]) => `<path fill="${c}" d="${d}"/>`).join('')}</svg>`);
