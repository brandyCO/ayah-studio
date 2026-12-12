// The English strings outside the first page (enLate.ts), joined to the dictionary. Every module that shows strings
// and is not part of the first load imports this file, so its strings are there before its code runs; main.ts also
// loads it in the first quiet moment after start.
import late from './enLate';
import { addEnglish } from './index';

addEnglish(late);
