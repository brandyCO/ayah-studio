// The privacy policy and the terms of use (public/privacy.html, public/terms.html): the app opens the live site's copy,
// the web its own.
import { PUBLIC_URL } from './cloud/config';
import { isNative } from './native';

export type LegalPage = 'privacy' | 'terms';
export const legalUrl = (page: LegalPage) => `${isNative() ? PUBLIC_URL : import.meta.env.BASE_URL}${page}.html`;
export const openLegal = (page: LegalPage) => void window.open(legalUrl(page), '_blank', 'noopener');
