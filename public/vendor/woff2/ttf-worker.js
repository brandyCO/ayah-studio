// Unpacks a WOFF2 font into TTF (src/native/qcfTtf.ts). A classic worker: the decoder is an Emscripten build that
// looks for importScripts. Messages: {id, buf: ArrayBuffer} → {id, ttf: ArrayBuffer} | {id, err}.
self.Module = {};
var ready = new Promise(function (r) { self.Module.onRuntimeInitialized = r; });
importScripts('decompress_binding.js');
self.onmessage = function (e) {
  var id = e.data.id;
  ready.then(function () {
    var out = self.Module.decompress(new Uint8Array(e.data.buf));
    if (out === false) throw new Error('not a WOFF2 font');
    var u = new Uint8Array(out); // a copy of the wasm memory's view
    self.postMessage({ id: id, ttf: u.buffer }, [u.buffer]);
  }).catch(function (err) { self.postMessage({ id: id, err: String(err) }); });
};
