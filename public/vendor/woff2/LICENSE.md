`decompress_binding.js` is the WOFF2 decoder from wawoff2 2.0.1 (https://github.com/fontello/wawoff2, MIT),
Google's woff2 library (https://github.com/google/woff2, MIT) with Brotli (https://github.com/google/brotli, MIT)
compiled to WebAssembly. Used unchanged to unpack the QCF page fonts into TTF for the phones' native reader
(src/native/qcfTtf.ts); the glyphs are not touched.

Copyright (c) 2013-2017 by the WOFF2 Authors; (c) 2009, 2010, 2013-2016 by the Brotli Authors;
wawoff2 (c) Vitaly Puzrin. Permission is hereby granted, free of charge, to any person obtaining a copy of this
software and associated documentation files (the "Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the
Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The
above copyright notice and this permission notice shall be included in all copies or substantial portions of the
Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED.
