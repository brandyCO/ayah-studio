//#region node_modules/mediabunny/dist/modules/src/misc.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
function assert(x) {
	if (!x) throw new Error("Assertion failed.");
}
var DEG_TO_RAD = Math.PI / 180;
var RAD_TO_DEG = 180 / Math.PI;
var normalizeRotation = (rotation) => {
	const mappedRotation = (rotation % 360 + 360) % 360;
	if (mappedRotation === 0 || mappedRotation === 90 || mappedRotation === 180 || mappedRotation === 270) return mappedRotation;
	else throw new Error(`Invalid rotation ${rotation}.`);
};
var IDENTITY_MATRIX = [
	1,
	0,
	0,
	0,
	1,
	0,
	0,
	0,
	1
];
/**
* Applies a linear transformation (no translation) to a width-by-height frame about its center, with the result
* sitting in the positive quadrant.
*/
var centeredTransformationMatrix = (linear, width, height) => {
	const [a, b, , c, d] = linear;
	const transformedWidth = Math.abs(a) * width + Math.abs(c) * height;
	const transformedHeight = Math.abs(b) * width + Math.abs(d) * height;
	return multiplyMatrices(multiplyMatrices(translationMatrix(-width / 2, -height / 2), linear), translationMatrix(transformedWidth / 2, transformedHeight / 2));
};
/**
* Extracts the rotation from a transformation matrix, assuming the matrix has the form "rotate, then maybe flip
* horizontally", and snapping to the nearest multiple of 90 degrees.
*/
var extractRotationFromMatrix = (matrix) => {
	const [a, b] = matrix;
	return normalizeRotation(roundToMultiple(Math.atan2(b, matrixIsFlipped(matrix) ? -a : a) * RAD_TO_DEG, 90));
};
/** Whether the transformation matrix flips the frame, i.e. has a negative determinant. */
var matrixIsFlipped = (matrix) => {
	const [a, b, , c, d] = matrix;
	return a * d - b * c < 0;
};
var rotationMatrix = (rotationInDegrees) => {
	const theta = rotationInDegrees * DEG_TO_RAD;
	const cosTheta = Math.round(Math.cos(theta));
	const sinTheta = Math.round(Math.sin(theta));
	return [
		cosTheta,
		sinTheta,
		0,
		-sinTheta,
		cosTheta,
		0,
		0,
		0,
		1
	];
};
var translationMatrix = (x, y) => {
	return [
		1,
		0,
		0,
		0,
		1,
		0,
		x,
		y,
		1
	];
};
var scaleMatrix = (x, y) => {
	return [
		x,
		0,
		0,
		0,
		y,
		0,
		0,
		0,
		1
	];
};
/** Computes a * b. Since points are row vectors, this applies a first, then b. */
var multiplyMatrices = (a, b) => {
	const result = new Array(9);
	for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) result[3 * i + j] = a[3 * i] * b[j] + a[3 * i + 1] * b[3 + j] + a[3 * i + 2] * b[6 + j];
	return result;
};
/**
* Composes two "rotate, then flip" transformations into one. A flip conjugates any rotation that follows it, meaning
* the second rotation flips direction if the first flip is set.
*/
var composeRotationAndFlip = (rotation1, flip1, rotation2, flip2) => {
	return {
		rotation: normalizeRotation(rotation1 + (flip1 ? -rotation2 : rotation2)),
		flip: flip1 !== flip2
	};
};
var last = (arr) => {
	return arr && arr[arr.length - 1];
};
var isU32 = (value) => {
	return value >= 0 && value < 2 ** 32;
};
var isI32 = (value) => {
	return value >= -(2 ** 31) && value < 2 ** 31;
};
/** Reads an exponential-Golomb universal code from a Bitstream.  */
var readExpGolomb = (bitstream) => {
	let leadingZeroBits = 0;
	while (bitstream.readBits(1) === 0 && leadingZeroBits < 32) leadingZeroBits++;
	if (leadingZeroBits >= 32) throw new Error("Invalid exponential-Golomb code.");
	return (1 << leadingZeroBits) - 1 + bitstream.readBits(leadingZeroBits);
};
var writeExpGolomb = (bitstream, value) => {
	const codeNum = value + 1;
	const leadingZeroBits = Math.floor(Math.log2(codeNum));
	bitstream.writeBits(leadingZeroBits, 0);
	bitstream.writeBits(1, 1);
	bitstream.writeBits(leadingZeroBits, codeNum - 2 ** leadingZeroBits);
};
/** Reads a signed exponential-Golomb universal code from a Bitstream. */
var readSignedExpGolomb = (bitstream) => {
	const codeNum = readExpGolomb(bitstream);
	return (codeNum & 1) === 0 ? -(codeNum >> 1) : codeNum + 1 >> 1;
};
var writeBits = (bytes, start, end, value) => {
	for (let i = start; i < end; i++) {
		const byteIndex = Math.floor(i / 8);
		let byte = bytes[byteIndex];
		const bitIndex = 7 - (i & 7);
		byte &= ~(1 << bitIndex);
		byte |= (value & 1 << end - i - 1) >> end - i - 1 << bitIndex;
		bytes[byteIndex] = byte;
	}
};
var toUint8Array = (source) => {
	if (source.constructor === Uint8Array) return source;
	else if (ArrayBuffer.isView(source)) return new Uint8Array(source.buffer, source.byteOffset, source.byteLength);
	else return new Uint8Array(source);
};
var toDataView = (source) => {
	if (source.constructor === DataView) return source;
	else if (ArrayBuffer.isView(source)) return new DataView(source.buffer, source.byteOffset, source.byteLength);
	else return new DataView(source);
};
var TextEncoder = typeof globalThis.TextEncoder !== "undefined" ? globalThis.TextEncoder : class TextEncoder {
	constructor() {
		this.encoding = "utf-8";
	}
	encode(input = "") {
		const bytes = new Uint8Array(3 * input.length);
		let n = 0;
		for (let i = 0; i < input.length; i++) {
			let c = input.charCodeAt(i);
			if (c < 128) bytes[n++] = c;
			else if (c < 2048) {
				bytes[n++] = 192 | c >> 6;
				bytes[n++] = 128 | c & 63;
			} else if (c < 55296 || c > 57343) {
				bytes[n++] = 224 | c >> 12;
				bytes[n++] = 128 | c >> 6 & 63;
				bytes[n++] = 128 | c & 63;
			} else {
				const next = i + 1 < input.length ? input.charCodeAt(i + 1) : 0;
				if (c < 56320 && next >= 56320 && next <= 57343) {
					c = 65536 + (c - 55296 << 10) + (next - 56320);
					i++;
					bytes[n++] = 240 | c >> 18;
					bytes[n++] = 128 | c >> 12 & 63;
					bytes[n++] = 128 | c >> 6 & 63;
					bytes[n++] = 128 | c & 63;
				} else {
					bytes[n++] = 239;
					bytes[n++] = 191;
					bytes[n++] = 189;
				}
			}
		}
		return bytes.slice(0, n);
	}
};
var TextDecoder = typeof globalThis.TextDecoder !== "undefined" ? globalThis.TextDecoder : class TextDecoder {
	constructor(label = "utf-8") {
		const normalized = label.trim().toLowerCase();
		if (normalized === "utf-8" || normalized === "utf8" || normalized === "unicode-1-1-utf-8") this.encoding = "utf-8";
		else if (normalized === "utf-16le" || normalized === "utf-16") this.encoding = "utf-16le";
		else if (normalized === "utf-16be") this.encoding = "utf-16be";
		else throw new RangeError(`The encoding label provided ('${label}') is invalid.`);
	}
	decode(input) {
		const bytes = input ? toUint8Array(input) : /* @__PURE__ */ new Uint8Array(0);
		const units = [];
		if (this.encoding === "utf-8") {
			let i = bytes.length >= 3 && bytes[0] === 239 && bytes[1] === 187 && bytes[2] === 191 ? 3 : 0;
			while (i < bytes.length) {
				const lead = bytes[i];
				if (lead < 128) {
					units.push(lead);
					i++;
					continue;
				}
				let continuationCount;
				let codePoint;
				if (lead >= 194 && lead < 224) {
					continuationCount = 1;
					codePoint = lead & 31;
				} else if (lead >= 224 && lead < 240) {
					continuationCount = 2;
					codePoint = lead & 15;
				} else if (lead >= 240 && lead < 245) {
					continuationCount = 3;
					codePoint = lead & 7;
				} else {
					units.push(65533);
					i++;
					continue;
				}
				let lowerBound = lead === 224 ? 160 : lead === 240 ? 144 : 128;
				let upperBound = lead === 237 ? 159 : lead === 244 ? 143 : 191;
				let j = 1;
				for (; j <= continuationCount; j++) {
					const byte = i + j < bytes.length ? bytes[i + j] : 0;
					if (byte < lowerBound || byte > upperBound) break;
					codePoint = codePoint << 6 | byte & 63;
					lowerBound = 128;
					upperBound = 191;
				}
				i += j;
				if (j <= continuationCount) units.push(65533);
				else if (codePoint >= 65536) {
					codePoint -= 65536;
					units.push(55296 | codePoint >> 10, 56320 | codePoint & 1023);
				} else units.push(codePoint);
			}
		} else {
			const littleEndian = this.encoding === "utf-16le";
			const bomLow = littleEndian ? 255 : 254;
			const bomHigh = littleEndian ? 254 : 255;
			let i = bytes.length >= 2 && bytes[0] === bomLow && bytes[1] === bomHigh ? 2 : 0;
			while (i + 1 < bytes.length) {
				const unit = littleEndian ? bytes[i] | bytes[i + 1] << 8 : bytes[i] << 8 | bytes[i + 1];
				i += 2;
				if (unit >= 55296 && unit <= 56319) {
					const next = i + 1 < bytes.length ? littleEndian ? bytes[i] | bytes[i + 1] << 8 : bytes[i] << 8 | bytes[i + 1] : -1;
					if (next >= 56320 && next <= 57343) {
						units.push(unit, next);
						i += 2;
					} else units.push(65533);
				} else if (unit >= 56320 && unit <= 57343) units.push(65533);
				else units.push(unit);
			}
			if (i < bytes.length) units.push(65533);
		}
		let result = "";
		for (let i = 0; i < units.length; i += 8192) result += String.fromCharCode(...units.slice(i, i + 8192));
		return result;
	}
};
var textDecoder = /* #__PURE__ */ new TextDecoder();
var textEncoder = /* #__PURE__ */ new TextEncoder();
var invertObject = (object) => {
	return Object.fromEntries(Object.entries(object).map(([key, value]) => [value, key]));
};
var COLOR_PRIMARIES_MAP = {
	bt709: 1,
	bt470bg: 5,
	smpte170m: 6,
	bt2020: 9,
	smpte432: 12
};
var COLOR_PRIMARIES_MAP_INVERSE = /* #__PURE__ */ invertObject(COLOR_PRIMARIES_MAP);
var TRANSFER_CHARACTERISTICS_MAP = {
	"bt709": 1,
	"smpte170m": 6,
	"linear": 8,
	"iec61966-2-1": 13,
	"pq": 16,
	"hlg": 18
};
var TRANSFER_CHARACTERISTICS_MAP_INVERSE = /* #__PURE__ */ invertObject(TRANSFER_CHARACTERISTICS_MAP);
var MATRIX_COEFFICIENTS_MAP = {
	"rgb": 0,
	"bt709": 1,
	"bt470bg": 5,
	"smpte170m": 6,
	"bt2020-ncl": 9
};
var MATRIX_COEFFICIENTS_MAP_INVERSE = /* #__PURE__ */ invertObject(MATRIX_COEFFICIENTS_MAP);
var colorSpaceIsComplete = (colorSpace) => {
	return !!colorSpace && !!colorSpace.primaries && !!colorSpace.transfer && !!colorSpace.matrix && colorSpace.fullRange !== void 0;
};
var colorSpaceIsEmpty = (colorSpace) => {
	return !colorSpace || colorSpace.primaries == null && colorSpace.transfer == null && colorSpace.matrix == null && colorSpace.fullRange == null;
};
var EMPTY_COLOR_SPACE = {
	primaries: void 0,
	transfer: void 0,
	matrix: void 0,
	fullRange: void 0
};
var isAllowSharedBufferSource = (x) => {
	return x instanceof ArrayBuffer || typeof SharedArrayBuffer !== "undefined" && x instanceof SharedArrayBuffer || ArrayBuffer.isView(x);
};
var AsyncMutex = class {
	constructor() {
		this.currentPromise = Promise.resolve();
		this.pending = 0;
	}
	async acquire() {
		let resolver;
		const nextPromise = new Promise((resolve) => {
			let resolved = false;
			resolver = () => {
				if (resolved) return;
				resolve();
				this.pending--;
				resolved = true;
			};
		});
		const currentPromiseAlias = this.currentPromise;
		this.currentPromise = nextPromise;
		this.pending++;
		await currentPromiseAlias;
		return resolver;
	}
};
var HEX_STRING_REGEX = /^[0-9a-fA-F]+$/;
var bytesToHexString = (bytes) => {
	return [...bytes].map((x) => x.toString(16).padStart(2, "0")).join("");
};
var hexStringToBytes = (hexString) => {
	assert(hexString.length % 2 === 0);
	const bytes = new Uint8Array(hexString.length / 2);
	for (let i = 0; i < hexString.length; i += 2) bytes[i / 2] = parseInt(hexString.slice(i, i + 2), 16);
	return bytes;
};
var reverseBitsU32 = (x) => {
	x = x >> 1 & 1431655765 | (x & 1431655765) << 1;
	x = x >> 2 & 858993459 | (x & 858993459) << 2;
	x = x >> 4 & 252645135 | (x & 252645135) << 4;
	x = x >> 8 & 16711935 | (x & 16711935) << 8;
	x = x >> 16 & 65535 | (x & 65535) << 16;
	return x >>> 0;
};
/** Returns the smallest index i such that val[i] === key, or -1 if no such index exists. */
var binarySearchExact = (arr, key, valueGetter) => {
	let low = 0;
	let high = arr.length - 1;
	let ans = -1;
	while (low <= high) {
		const mid = low + high >> 1;
		const midVal = valueGetter(arr[mid]);
		if (midVal === key) {
			ans = mid;
			high = mid - 1;
		} else if (midVal < key) low = mid + 1;
		else high = mid - 1;
	}
	return ans;
};
/** Returns the largest index i such that val[i] <= key, or -1 if no such index exists. */
var binarySearchLessOrEqual = (arr, key, valueGetter) => {
	let low = 0;
	let high = arr.length - 1;
	let ans = -1;
	while (low <= high) {
		const mid = low + (high - low + 1) / 2 | 0;
		if (valueGetter(arr[mid]) <= key) {
			ans = mid;
			low = mid + 1;
		} else high = mid - 1;
	}
	return ans;
};
/** Assumes the array is already sorted. */
var insertSorted = (arr, item, valueGetter) => {
	const insertionIndex = binarySearchLessOrEqual(arr, valueGetter(item), valueGetter);
	arr.splice(insertionIndex + 1, 0, item);
};
var promiseWithResolvers = () => {
	let resolve;
	let reject;
	return {
		promise: new Promise((res, rej) => {
			resolve = res;
			reject = rej;
		}),
		resolve,
		reject
	};
};
var removeItem = (arr, item) => {
	const index = arr.indexOf(item);
	if (index !== -1) arr.splice(index, 1);
};
var findLast = (arr, predicate) => {
	for (let i = arr.length - 1; i >= 0; i--) if (predicate(arr[i])) return arr[i];
};
var findLastIndex = (arr, predicate) => {
	for (let i = arr.length - 1; i >= 0; i--) if (predicate(arr[i])) return i;
	return -1;
};
var toAsyncIterator = async function* (source) {
	if (Symbol.iterator in source) yield* source[Symbol.iterator]();
	else yield* source[Symbol.asyncIterator]();
};
var validateAnyIterable = (iterable) => {
	if (!(Symbol.iterator in iterable) && !(Symbol.asyncIterator in iterable)) throw new TypeError("Argument must be an iterable or async iterable.");
};
var assertNever = (x) => {
	throw new Error(`Unexpected value: ${x}`);
};
var getUint24 = (view, byteOffset, littleEndian) => {
	const byte1 = view.getUint8(byteOffset);
	const byte2 = view.getUint8(byteOffset + 1);
	const byte3 = view.getUint8(byteOffset + 2);
	if (littleEndian) return byte1 | byte2 << 8 | byte3 << 16;
	else return byte1 << 16 | byte2 << 8 | byte3;
};
var setUint24 = (view, byteOffset, value, littleEndian) => {
	value = value >>> 0;
	value = value & 16777215;
	if (littleEndian) {
		view.setUint8(byteOffset, value & 255);
		view.setUint8(byteOffset + 1, value >>> 8 & 255);
		view.setUint8(byteOffset + 2, value >>> 16 & 255);
	} else {
		view.setUint8(byteOffset, value >>> 16 & 255);
		view.setUint8(byteOffset + 1, value >>> 8 & 255);
		view.setUint8(byteOffset + 2, value & 255);
	}
};
var setInt24 = (view, byteOffset, value, littleEndian) => {
	value = clamp(value, -8388608, 8388607);
	if (value < 0) value = value + 16777216 & 16777215;
	setUint24(view, byteOffset, value, littleEndian);
};
/**
* Calls a function on each value spat out by an async generator. The reason for writing this manually instead of
* using a generator function is that the generator function queues return() calls - here, we forward them immediately.
*/
var mapAsyncGenerator = (generator, map) => {
	return {
		async next() {
			const result = await generator.next();
			if (result.done) return {
				value: void 0,
				done: true
			};
			else return {
				value: map(result.value),
				done: false
			};
		},
		return() {
			return generator.return();
		},
		throw(error) {
			return generator.throw(error);
		},
		[Symbol.asyncIterator]() {
			return this;
		}
	};
};
var clamp = (value, min, max) => {
	return Math.max(min, Math.min(max, value));
};
var lerp = (from, to, t) => {
	return from + (to - from) * t;
};
var roundIfAlmostInteger = (value) => {
	const rounded = Math.round(value);
	if (Math.abs(value / rounded - 1) < 10 * Number.EPSILON) return rounded;
	else return value;
};
var roundToMultiple = (value, multiple) => {
	return Math.round(value / multiple) * multiple;
};
var roundToDivisor = (value, multiple) => {
	return Math.round(value * multiple) / multiple;
};
var floorToMultiple = (value, multiple) => {
	return Math.floor(value / multiple) * multiple;
};
var floorToDivisor = (value, multiple) => {
	return Math.floor(value * multiple) / multiple;
};
var ilog = (x) => {
	let ret = 0;
	while (x) {
		ret++;
		x >>= 1;
	}
	return ret;
};
var popcount = (value) => {
	let count = 0;
	while (value !== 0) {
		value &= value - 1;
		count++;
	}
	return count;
};
var ISO_639_2_REGEX = /^[a-z]{3}$/;
var isIso639Dash2LanguageCode = (x) => {
	return ISO_639_2_REGEX.test(x);
};
var SECOND_TO_MICROSECOND_FACTOR = 1e6 * (1 + Number.EPSILON);
/**
* Merges two RequestInit objects with special handling for headers.
* Headers are merged case-insensitively, but original casing is preserved.
* init2 headers take precedence and will override case-insensitive matches from init1.
*/
var mergeRequestInit = (init1, init2) => {
	const merged = {
		...init1,
		...init2
	};
	if (init1.headers || init2.headers) {
		const headers1 = init1.headers ? normalizeHeaders(init1.headers) : {};
		const headers2 = init2.headers ? normalizeHeaders(init2.headers) : {};
		const mergedHeaders = { ...headers1 };
		Object.entries(headers2).forEach(([key2, value2]) => {
			const existingKey = Object.keys(mergedHeaders).find((key1) => key1.toLowerCase() === key2.toLowerCase());
			if (existingKey) delete mergedHeaders[existingKey];
			mergedHeaders[key2] = value2;
		});
		merged.headers = mergedHeaders;
	}
	return merged;
};
/** Normalizes HeadersInit to a Record<string, string> format. */
var normalizeHeaders = (headers) => {
	if (headers instanceof Headers) {
		const result = {};
		headers.forEach((value, key) => {
			result[key] = value;
		});
		return result;
	}
	if (Array.isArray(headers)) {
		const result = {};
		headers.forEach(([key, value]) => {
			result[key] = value;
		});
		return result;
	}
	return headers;
};
var retriedFetch = async (fetchFn, url, requestInit, getRetryDelay, shouldStop) => {
	let attempts = 0;
	while (true) try {
		return await fetchFn(url, requestInit);
	} catch (error) {
		if (shouldStop()) throw error;
		attempts++;
		const retryDelayInSeconds = getRetryDelay(attempts, error, url);
		if (retryDelayInSeconds === null) throw error;
		Logging._error("Retrying failed fetch. Error:", error);
		if (!Number.isFinite(retryDelayInSeconds) || retryDelayInSeconds < 0) throw new TypeError("Retry delay must be a non-negative finite number.");
		if (retryDelayInSeconds > 0) await wait(1e3 * retryDelayInSeconds);
		if (shouldStop()) throw error;
	}
};
var computeRationalApproximation = (x, maxDenominator) => {
	const sign = x < 0 ? -1 : 1;
	x = Math.abs(x);
	let prevNumerator = 0, prevDenominator = 1;
	let currNumerator = 1, currDenominator = 0;
	let remainder = x;
	while (true) {
		const integer = Math.floor(remainder);
		const nextNumerator = integer * currNumerator + prevNumerator;
		const nextDenominator = integer * currDenominator + prevDenominator;
		if (nextDenominator > maxDenominator) return {
			num: sign * currNumerator,
			den: currDenominator
		};
		prevNumerator = currNumerator;
		prevDenominator = currDenominator;
		currNumerator = nextNumerator;
		currDenominator = nextDenominator;
		remainder = 1 / (remainder - integer);
		if (!isFinite(remainder)) break;
	}
	return {
		num: sign * currNumerator,
		den: currDenominator
	};
};
var CallSerializer = class {
	constructor() {
		this.currentPromise = Promise.resolve();
	}
	call(fn) {
		return this.currentPromise = this.currentPromise.then(fn);
	}
};
var isWebKitCache = null;
var isWebKit = () => {
	if (isWebKitCache !== null) return isWebKitCache;
	return isWebKitCache = !!(typeof navigator !== "undefined" && (navigator.vendor?.match(/apple/i) || /AppleWebKit/.test(navigator.userAgent) && !/Chrome/.test(navigator.userAgent) || /\b(iPad|iPhone|iPod)\b/.test(navigator.userAgent)));
};
var isFirefoxCache = null;
var isFirefox = () => {
	if (isFirefoxCache !== null) return isFirefoxCache;
	return isFirefoxCache = typeof navigator !== "undefined" && navigator.userAgent?.includes("Firefox");
};
var isChromiumCache = null;
var isChromium = () => {
	if (isChromiumCache !== null) return isChromiumCache;
	return isChromiumCache = !!(typeof navigator !== "undefined" && (navigator.vendor?.includes("Google Inc") || /Chrome/.test(navigator.userAgent)));
};
var missingWebCodecsClassMessage = (className) => {
	if (typeof globalThis.isSecureContext !== "undefined" && !globalThis.isSecureContext) return `${className} is not available in this environment; this may be because this page is running in an insecure context. Try serving your page over HTTPS or use localhost.`;
	return `${className} is not available in this environment.`;
};
var isCodecReclaimedError = (error) => {
	return error instanceof DOMException && error.name === "QuotaExceededError" && /reclaimed/i.test(error.message);
};
var NativePromiseConstructor = (/* #__PURE__ */ (async () => {})()).constructor;
/**
* Needed to properly deal with custom Promise implementations and because this is closer to how the JS spec does it.
*/
var isThenable = (value) => {
	if (value instanceof NativePromiseConstructor || value instanceof Promise) return true;
	return typeof value?.then === "function";
};
/** Acts like `??` except the condition is -1 and not null/undefined. */
var coalesceIndex = (a, b) => {
	return a !== -1 ? a : b;
};
var closedIntervalsOverlap = (startA, endA, startB, endB) => {
	return startA <= endB && startB <= endA;
};
var keyValueIterator = function* (object) {
	for (const key in object) {
		const value = object[key];
		if (value === void 0) continue;
		yield {
			key,
			value
		};
	}
};
var imageMimeTypeToExtension = (mimeType) => {
	switch (mimeType.toLowerCase()) {
		case "image/jpeg":
		case "image/jpg": return ".jpg";
		case "image/png": return ".png";
		case "image/gif": return ".gif";
		case "image/webp": return ".webp";
		case "image/bmp": return ".bmp";
		case "image/svg+xml": return ".svg";
		case "image/tiff": return ".tiff";
		case "image/avif": return ".avif";
		case "image/x-icon":
		case "image/vnd.microsoft.icon": return ".ico";
		default: return null;
	}
};
var base64ToBytes = (base64) => {
	const decoded = atob(base64);
	const bytes = new Uint8Array(decoded.length);
	for (let i = 0; i < decoded.length; i++) bytes[i] = decoded.charCodeAt(i);
	return bytes;
};
var uint8ArraysAreEqual = (a, b) => {
	if (a.length !== b.length) return false;
	for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
	return true;
};
var polyfillSymbolDispose = () => {
	Symbol.dispose ??= Symbol("Symbol.dispose");
};
var isNumber = (x) => {
	return typeof x === "number" && !Number.isNaN(x);
};
var joinPaths = (basePath, relativePath) => {
	if (relativePath.includes("://")) return relativePath;
	if (basePath.includes("://")) {
		const queryIndex = basePath.indexOf("?");
		if (queryIndex !== -1) basePath = basePath.slice(0, queryIndex);
	}
	let result;
	if (relativePath.startsWith("/")) {
		const protocolIndex = basePath.indexOf("://");
		if (protocolIndex === -1) result = relativePath;
		else {
			const pathStart = basePath.indexOf("/", protocolIndex + 3);
			if (pathStart === -1) result = basePath + relativePath;
			else result = basePath.slice(0, pathStart) + relativePath;
		}
	} else {
		const lastSlash = basePath.lastIndexOf("/");
		if (lastSlash === -1) result = relativePath;
		else result = basePath.slice(0, lastSlash + 1) + relativePath;
	}
	let prefix = "";
	const protocolIndex = result.indexOf("://");
	if (protocolIndex !== -1) {
		const pathStart = result.indexOf("/", protocolIndex + 3);
		if (pathStart !== -1) {
			prefix = result.slice(0, pathStart);
			result = result.slice(pathStart);
		}
	}
	const segments = result.split("/");
	const normalized = [];
	for (const segment of segments) if (segment === "..") normalized.pop();
	else if (segment !== ".") normalized.push(segment);
	return prefix + normalized.join("/");
};
var getQueryParameter = (path, name) => {
	const queryIndex = path.indexOf("?");
	if (queryIndex === -1) return null;
	const fragmentIndex = path.indexOf("#", queryIndex);
	const query = path.slice(queryIndex + 1, fragmentIndex === -1 ? void 0 : fragmentIndex);
	for (const parameter of query.split("&")) {
		const equalsIndex = parameter.indexOf("=");
		const encodedName = equalsIndex === -1 ? parameter : parameter.slice(0, equalsIndex);
		if (decodeURIComponent(encodedName) !== name) continue;
		const encodedValue = equalsIndex === -1 ? "" : parameter.slice(equalsIndex + 1);
		return decodeURIComponent(encodedValue);
	}
	return null;
};
var arrayCount = (array, predicate) => {
	let count = 0;
	for (let i = 0; i < array.length; i++) if (predicate(array[i])) count++;
	return count;
};
var arrayArgmin = (array, getValue) => {
	let minIndex = -1;
	let minValue = Infinity;
	for (let i = 0; i < array.length; i++) {
		const value = getValue(array[i]);
		if (value < minValue) {
			minValue = value;
			minIndex = i;
		}
	}
	return minIndex;
};
var simplifyRational = (rational) => {
	assert(Number.isInteger(rational.num));
	assert(Number.isInteger(rational.den));
	assert(rational.den !== 0);
	let a = Math.abs(rational.num);
	let b = Math.abs(rational.den);
	while (b !== 0) {
		const t = a % b;
		a = b;
		b = t;
	}
	const gcd = a || 1;
	return {
		num: rational.num / gcd,
		den: rational.den / gcd
	};
};
var validateRectangle = (rect, propertyPath) => {
	if (typeof rect !== "object" || !rect) throw new TypeError(`${propertyPath} must be an object.`);
	if (!Number.isInteger(rect.left) || rect.left < 0) throw new TypeError(`${propertyPath}.left must be a non-negative integer.`);
	if (!Number.isInteger(rect.top) || rect.top < 0) throw new TypeError(`${propertyPath}.top must be a non-negative integer.`);
	if (!Number.isInteger(rect.width) || rect.width < 0) throw new TypeError(`${propertyPath}.width must be a non-negative integer.`);
	if (!Number.isInteger(rect.height) || rect.height < 0) throw new TypeError(`${propertyPath}.height must be a non-negative integer.`);
};
var wait = (ms) => {
	return new Promise((resolve) => setTimeout(resolve, ms));
};
var toArray = (x) => {
	if (Array.isArray(x)) return x;
	else return [x];
};
/**
* A class that manages event listeners and dispatches events to them.
*
* @group Miscellaneous
* @public
*/
var EventEmitter = class {
	constructor() {
		/** @internal */
		this._listeners = /* @__PURE__ */ new Map();
	}
	/** Registers a listener for the given event. Returns a function that, when called, removes the listener again. */
	on(event, listener, options) {
		if (!this._listeners.has(event)) this._listeners.set(event, /* @__PURE__ */ new Set());
		const entry = {
			fn: listener,
			once: options?.once ?? false
		};
		this._listeners.get(event).add(entry);
		return () => {
			this._listeners.get(event)?.delete(entry);
		};
	}
	/** @internal */
	_emit(...args) {
		const [event, data] = args;
		const listeners = this._listeners.get(event);
		if (!listeners) return;
		for (const entry of listeners) {
			try {
				entry.fn(data);
			} catch (error) {
				console.error(error);
			}
			if (entry.once) listeners.delete(entry);
		}
	}
};
var isRecordStringString = (value) => {
	return value !== null && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype && Object.values(value).every((x) => typeof x === "string");
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/logging.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
/**
* Controls how much information Mediabunny prints to the console. Higher levels include all lower levels.
*
* @group Logging
* @public
*/
var LogLevel;
(function(LogLevel) {
	/** Nothing is printed to the console. */
	LogLevel[LogLevel["Silent"] = 0] = "Silent";
	/** Only errors are printed. */
	LogLevel[LogLevel["Errors"] = 1] = "Errors";
	/** Errors and warnings are printed. */
	LogLevel[LogLevel["Warnings"] = 2] = "Warnings";
	/** Errors, warnings, and informational messages are printed. */
	LogLevel[LogLevel["Info"] = 3] = "Info";
})(LogLevel || (LogLevel = {}));
/**
* Mediabunny's central logging singleton. Use {@link Logging.level} to control how much is printed to the console,
* and subscribe to log events using {@link Logging.on}.
*
* Having manual control over logging is useful for command-line applications where you want full say over the output.
*
* @group Logging
* @public
*/
var Logging = class Logging {
	constructor() {}
	/** The current log level. Defaults to {@link LogLevel.Info}. */
	static get level() {
		return Logging._level;
	}
	static set level(value) {
		if (value !== LogLevel.Silent && value !== LogLevel.Errors && value !== LogLevel.Warnings && value !== LogLevel.Info) throw new TypeError("Invalid log level. Use one of the values of the LogLevel enum.");
		Logging._level = value;
	}
	/** @internal */
	static get _emitter() {
		return Logging._emitterInstance ??= new EventEmitter();
	}
	/** Registers a listener for a log event. Returns a function that, when called, removes the listener again. */
	static on(event, listener, options) {
		return Logging._emitter.on(event, listener, options);
	}
	/** @internal */
	static _error(...args) {
		Logging._emitter._emit("error", args);
		if (Logging._level >= LogLevel.Errors) console.error(...args);
	}
	/** @internal */
	static _warn(...args) {
		Logging._emitter._emit("warn", args);
		if (Logging._level >= LogLevel.Warnings) console.warn(...args);
	}
	/** @internal */
	static _info(...args) {
		Logging._emitter._emit("info", args);
		if (Logging._level >= LogLevel.Info) console.info(...args);
	}
};
/** @internal */
Logging._level = LogLevel.Info;
/** @internal */
Logging._emitterInstance = null;
//#endregion
//#region node_modules/mediabunny/dist/modules/shared/bitstream.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var Bitstream = class Bitstream {
	constructor(bytes) {
		this.bytes = bytes;
		/** Current offset in bits. */
		this.pos = 0;
	}
	seekToByte(byteOffset) {
		this.pos = 8 * byteOffset;
	}
	readBit() {
		const byteIndex = Math.floor(this.pos / 8);
		const byte = this.bytes[byteIndex] ?? 0;
		const bitIndex = 7 - (this.pos & 7);
		const bit = (byte & 1 << bitIndex) >> bitIndex;
		this.pos++;
		return bit;
	}
	readBits(n) {
		if (n === 1) return this.readBit();
		let result = 0;
		for (let i = 0; i < n; i++) {
			result <<= 1;
			result |= this.readBit();
		}
		return result;
	}
	writeBits(n, value) {
		const end = this.pos + n;
		for (let i = this.pos; i < end; i++) {
			const byteIndex = Math.floor(i / 8);
			let byte = this.bytes[byteIndex];
			const bitIndex = 7 - (i & 7);
			byte &= ~(1 << bitIndex);
			byte |= (value & 1 << end - i - 1) >> end - i - 1 << bitIndex;
			this.bytes[byteIndex] = byte;
		}
		this.pos = end;
	}
	copyBits(n, other) {
		let i = 0;
		for (; i < n - 7; i += 8) this.writeBits(8, other.readBits(8));
		const leftover = n - i;
		if (leftover > 0) this.writeBits(leftover, other.readBits(leftover));
	}
	readAlignedByte() {
		if (this.pos % 8 !== 0) throw new Error("Bitstream is not byte-aligned.");
		const byteIndex = this.pos / 8;
		const byte = this.bytes[byteIndex] ?? 0;
		this.pos += 8;
		return byte;
	}
	skipBits(n) {
		this.pos += n;
	}
	getBitsLeft() {
		return this.bytes.length * 8 - this.pos;
	}
	clone() {
		const clone = new Bitstream(this.bytes);
		clone.pos = this.pos;
		return clone;
	}
};
//#endregion
//#region node_modules/mediabunny/dist/modules/shared/aac-misc.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var aacFrequencyTable = [
	96e3,
	88200,
	64e3,
	48e3,
	44100,
	32e3,
	24e3,
	22050,
	16e3,
	12e3,
	11025,
	8e3,
	7350
];
var aacChannelMap = [
	-1,
	1,
	2,
	3,
	4,
	5,
	6,
	8
];
var parseAacAudioSpecificConfig = (bytes) => {
	if (!bytes || bytes.byteLength < 2) throw new TypeError("AAC description must be at least 2 bytes long.");
	const bitstream = new Bitstream(bytes);
	const objectType = readAacObjectType(bitstream);
	const { frequencyIndex, sampleRate } = readAacSamplingFrequency(bitstream);
	const channelConfiguration = bitstream.readBits(4);
	let numberOfChannels = null;
	if (channelConfiguration >= 1 && channelConfiguration <= 7) numberOfChannels = aacChannelMap[channelConfiguration];
	let coreObjectType = objectType;
	let psPresent = false;
	let outputSampleRate = sampleRate;
	if (objectType === 5 || objectType === 29) {
		psPresent = objectType === 29;
		outputSampleRate = readAacSamplingFrequency(bitstream).sampleRate;
		coreObjectType = readAacObjectType(bitstream);
		if (coreObjectType === 22) bitstream.skipBits(4);
	} else while (bitstream.getBitsLeft() > 15) {
		const searchStart = bitstream.pos;
		if (bitstream.readBits(11) !== 695) {
			bitstream.pos = searchStart + 1;
			continue;
		}
		if (readAacObjectType(bitstream) === 5 && bitstream.readBits(1)) {
			outputSampleRate = readAacSamplingFrequency(bitstream).sampleRate;
			if (bitstream.getBitsLeft() > 11 && bitstream.readBits(11) === 1352) psPresent = !!bitstream.readBits(1);
		}
		break;
	}
	if (numberOfChannels !== null && numberOfChannels > 1) psPresent = false;
	return {
		objectType,
		coreObjectType,
		frequencyIndex,
		channelConfiguration,
		outputSampleRate,
		outputNumberOfChannels: psPresent && numberOfChannels === 1 ? 2 : numberOfChannels
	};
};
var readAacObjectType = (bitstream) => {
	const objectType = bitstream.readBits(5);
	return objectType === 31 ? 32 + bitstream.readBits(6) : objectType;
};
var readAacSamplingFrequency = (bitstream) => {
	const frequencyIndex = bitstream.readBits(4);
	if (frequencyIndex === 15) return {
		frequencyIndex,
		sampleRate: bitstream.readBits(24)
	};
	return {
		frequencyIndex,
		sampleRate: frequencyIndex < aacFrequencyTable.length ? aacFrequencyTable[frequencyIndex] : null
	};
};
var buildAacAudioSpecificConfig = (config) => {
	const usesSbr = config.objectType === 5 || config.objectType === 29;
	const usesPs = config.objectType === 29;
	const coreSampleRate = usesSbr ? config.outputSampleRate / 2 : config.outputSampleRate;
	const coreNumberOfChannels = usesPs ? 1 : config.outputNumberOfChannels;
	const channelConfiguration = aacChannelMap.indexOf(coreNumberOfChannels);
	if (channelConfiguration === -1) throw new TypeError(`Unsupported number of channels: ${config.outputNumberOfChannels}`);
	let bitCount = 16;
	if (config.objectType >= 32) bitCount += 6;
	if (findAacFrequencyIndex(coreSampleRate) === 15) bitCount += 24;
	if (usesSbr) {
		bitCount += 9;
		if (findAacFrequencyIndex(config.outputSampleRate) === 15) bitCount += 24;
	}
	const byteCount = Math.ceil(bitCount / 8);
	const bytes = new Uint8Array(byteCount);
	const bitstream = new Bitstream(bytes);
	writeAacObjectType(bitstream, config.objectType);
	writeAacSamplingFrequency(bitstream, coreSampleRate);
	bitstream.writeBits(4, channelConfiguration);
	if (usesSbr) {
		writeAacSamplingFrequency(bitstream, config.outputSampleRate);
		writeAacObjectType(bitstream, 2);
	}
	bitstream.writeBits(3, 0);
	return bytes;
};
var writeAacObjectType = (bitstream, objectType) => {
	if (objectType < 32) bitstream.writeBits(5, objectType);
	else {
		bitstream.writeBits(5, 31);
		bitstream.writeBits(6, objectType - 32);
	}
};
var writeAacSamplingFrequency = (bitstream, sampleRate) => {
	const frequencyIndex = findAacFrequencyIndex(sampleRate);
	bitstream.writeBits(4, frequencyIndex);
	if (frequencyIndex === 15) bitstream.writeBits(24, sampleRate);
};
var findAacFrequencyIndex = (sampleRate) => {
	const index = aacFrequencyTable.indexOf(sampleRate);
	return index === -1 ? 15 : index;
};
//#endregion
//#region node_modules/mediabunny/dist/modules/shared/ac3-misc.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
/** Sample rates indexed by fscod (Table 4.1) */
var AC3_SAMPLE_RATES = [
	48e3,
	44100,
	32e3
];
/** E-AC-3 reduced sample rates for fscod2 per ATSC A/52:2018 */
var EAC3_REDUCED_SAMPLE_RATES = [
	24e3,
	22050,
	16e3
];
//#endregion
//#region node_modules/mediabunny/dist/modules/src/codec-data.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var AvcNalUnitType;
(function(AvcNalUnitType) {
	AvcNalUnitType[AvcNalUnitType["NON_IDR_SLICE"] = 1] = "NON_IDR_SLICE";
	AvcNalUnitType[AvcNalUnitType["SLICE_DPA"] = 2] = "SLICE_DPA";
	AvcNalUnitType[AvcNalUnitType["SLICE_DPB"] = 3] = "SLICE_DPB";
	AvcNalUnitType[AvcNalUnitType["SLICE_DPC"] = 4] = "SLICE_DPC";
	AvcNalUnitType[AvcNalUnitType["IDR"] = 5] = "IDR";
	AvcNalUnitType[AvcNalUnitType["SEI"] = 6] = "SEI";
	AvcNalUnitType[AvcNalUnitType["SPS"] = 7] = "SPS";
	AvcNalUnitType[AvcNalUnitType["PPS"] = 8] = "PPS";
	AvcNalUnitType[AvcNalUnitType["AUD"] = 9] = "AUD";
	AvcNalUnitType[AvcNalUnitType["SPS_EXT"] = 13] = "SPS_EXT";
})(AvcNalUnitType || (AvcNalUnitType = {}));
var HevcNalUnitType;
(function(HevcNalUnitType) {
	HevcNalUnitType[HevcNalUnitType["RASL_N"] = 8] = "RASL_N";
	HevcNalUnitType[HevcNalUnitType["RASL_R"] = 9] = "RASL_R";
	HevcNalUnitType[HevcNalUnitType["BLA_W_LP"] = 16] = "BLA_W_LP";
	HevcNalUnitType[HevcNalUnitType["RSV_IRAP_VCL23"] = 23] = "RSV_IRAP_VCL23";
	HevcNalUnitType[HevcNalUnitType["VPS_NUT"] = 32] = "VPS_NUT";
	HevcNalUnitType[HevcNalUnitType["SPS_NUT"] = 33] = "SPS_NUT";
	HevcNalUnitType[HevcNalUnitType["PPS_NUT"] = 34] = "PPS_NUT";
	HevcNalUnitType[HevcNalUnitType["AUD_NUT"] = 35] = "AUD_NUT";
	HevcNalUnitType[HevcNalUnitType["PREFIX_SEI_NUT"] = 39] = "PREFIX_SEI_NUT";
	HevcNalUnitType[HevcNalUnitType["SUFFIX_SEI_NUT"] = 40] = "SUFFIX_SEI_NUT";
})(HevcNalUnitType || (HevcNalUnitType = {}));
var iterateNalUnitsInAnnexB = function* (packetData) {
	let i = 0;
	let nalStart = -1;
	while (i < packetData.length - 2) {
		const zeroIndex = packetData.indexOf(0, i);
		if (zeroIndex === -1 || zeroIndex >= packetData.length - 2) break;
		i = zeroIndex;
		let startCodeLength = 0;
		if (i + 3 < packetData.length && packetData[i + 1] === 0 && packetData[i + 2] === 0 && packetData[i + 3] === 1) startCodeLength = 4;
		else if (packetData[i + 1] === 0 && packetData[i + 2] === 1) startCodeLength = 3;
		if (startCodeLength === 0) {
			i++;
			continue;
		}
		if (nalStart !== -1 && i > nalStart) yield {
			offset: nalStart,
			length: i - nalStart
		};
		nalStart = i + startCodeLength;
		i = nalStart;
	}
	if (nalStart !== -1 && nalStart < packetData.length) yield {
		offset: nalStart,
		length: packetData.length - nalStart
	};
};
var iterateNalUnitsInLengthPrefixed = function* (packetData, lengthSize) {
	let offset = 0;
	const dataView = new DataView(packetData.buffer, packetData.byteOffset, packetData.byteLength);
	while (offset + lengthSize <= packetData.length) {
		let nalUnitLength;
		if (lengthSize === 1) nalUnitLength = dataView.getUint8(offset);
		else if (lengthSize === 2) nalUnitLength = dataView.getUint16(offset, false);
		else if (lengthSize === 3) nalUnitLength = getUint24(dataView, offset, false);
		else {
			assert(lengthSize === 4);
			nalUnitLength = dataView.getUint32(offset, false);
		}
		offset += lengthSize;
		yield {
			offset,
			length: nalUnitLength
		};
		offset += nalUnitLength;
	}
};
var iterateAvcNalUnits = (packetData, decoderConfig) => {
	if (decoderConfig.description) return iterateNalUnitsInLengthPrefixed(packetData, (toUint8Array(decoderConfig.description)[4] & 3) + 1);
	else return iterateNalUnitsInAnnexB(packetData);
};
var extractNalUnitTypeForAvc = (byte) => {
	return byte & 31;
};
var removeEmulationPreventionBytes = (data) => {
	const result = [];
	const len = data.length;
	for (let i = 0; i < len; i++) if (i + 2 < len && data[i] === 0 && data[i + 1] === 0 && data[i + 2] === 3) {
		result.push(0, 0);
		i += 2;
	} else result.push(data[i]);
	return new Uint8Array(result);
};
var addEmulationPreventionBytes = (data) => {
	const result = [];
	let zeroCount = 0;
	for (const byte of data) {
		if (zeroCount === 2 && byte <= 3) {
			result.push(3);
			zeroCount = 0;
		}
		result.push(byte);
		zeroCount = byte === 0 ? zeroCount + 1 : 0;
	}
	return new Uint8Array(result);
};
var ANNEX_B_START_CODE = new Uint8Array([
	0,
	0,
	0,
	1
]);
var concatNalUnitsInAnnexB = (nalUnits) => {
	const totalLength = nalUnits.reduce((a, b) => a + ANNEX_B_START_CODE.byteLength + b.byteLength, 0);
	const result = new Uint8Array(totalLength);
	let offset = 0;
	for (const nalUnit of nalUnits) {
		result.set(ANNEX_B_START_CODE, offset);
		offset += ANNEX_B_START_CODE.byteLength;
		result.set(nalUnit, offset);
		offset += nalUnit.byteLength;
	}
	return result;
};
var concatNalUnitsInLengthPrefixed = (nalUnits, lengthSize) => {
	const totalLength = nalUnits.reduce((a, b) => a + lengthSize + b.byteLength, 0);
	const result = new Uint8Array(totalLength);
	let offset = 0;
	for (const nalUnit of nalUnits) {
		const dataView = new DataView(result.buffer, result.byteOffset, result.byteLength);
		switch (lengthSize) {
			case 1:
				dataView.setUint8(offset, nalUnit.byteLength);
				break;
			case 2:
				dataView.setUint16(offset, nalUnit.byteLength, false);
				break;
			case 3:
				setUint24(dataView, offset, nalUnit.byteLength, false);
				break;
			case 4: dataView.setUint32(offset, nalUnit.byteLength, false);
		}
		offset += lengthSize;
		result.set(nalUnit, offset);
		offset += nalUnit.byteLength;
	}
	return result;
};
var concatAvcNalUnits = (nalUnits, decoderConfig) => {
	if (decoderConfig.description) return concatNalUnitsInLengthPrefixed(nalUnits, (toUint8Array(decoderConfig.description)[4] & 3) + 1);
	else return concatNalUnitsInAnnexB(nalUnits);
};
/** Builds an AvcDecoderConfigurationRecord from an AVC packet in Annex B format. */
var extractAvcDecoderConfigurationRecord = (packetData) => {
	try {
		const spsUnits = [];
		const ppsUnits = [];
		const spsExtUnits = [];
		for (const loc of iterateNalUnitsInAnnexB(packetData)) {
			const nalUnit = packetData.subarray(loc.offset, loc.offset + loc.length);
			const type = extractNalUnitTypeForAvc(nalUnit[0]);
			if (type === AvcNalUnitType.SPS) spsUnits.push(nalUnit);
			else if (type === AvcNalUnitType.PPS) ppsUnits.push(nalUnit);
			else if (type === AvcNalUnitType.SPS_EXT) spsExtUnits.push(nalUnit);
		}
		if (spsUnits.length === 0) return null;
		if (ppsUnits.length === 0) return null;
		const spsData = spsUnits[0];
		const spsInfo = parseAvcSps(spsData);
		assert(spsInfo !== null);
		const hasExtendedData = spsInfo.profileIdc === 100 || spsInfo.profileIdc === 110 || spsInfo.profileIdc === 122 || spsInfo.profileIdc === 144;
		return {
			configurationVersion: 1,
			avcProfileIndication: spsInfo.profileIdc,
			profileCompatibility: spsInfo.constraintFlags,
			avcLevelIndication: spsInfo.levelIdc,
			lengthSizeMinusOne: 3,
			sequenceParameterSets: spsUnits,
			pictureParameterSets: ppsUnits,
			chromaFormat: hasExtendedData ? spsInfo.chromaFormatIdc : null,
			bitDepthLumaMinus8: hasExtendedData ? spsInfo.bitDepthLumaMinus8 : null,
			bitDepthChromaMinus8: hasExtendedData ? spsInfo.bitDepthChromaMinus8 : null,
			sequenceParameterSetExt: hasExtendedData ? spsExtUnits : null
		};
	} catch (error) {
		Logging._error("Error building AVC Decoder Configuration Record:", error);
		return null;
	}
};
/** Serializes an AvcDecoderConfigurationRecord into the format specified in Section 5.3.3.1 of ISO 14496-15. */
var serializeAvcDecoderConfigurationRecord = (record) => {
	const bytes = [];
	bytes.push(record.configurationVersion);
	bytes.push(record.avcProfileIndication);
	bytes.push(record.profileCompatibility);
	bytes.push(record.avcLevelIndication);
	bytes.push(252 | record.lengthSizeMinusOne & 3);
	bytes.push(224 | record.sequenceParameterSets.length & 31);
	for (const sps of record.sequenceParameterSets) {
		const length = sps.byteLength;
		bytes.push(length >> 8);
		bytes.push(length & 255);
		for (let i = 0; i < length; i++) bytes.push(sps[i]);
	}
	bytes.push(record.pictureParameterSets.length);
	for (const pps of record.pictureParameterSets) {
		const length = pps.byteLength;
		bytes.push(length >> 8);
		bytes.push(length & 255);
		for (let i = 0; i < length; i++) bytes.push(pps[i]);
	}
	if ((record.avcProfileIndication === 100 || record.avcProfileIndication === 110 || record.avcProfileIndication === 122 || record.avcProfileIndication === 144) && record.chromaFormat !== null) {
		assert(record.bitDepthLumaMinus8 !== null);
		assert(record.bitDepthChromaMinus8 !== null);
		assert(record.sequenceParameterSetExt !== null);
		bytes.push(252 | record.chromaFormat & 3);
		bytes.push(248 | record.bitDepthLumaMinus8 & 7);
		bytes.push(248 | record.bitDepthChromaMinus8 & 7);
		bytes.push(record.sequenceParameterSetExt.length);
		for (const spsExt of record.sequenceParameterSetExt) {
			const length = spsExt.byteLength;
			bytes.push(length >> 8);
			bytes.push(length & 255);
			for (let i = 0; i < length; i++) bytes.push(spsExt[i]);
		}
	}
	return new Uint8Array(bytes);
};
/** Deserializes an AvcDecoderConfigurationRecord from the format specified in Section 5.3.3.1 of ISO 14496-15. */
var deserializeAvcDecoderConfigurationRecord = (data) => {
	try {
		const view = toDataView(data);
		let offset = 0;
		const configurationVersion = view.getUint8(offset++);
		const avcProfileIndication = view.getUint8(offset++);
		const profileCompatibility = view.getUint8(offset++);
		const avcLevelIndication = view.getUint8(offset++);
		const lengthSizeMinusOne = view.getUint8(offset++) & 3;
		const numOfSequenceParameterSets = view.getUint8(offset++) & 31;
		const sequenceParameterSets = [];
		for (let i = 0; i < numOfSequenceParameterSets; i++) {
			const length = view.getUint16(offset, false);
			offset += 2;
			sequenceParameterSets.push(data.subarray(offset, offset + length));
			offset += length;
		}
		const numOfPictureParameterSets = view.getUint8(offset++);
		const pictureParameterSets = [];
		for (let i = 0; i < numOfPictureParameterSets; i++) {
			const length = view.getUint16(offset, false);
			offset += 2;
			pictureParameterSets.push(data.subarray(offset, offset + length));
			offset += length;
		}
		const record = {
			configurationVersion,
			avcProfileIndication,
			profileCompatibility,
			avcLevelIndication,
			lengthSizeMinusOne,
			sequenceParameterSets,
			pictureParameterSets,
			chromaFormat: null,
			bitDepthLumaMinus8: null,
			bitDepthChromaMinus8: null,
			sequenceParameterSetExt: null
		};
		if ((avcProfileIndication === 100 || avcProfileIndication === 110 || avcProfileIndication === 122 || avcProfileIndication === 144) && offset + 4 <= data.length) {
			const chromaFormat = view.getUint8(offset++) & 3;
			const bitDepthLumaMinus8 = view.getUint8(offset++) & 7;
			const bitDepthChromaMinus8 = view.getUint8(offset++) & 7;
			const numOfSequenceParameterSetExt = view.getUint8(offset++);
			record.chromaFormat = chromaFormat;
			record.bitDepthLumaMinus8 = bitDepthLumaMinus8;
			record.bitDepthChromaMinus8 = bitDepthChromaMinus8;
			const sequenceParameterSetExt = [];
			for (let i = 0; i < numOfSequenceParameterSetExt; i++) {
				const length = view.getUint16(offset, false);
				offset += 2;
				sequenceParameterSetExt.push(data.subarray(offset, offset + length));
				offset += length;
			}
			record.sequenceParameterSetExt = sequenceParameterSetExt;
		}
		return record;
	} catch (error) {
		Logging._error("Error deserializing AVC Decoder Configuration Record:", error);
		return null;
	}
};
var AVC_HEVC_ASPECT_RATIO_IDC_TABLE = {
	1: {
		num: 1,
		den: 1
	},
	2: {
		num: 12,
		den: 11
	},
	3: {
		num: 10,
		den: 11
	},
	4: {
		num: 16,
		den: 11
	},
	5: {
		num: 40,
		den: 33
	},
	6: {
		num: 24,
		den: 11
	},
	7: {
		num: 20,
		den: 11
	},
	8: {
		num: 32,
		den: 11
	},
	9: {
		num: 80,
		den: 33
	},
	10: {
		num: 18,
		den: 11
	},
	11: {
		num: 15,
		den: 11
	},
	12: {
		num: 64,
		den: 33
	},
	13: {
		num: 160,
		den: 99
	},
	14: {
		num: 4,
		den: 3
	},
	15: {
		num: 3,
		den: 2
	},
	16: {
		num: 2,
		den: 1
	}
};
/** Parses an AVC SPS (Sequence Parameter Set) to extract basic information. */
var parseAvcSps = (sps) => {
	try {
		const emulationUnpreventedBytes = removeEmulationPreventionBytes(sps);
		const bitstream = new Bitstream(emulationUnpreventedBytes);
		bitstream.skipBits(1);
		bitstream.skipBits(2);
		if (bitstream.readBits(5) !== 7) return null;
		const profileIdc = bitstream.readAlignedByte();
		const constraintFlags = bitstream.readAlignedByte();
		const levelIdc = bitstream.readAlignedByte();
		readExpGolomb(bitstream);
		let chromaFormatIdc = 1;
		let bitDepthLumaMinus8 = 0;
		let bitDepthChromaMinus8 = 0;
		let separateColourPlaneFlag = 0;
		if (profileIdc === 100 || profileIdc === 110 || profileIdc === 122 || profileIdc === 244 || profileIdc === 44 || profileIdc === 83 || profileIdc === 86 || profileIdc === 118 || profileIdc === 128) {
			chromaFormatIdc = readExpGolomb(bitstream);
			if (chromaFormatIdc === 3) separateColourPlaneFlag = bitstream.readBits(1);
			bitDepthLumaMinus8 = readExpGolomb(bitstream);
			bitDepthChromaMinus8 = readExpGolomb(bitstream);
			bitstream.skipBits(1);
			if (bitstream.readBits(1)) {
				for (let i = 0; i < (chromaFormatIdc !== 3 ? 8 : 12); i++) if (bitstream.readBits(1)) {
					const sizeOfScalingList = i < 6 ? 16 : 64;
					let lastScale = 8;
					let nextScale = 8;
					for (let j = 0; j < sizeOfScalingList; j++) {
						if (nextScale !== 0) {
							const deltaScale = readSignedExpGolomb(bitstream);
							nextScale = (lastScale + deltaScale + 256) % 256;
						}
						lastScale = nextScale === 0 ? lastScale : nextScale;
					}
				}
			}
		}
		readExpGolomb(bitstream);
		const picOrderCntType = readExpGolomb(bitstream);
		if (picOrderCntType === 0) readExpGolomb(bitstream);
		else if (picOrderCntType === 1) {
			bitstream.skipBits(1);
			readSignedExpGolomb(bitstream);
			readSignedExpGolomb(bitstream);
			const numRefFramesInPicOrderCntCycle = readExpGolomb(bitstream);
			for (let i = 0; i < numRefFramesInPicOrderCntCycle; i++) readSignedExpGolomb(bitstream);
		}
		readExpGolomb(bitstream);
		bitstream.skipBits(1);
		const picWidthInMbsMinus1 = readExpGolomb(bitstream);
		const picHeightInMapUnitsMinus1 = readExpGolomb(bitstream);
		const codedWidth = 16 * (picWidthInMbsMinus1 + 1);
		const codedHeight = 16 * (picHeightInMapUnitsMinus1 + 1);
		let displayWidth = codedWidth;
		let displayHeight = codedHeight;
		const frameMbsOnlyFlag = bitstream.readBits(1);
		if (!frameMbsOnlyFlag) bitstream.skipBits(1);
		bitstream.skipBits(1);
		if (bitstream.readBits(1)) {
			const frameCropLeftOffset = readExpGolomb(bitstream);
			const frameCropRightOffset = readExpGolomb(bitstream);
			const frameCropTopOffset = readExpGolomb(bitstream);
			const frameCropBottomOffset = readExpGolomb(bitstream);
			let cropUnitX;
			let cropUnitY;
			if ((separateColourPlaneFlag === 0 ? chromaFormatIdc : 0) === 0) {
				cropUnitX = 1;
				cropUnitY = 2 - frameMbsOnlyFlag;
			} else {
				const subWidthC = chromaFormatIdc === 3 ? 1 : 2;
				const subHeightC = chromaFormatIdc === 1 ? 2 : 1;
				cropUnitX = subWidthC;
				cropUnitY = subHeightC * (2 - frameMbsOnlyFlag);
			}
			displayWidth -= cropUnitX * (frameCropLeftOffset + frameCropRightOffset);
			displayHeight -= cropUnitY * (frameCropTopOffset + frameCropBottomOffset);
		}
		let colourPrimaries = 2;
		let transferCharacteristics = 2;
		let matrixCoefficients = 2;
		let fullRangeFlag = 0;
		let pixelAspectRatio = {
			num: 1,
			den: 1
		};
		let numReorderFrames = null;
		let maxDecFrameBuffering = null;
		let bitstreamRestrictionFlagBitOffset = null;
		let bitstreamRestrictionFlag = null;
		const vuiParametersFlagBitOffset = bitstream.pos;
		if (bitstream.readBits(1)) {
			if (bitstream.readBits(1)) {
				const aspectRatioIdc = bitstream.readBits(8);
				if (aspectRatioIdc === 255) pixelAspectRatio = {
					num: bitstream.readBits(16),
					den: bitstream.readBits(16)
				};
				else {
					const aspectRatio = AVC_HEVC_ASPECT_RATIO_IDC_TABLE[aspectRatioIdc];
					if (aspectRatio) pixelAspectRatio = aspectRatio;
				}
			}
			if (bitstream.readBits(1)) bitstream.skipBits(1);
			if (bitstream.readBits(1)) {
				bitstream.skipBits(3);
				fullRangeFlag = bitstream.readBits(1);
				if (bitstream.readBits(1)) {
					colourPrimaries = bitstream.readBits(8);
					transferCharacteristics = bitstream.readBits(8);
					matrixCoefficients = bitstream.readBits(8);
				}
			}
			if (bitstream.readBits(1)) {
				readExpGolomb(bitstream);
				readExpGolomb(bitstream);
			}
			if (bitstream.readBits(1)) {
				bitstream.skipBits(32);
				bitstream.skipBits(32);
				bitstream.skipBits(1);
			}
			const nalHrdParametersPresentFlag = bitstream.readBits(1);
			if (nalHrdParametersPresentFlag) skipAvcHrdParameters(bitstream);
			const vclHrdParametersPresentFlag = bitstream.readBits(1);
			if (vclHrdParametersPresentFlag) skipAvcHrdParameters(bitstream);
			if (nalHrdParametersPresentFlag || vclHrdParametersPresentFlag) bitstream.skipBits(1);
			bitstream.skipBits(1);
			bitstreamRestrictionFlagBitOffset = bitstream.pos;
			bitstreamRestrictionFlag = bitstream.readBits(1);
			if (bitstreamRestrictionFlag) {
				bitstream.skipBits(1);
				readExpGolomb(bitstream);
				readExpGolomb(bitstream);
				readExpGolomb(bitstream);
				readExpGolomb(bitstream);
				numReorderFrames = readExpGolomb(bitstream);
				maxDecFrameBuffering = readExpGolomb(bitstream);
			}
		}
		if (numReorderFrames === null) {
			assert(maxDecFrameBuffering === null);
			const constraintSet3Flag = constraintFlags & 16;
			if ((profileIdc === 44 || profileIdc === 86 || profileIdc === 100 || profileIdc === 110 || profileIdc === 122 || profileIdc === 244) && constraintSet3Flag) {
				numReorderFrames = 0;
				maxDecFrameBuffering = 0;
			} else {
				const picWidthInMbs = picWidthInMbsMinus1 + 1;
				const picHeightInMapUnits = picHeightInMapUnitsMinus1 + 1;
				const frameHeightInMbs = (2 - frameMbsOnlyFlag) * picHeightInMapUnits;
				const levelInfo = AVC_LEVEL_TABLE.find((x) => x.level >= levelIdc) ?? last(AVC_LEVEL_TABLE);
				const maxDpbFrames = Math.min(Math.floor(levelInfo.maxDpbMbs / (picWidthInMbs * frameHeightInMbs)), 16);
				numReorderFrames = maxDpbFrames;
				maxDecFrameBuffering = maxDpbFrames;
			}
		}
		assert(maxDecFrameBuffering !== null);
		return {
			emulationUnpreventedBytes,
			profileIdc,
			constraintFlags,
			levelIdc,
			frameMbsOnlyFlag,
			chromaFormatIdc,
			bitDepthLumaMinus8,
			bitDepthChromaMinus8,
			codedWidth,
			codedHeight,
			displayWidth,
			displayHeight,
			pixelAspectRatio,
			colourPrimaries,
			matrixCoefficients,
			transferCharacteristics,
			fullRangeFlag,
			numReorderFrames,
			maxDecFrameBuffering,
			vuiParametersFlagBitOffset,
			bitstreamRestrictionFlagBitOffset,
			bitstreamRestrictionFlag
		};
	} catch (error) {
		Logging._error("Error parsing AVC SPS:", error);
		return null;
	}
};
var skipAvcHrdParameters = (bitstream) => {
	const cpb_cnt_minus1 = readExpGolomb(bitstream);
	bitstream.skipBits(4);
	bitstream.skipBits(4);
	for (let i = 0; i <= cpb_cnt_minus1; i++) {
		readExpGolomb(bitstream);
		readExpGolomb(bitstream);
		bitstream.skipBits(1);
	}
	bitstream.skipBits(5);
	bitstream.skipBits(5);
	bitstream.skipBits(5);
	bitstream.skipBits(5);
};
/**
* Adds the missing "bitstream restriction" section within the VUI parameter section. This is done to communicate
* frame reorder buffer size to the decoder, which may otherwise, in its absence, assume no B-frames and drop or skip
* them.
* See https://github.com/Vanilagy/mediabunny/issues/488
*/
var addAvcBitstreamRestriction = (sps) => {
	assert(sps.bitstreamRestrictionFlag !== 1);
	const modifiedBytes = new Uint8Array(sps.emulationUnpreventedBytes.byteLength + 64);
	const oldBitstream = new Bitstream(sps.emulationUnpreventedBytes);
	const newBitstream = new Bitstream(modifiedBytes);
	if (sps.bitstreamRestrictionFlag === null) {
		newBitstream.copyBits(sps.vuiParametersFlagBitOffset, oldBitstream);
		newBitstream.writeBits(1, 1);
		newBitstream.writeBits(1, 0);
		newBitstream.writeBits(1, 0);
		newBitstream.writeBits(1, 0);
		newBitstream.writeBits(1, 0);
		newBitstream.writeBits(1, 0);
		newBitstream.writeBits(1, 0);
		newBitstream.writeBits(1, 0);
		newBitstream.writeBits(1, 0);
	} else {
		assert(sps.bitstreamRestrictionFlagBitOffset !== null);
		newBitstream.copyBits(sps.bitstreamRestrictionFlagBitOffset, oldBitstream);
	}
	newBitstream.writeBits(1, 1);
	newBitstream.writeBits(1, 1);
	writeExpGolomb(newBitstream, 2);
	writeExpGolomb(newBitstream, 1);
	writeExpGolomb(newBitstream, 16);
	writeExpGolomb(newBitstream, 16);
	writeExpGolomb(newBitstream, sps.numReorderFrames);
	writeExpGolomb(newBitstream, sps.maxDecFrameBuffering);
	newBitstream.writeBits(1, 1);
	newBitstream.writeBits((8 - newBitstream.pos % 8) % 8, 0);
	const byteLength = newBitstream.pos / 8;
	assert(Number.isInteger(byteLength));
	return addEmulationPreventionBytes(modifiedBytes.subarray(0, byteLength));
};
var concatHevcNalUnits = (nalUnits, decoderConfig) => {
	if (decoderConfig.description) return concatNalUnitsInLengthPrefixed(nalUnits, (toUint8Array(decoderConfig.description)[21] & 3) + 1);
	else return concatNalUnitsInAnnexB(nalUnits);
};
var iterateHevcNalUnits = (packetData, decoderConfig) => {
	if (decoderConfig.description) return iterateNalUnitsInLengthPrefixed(packetData, (toUint8Array(decoderConfig.description)[21] & 3) + 1);
	else return iterateNalUnitsInAnnexB(packetData);
};
var extractNalUnitTypeForHevc = (byte) => {
	return byte >> 1 & 63;
};
/** Parses an HEVC SPS (Sequence Parameter Set) to extract video information. */
var parseHevcSps = (sps) => {
	try {
		const bitstream = new Bitstream(removeEmulationPreventionBytes(sps));
		bitstream.skipBits(16);
		bitstream.readBits(4);
		const spsMaxSubLayersMinus1 = bitstream.readBits(3);
		const spsTemporalIdNestingFlag = bitstream.readBits(1);
		const { general_profile_space, general_tier_flag, general_profile_idc, general_profile_compatibility_flags, general_constraint_indicator_flags, general_level_idc } = parseProfileTierLevel(bitstream, spsMaxSubLayersMinus1);
		readExpGolomb(bitstream);
		const chromaFormatIdc = readExpGolomb(bitstream);
		let separateColourPlaneFlag = 0;
		if (chromaFormatIdc === 3) separateColourPlaneFlag = bitstream.readBits(1);
		const picWidthInLumaSamples = readExpGolomb(bitstream);
		const picHeightInLumaSamples = readExpGolomb(bitstream);
		let displayWidth = picWidthInLumaSamples;
		let displayHeight = picHeightInLumaSamples;
		if (bitstream.readBits(1)) {
			const confWinLeftOffset = readExpGolomb(bitstream);
			const confWinRightOffset = readExpGolomb(bitstream);
			const confWinTopOffset = readExpGolomb(bitstream);
			const confWinBottomOffset = readExpGolomb(bitstream);
			let subWidthC = 1;
			let subHeightC = 1;
			const chromaArrayType = separateColourPlaneFlag === 0 ? chromaFormatIdc : 0;
			if (chromaArrayType === 1) {
				subWidthC = 2;
				subHeightC = 2;
			} else if (chromaArrayType === 2) {
				subWidthC = 2;
				subHeightC = 1;
			}
			displayWidth -= (confWinLeftOffset + confWinRightOffset) * subWidthC;
			displayHeight -= (confWinTopOffset + confWinBottomOffset) * subHeightC;
		}
		const bitDepthLumaMinus8 = readExpGolomb(bitstream);
		const bitDepthChromaMinus8 = readExpGolomb(bitstream);
		readExpGolomb(bitstream);
		const startI = bitstream.readBits(1) ? 0 : spsMaxSubLayersMinus1;
		let spsMaxNumReorderPics = 0;
		for (let i = startI; i <= spsMaxSubLayersMinus1; i++) {
			readExpGolomb(bitstream);
			spsMaxNumReorderPics = readExpGolomb(bitstream);
			readExpGolomb(bitstream);
		}
		readExpGolomb(bitstream);
		readExpGolomb(bitstream);
		readExpGolomb(bitstream);
		readExpGolomb(bitstream);
		readExpGolomb(bitstream);
		readExpGolomb(bitstream);
		if (bitstream.readBits(1)) {
			if (bitstream.readBits(1)) skipScalingListData(bitstream);
		}
		bitstream.skipBits(1);
		bitstream.skipBits(1);
		if (bitstream.readBits(1)) {
			bitstream.skipBits(4);
			bitstream.skipBits(4);
			readExpGolomb(bitstream);
			readExpGolomb(bitstream);
			bitstream.skipBits(1);
		}
		skipAllStRefPicSets(bitstream, readExpGolomb(bitstream));
		if (bitstream.readBits(1)) {
			const numLongTermRefPicsSps = readExpGolomb(bitstream);
			for (let i = 0; i < numLongTermRefPicsSps; i++) {
				readExpGolomb(bitstream);
				bitstream.skipBits(1);
			}
		}
		bitstream.skipBits(1);
		bitstream.skipBits(1);
		let colourPrimaries = 2;
		let transferCharacteristics = 2;
		let matrixCoefficients = 2;
		let fullRangeFlag = 0;
		let minSpatialSegmentationIdc = 0;
		let pixelAspectRatio = {
			num: 1,
			den: 1
		};
		if (bitstream.readBits(1)) {
			const vui = parseHevcVui(bitstream, spsMaxSubLayersMinus1);
			pixelAspectRatio = vui.pixelAspectRatio;
			colourPrimaries = vui.colourPrimaries;
			transferCharacteristics = vui.transferCharacteristics;
			matrixCoefficients = vui.matrixCoefficients;
			fullRangeFlag = vui.fullRangeFlag;
			minSpatialSegmentationIdc = vui.minSpatialSegmentationIdc;
		}
		return {
			displayWidth,
			displayHeight,
			pixelAspectRatio,
			colourPrimaries,
			transferCharacteristics,
			matrixCoefficients,
			fullRangeFlag,
			maxDecFrameBuffering: spsMaxNumReorderPics + 1,
			spsMaxSubLayersMinus1,
			spsTemporalIdNestingFlag,
			generalProfileSpace: general_profile_space,
			generalTierFlag: general_tier_flag,
			generalProfileIdc: general_profile_idc,
			generalProfileCompatibilityFlags: general_profile_compatibility_flags,
			generalConstraintIndicatorFlags: general_constraint_indicator_flags,
			generalLevelIdc: general_level_idc,
			chromaFormatIdc,
			bitDepthLumaMinus8,
			bitDepthChromaMinus8,
			minSpatialSegmentationIdc
		};
	} catch (error) {
		Logging._error("Error parsing HEVC SPS:", error);
		return null;
	}
};
/** Builds a HevcDecoderConfigurationRecord from an HEVC packet in Annex B format. */
var extractHevcDecoderConfigurationRecord = (packetData) => {
	try {
		const vpsUnits = [];
		const spsUnits = [];
		const ppsUnits = [];
		const seiUnits = [];
		for (const loc of iterateNalUnitsInAnnexB(packetData)) {
			const nalUnit = packetData.subarray(loc.offset, loc.offset + loc.length);
			const type = extractNalUnitTypeForHevc(nalUnit[0]);
			if (type === HevcNalUnitType.VPS_NUT) vpsUnits.push(nalUnit);
			else if (type === HevcNalUnitType.SPS_NUT) spsUnits.push(nalUnit);
			else if (type === HevcNalUnitType.PPS_NUT) ppsUnits.push(nalUnit);
			else if (type === HevcNalUnitType.PREFIX_SEI_NUT || type === HevcNalUnitType.SUFFIX_SEI_NUT) seiUnits.push(nalUnit);
		}
		if (spsUnits.length === 0 || ppsUnits.length === 0) return null;
		const spsInfo = parseHevcSps(spsUnits[0]);
		if (!spsInfo) return null;
		let parallelismType = 0;
		if (ppsUnits.length > 0) {
			const pps = ppsUnits[0];
			const ppsBitstream = new Bitstream(removeEmulationPreventionBytes(pps));
			ppsBitstream.skipBits(16);
			readExpGolomb(ppsBitstream);
			readExpGolomb(ppsBitstream);
			ppsBitstream.skipBits(1);
			ppsBitstream.skipBits(1);
			ppsBitstream.skipBits(3);
			ppsBitstream.skipBits(1);
			ppsBitstream.skipBits(1);
			readExpGolomb(ppsBitstream);
			readExpGolomb(ppsBitstream);
			readSignedExpGolomb(ppsBitstream);
			ppsBitstream.skipBits(1);
			ppsBitstream.skipBits(1);
			if (ppsBitstream.readBits(1)) readExpGolomb(ppsBitstream);
			readSignedExpGolomb(ppsBitstream);
			readSignedExpGolomb(ppsBitstream);
			ppsBitstream.skipBits(1);
			ppsBitstream.skipBits(1);
			ppsBitstream.skipBits(1);
			ppsBitstream.skipBits(1);
			const tiles_enabled_flag = ppsBitstream.readBits(1);
			const entropy_coding_sync_enabled_flag = ppsBitstream.readBits(1);
			if (!tiles_enabled_flag && !entropy_coding_sync_enabled_flag) parallelismType = 0;
			else if (tiles_enabled_flag && !entropy_coding_sync_enabled_flag) parallelismType = 2;
			else if (!tiles_enabled_flag && entropy_coding_sync_enabled_flag) parallelismType = 3;
			else parallelismType = 0;
		}
		const arrays = [
			...vpsUnits.length ? [{
				arrayCompleteness: 1,
				nalUnitType: HevcNalUnitType.VPS_NUT,
				nalUnits: vpsUnits
			}] : [],
			...spsUnits.length ? [{
				arrayCompleteness: 1,
				nalUnitType: HevcNalUnitType.SPS_NUT,
				nalUnits: spsUnits
			}] : [],
			...ppsUnits.length ? [{
				arrayCompleteness: 1,
				nalUnitType: HevcNalUnitType.PPS_NUT,
				nalUnits: ppsUnits
			}] : [],
			...seiUnits.length ? [{
				arrayCompleteness: 1,
				nalUnitType: extractNalUnitTypeForHevc(seiUnits[0][0]),
				nalUnits: seiUnits
			}] : []
		];
		return {
			configurationVersion: 1,
			generalProfileSpace: spsInfo.generalProfileSpace,
			generalTierFlag: spsInfo.generalTierFlag,
			generalProfileIdc: spsInfo.generalProfileIdc,
			generalProfileCompatibilityFlags: spsInfo.generalProfileCompatibilityFlags,
			generalConstraintIndicatorFlags: spsInfo.generalConstraintIndicatorFlags,
			generalLevelIdc: spsInfo.generalLevelIdc,
			minSpatialSegmentationIdc: spsInfo.minSpatialSegmentationIdc,
			parallelismType,
			chromaFormatIdc: spsInfo.chromaFormatIdc,
			bitDepthLumaMinus8: spsInfo.bitDepthLumaMinus8,
			bitDepthChromaMinus8: spsInfo.bitDepthChromaMinus8,
			avgFrameRate: 0,
			constantFrameRate: 0,
			numTemporalLayers: spsInfo.spsMaxSubLayersMinus1 + 1,
			temporalIdNested: spsInfo.spsTemporalIdNestingFlag,
			lengthSizeMinusOne: 3,
			arrays
		};
	} catch (error) {
		Logging._error("Error building HEVC Decoder Configuration Record:", error);
		return null;
	}
};
var parseProfileTierLevel = (bitstream, maxNumSubLayersMinus1) => {
	const general_profile_space = bitstream.readBits(2);
	const general_tier_flag = bitstream.readBits(1);
	const general_profile_idc = bitstream.readBits(5);
	let general_profile_compatibility_flags = 0;
	for (let i = 0; i < 32; i++) general_profile_compatibility_flags = general_profile_compatibility_flags << 1 | bitstream.readBits(1);
	const general_constraint_indicator_flags = /* @__PURE__ */ new Uint8Array(6);
	for (let i = 0; i < 6; i++) general_constraint_indicator_flags[i] = bitstream.readBits(8);
	const general_level_idc = bitstream.readBits(8);
	const sub_layer_profile_present_flag = [];
	const sub_layer_level_present_flag = [];
	for (let i = 0; i < maxNumSubLayersMinus1; i++) {
		sub_layer_profile_present_flag.push(bitstream.readBits(1));
		sub_layer_level_present_flag.push(bitstream.readBits(1));
	}
	if (maxNumSubLayersMinus1 > 0) for (let i = maxNumSubLayersMinus1; i < 8; i++) bitstream.skipBits(2);
	for (let i = 0; i < maxNumSubLayersMinus1; i++) {
		if (sub_layer_profile_present_flag[i]) bitstream.skipBits(88);
		if (sub_layer_level_present_flag[i]) bitstream.skipBits(8);
	}
	return {
		general_profile_space,
		general_tier_flag,
		general_profile_idc,
		general_profile_compatibility_flags,
		general_constraint_indicator_flags,
		general_level_idc
	};
};
var skipScalingListData = (bitstream) => {
	for (let sizeId = 0; sizeId < 4; sizeId++) for (let matrixId = 0; matrixId < (sizeId === 3 ? 2 : 6); matrixId++) if (!bitstream.readBits(1)) readExpGolomb(bitstream);
	else {
		const coefNum = Math.min(64, 1 << 4 + (sizeId << 1));
		if (sizeId > 1) readSignedExpGolomb(bitstream);
		for (let i = 0; i < coefNum; i++) readSignedExpGolomb(bitstream);
	}
};
var skipAllStRefPicSets = (bitstream, num_short_term_ref_pic_sets) => {
	const NumDeltaPocs = [];
	for (let stRpsIdx = 0; stRpsIdx < num_short_term_ref_pic_sets; stRpsIdx++) NumDeltaPocs[stRpsIdx] = skipStRefPicSet(bitstream, stRpsIdx, num_short_term_ref_pic_sets, NumDeltaPocs);
};
var skipStRefPicSet = (bitstream, stRpsIdx, num_short_term_ref_pic_sets, NumDeltaPocs) => {
	let NumDeltaPocsThis = 0;
	let inter_ref_pic_set_prediction_flag = 0;
	let RefRpsIdx = 0;
	if (stRpsIdx !== 0) inter_ref_pic_set_prediction_flag = bitstream.readBits(1);
	if (inter_ref_pic_set_prediction_flag) {
		if (stRpsIdx === num_short_term_ref_pic_sets) RefRpsIdx = stRpsIdx - (readExpGolomb(bitstream) + 1);
		else RefRpsIdx = stRpsIdx - 1;
		bitstream.readBits(1);
		readExpGolomb(bitstream);
		const numDelta = NumDeltaPocs[RefRpsIdx] ?? 0;
		for (let j = 0; j <= numDelta; j++) if (!bitstream.readBits(1)) bitstream.readBits(1);
		NumDeltaPocsThis = NumDeltaPocs[RefRpsIdx];
	} else {
		const num_negative_pics = readExpGolomb(bitstream);
		const num_positive_pics = readExpGolomb(bitstream);
		for (let i = 0; i < num_negative_pics; i++) {
			readExpGolomb(bitstream);
			bitstream.readBits(1);
		}
		for (let i = 0; i < num_positive_pics; i++) {
			readExpGolomb(bitstream);
			bitstream.readBits(1);
		}
		NumDeltaPocsThis = num_negative_pics + num_positive_pics;
	}
	return NumDeltaPocsThis;
};
var parseHevcVui = (bitstream, sps_max_sub_layers_minus1) => {
	let colourPrimaries = 2;
	let transferCharacteristics = 2;
	let matrixCoefficients = 2;
	let fullRangeFlag = 0;
	let minSpatialSegmentationIdc = 0;
	let pixelAspectRatio = {
		num: 1,
		den: 1
	};
	if (bitstream.readBits(1)) {
		const aspect_ratio_idc = bitstream.readBits(8);
		if (aspect_ratio_idc === 255) pixelAspectRatio = {
			num: bitstream.readBits(16),
			den: bitstream.readBits(16)
		};
		else {
			const aspectRatio = AVC_HEVC_ASPECT_RATIO_IDC_TABLE[aspect_ratio_idc];
			if (aspectRatio) pixelAspectRatio = aspectRatio;
		}
	}
	if (bitstream.readBits(1)) bitstream.readBits(1);
	if (bitstream.readBits(1)) {
		bitstream.readBits(3);
		fullRangeFlag = bitstream.readBits(1);
		if (bitstream.readBits(1)) {
			colourPrimaries = bitstream.readBits(8);
			transferCharacteristics = bitstream.readBits(8);
			matrixCoefficients = bitstream.readBits(8);
		}
	}
	if (bitstream.readBits(1)) {
		readExpGolomb(bitstream);
		readExpGolomb(bitstream);
	}
	bitstream.readBits(1);
	bitstream.readBits(1);
	bitstream.readBits(1);
	if (bitstream.readBits(1)) {
		readExpGolomb(bitstream);
		readExpGolomb(bitstream);
		readExpGolomb(bitstream);
		readExpGolomb(bitstream);
	}
	if (bitstream.readBits(1)) {
		bitstream.readBits(32);
		bitstream.readBits(32);
		if (bitstream.readBits(1)) readExpGolomb(bitstream);
		if (bitstream.readBits(1)) skipHevcHrdParameters(bitstream, true, sps_max_sub_layers_minus1);
	}
	if (bitstream.readBits(1)) {
		bitstream.readBits(1);
		bitstream.readBits(1);
		bitstream.readBits(1);
		minSpatialSegmentationIdc = readExpGolomb(bitstream);
		readExpGolomb(bitstream);
		readExpGolomb(bitstream);
		readExpGolomb(bitstream);
		readExpGolomb(bitstream);
	}
	return {
		pixelAspectRatio,
		colourPrimaries,
		transferCharacteristics,
		matrixCoefficients,
		fullRangeFlag,
		minSpatialSegmentationIdc
	};
};
var skipHevcHrdParameters = (bitstream, commonInfPresentFlag, maxNumSubLayersMinus1) => {
	let nal_hrd_parameters_present_flag = false;
	let vcl_hrd_parameters_present_flag = false;
	let sub_pic_hrd_params_present_flag = false;
	if (commonInfPresentFlag) {
		nal_hrd_parameters_present_flag = bitstream.readBits(1) === 1;
		vcl_hrd_parameters_present_flag = bitstream.readBits(1) === 1;
		if (nal_hrd_parameters_present_flag || vcl_hrd_parameters_present_flag) {
			sub_pic_hrd_params_present_flag = bitstream.readBits(1) === 1;
			if (sub_pic_hrd_params_present_flag) {
				bitstream.readBits(8);
				bitstream.readBits(5);
				bitstream.readBits(1);
				bitstream.readBits(5);
			}
			bitstream.readBits(4);
			bitstream.readBits(4);
			if (sub_pic_hrd_params_present_flag) bitstream.readBits(4);
			bitstream.readBits(5);
			bitstream.readBits(5);
			bitstream.readBits(5);
		}
	}
	for (let i = 0; i <= maxNumSubLayersMinus1; i++) {
		const fixed_pic_rate_general_flag = bitstream.readBits(1) === 1;
		let fixed_pic_rate_within_cvs_flag = true;
		if (!fixed_pic_rate_general_flag) fixed_pic_rate_within_cvs_flag = bitstream.readBits(1) === 1;
		let low_delay_hrd_flag = false;
		if (fixed_pic_rate_within_cvs_flag) readExpGolomb(bitstream);
		else low_delay_hrd_flag = bitstream.readBits(1) === 1;
		let CpbCnt = 1;
		if (!low_delay_hrd_flag) CpbCnt = readExpGolomb(bitstream) + 1;
		if (nal_hrd_parameters_present_flag) skipSubLayerHrdParameters(bitstream, CpbCnt, sub_pic_hrd_params_present_flag);
		if (vcl_hrd_parameters_present_flag) skipSubLayerHrdParameters(bitstream, CpbCnt, sub_pic_hrd_params_present_flag);
	}
};
var skipSubLayerHrdParameters = (bitstream, CpbCnt, sub_pic_hrd_params_present_flag) => {
	for (let i = 0; i < CpbCnt; i++) {
		readExpGolomb(bitstream);
		readExpGolomb(bitstream);
		if (sub_pic_hrd_params_present_flag) {
			readExpGolomb(bitstream);
			readExpGolomb(bitstream);
		}
		bitstream.readBits(1);
	}
};
/** Serializes an HevcDecoderConfigurationRecord into the format specified in Section 8.3.3.1 of ISO 14496-15. */
var serializeHevcDecoderConfigurationRecord = (record) => {
	const bytes = [];
	bytes.push(record.configurationVersion);
	bytes.push((record.generalProfileSpace & 3) << 6 | (record.generalTierFlag & 1) << 5 | record.generalProfileIdc & 31);
	bytes.push(record.generalProfileCompatibilityFlags >>> 24 & 255);
	bytes.push(record.generalProfileCompatibilityFlags >>> 16 & 255);
	bytes.push(record.generalProfileCompatibilityFlags >>> 8 & 255);
	bytes.push(record.generalProfileCompatibilityFlags & 255);
	bytes.push(...record.generalConstraintIndicatorFlags);
	bytes.push(record.generalLevelIdc & 255);
	bytes.push(240 | record.minSpatialSegmentationIdc >> 8 & 15);
	bytes.push(record.minSpatialSegmentationIdc & 255);
	bytes.push(252 | record.parallelismType & 3);
	bytes.push(252 | record.chromaFormatIdc & 3);
	bytes.push(248 | record.bitDepthLumaMinus8 & 7);
	bytes.push(248 | record.bitDepthChromaMinus8 & 7);
	bytes.push(record.avgFrameRate >> 8 & 255);
	bytes.push(record.avgFrameRate & 255);
	bytes.push((record.constantFrameRate & 3) << 6 | (record.numTemporalLayers & 7) << 3 | (record.temporalIdNested & 1) << 2 | record.lengthSizeMinusOne & 3);
	bytes.push(record.arrays.length & 255);
	for (const arr of record.arrays) {
		bytes.push((arr.arrayCompleteness & 1) << 7 | 0 | arr.nalUnitType & 63);
		bytes.push(arr.nalUnits.length >> 8 & 255);
		bytes.push(arr.nalUnits.length & 255);
		for (const nal of arr.nalUnits) {
			bytes.push(nal.length >> 8 & 255);
			bytes.push(nal.length & 255);
			for (let i = 0; i < nal.length; i++) bytes.push(nal[i]);
		}
	}
	return new Uint8Array(bytes);
};
/** Deserializes an HevcDecoderConfigurationRecord from the format specified in Section 8.3.3.1 of ISO 14496-15. */
var deserializeHevcDecoderConfigurationRecord = (data) => {
	try {
		const view = toDataView(data);
		let offset = 0;
		const configurationVersion = view.getUint8(offset++);
		const byte1 = view.getUint8(offset++);
		const generalProfileSpace = byte1 >> 6 & 3;
		const generalTierFlag = byte1 >> 5 & 1;
		const generalProfileIdc = byte1 & 31;
		const generalProfileCompatibilityFlags = view.getUint32(offset, false);
		offset += 4;
		const generalConstraintIndicatorFlags = data.subarray(offset, offset + 6);
		offset += 6;
		const generalLevelIdc = view.getUint8(offset++);
		const minSpatialSegmentationIdc = (view.getUint8(offset++) & 15) << 8 | view.getUint8(offset++);
		const parallelismType = view.getUint8(offset++) & 3;
		const chromaFormatIdc = view.getUint8(offset++) & 3;
		const bitDepthLumaMinus8 = view.getUint8(offset++) & 7;
		const bitDepthChromaMinus8 = view.getUint8(offset++) & 7;
		const avgFrameRate = view.getUint16(offset, false);
		offset += 2;
		const byte21 = view.getUint8(offset++);
		const constantFrameRate = byte21 >> 6 & 3;
		const numTemporalLayers = byte21 >> 3 & 7;
		const temporalIdNested = byte21 >> 2 & 1;
		const lengthSizeMinusOne = byte21 & 3;
		const numOfArrays = view.getUint8(offset++);
		const arrays = [];
		for (let i = 0; i < numOfArrays; i++) {
			const arrByte = view.getUint8(offset++);
			const arrayCompleteness = arrByte >> 7 & 1;
			const nalUnitType = arrByte & 63;
			const numNalus = view.getUint16(offset, false);
			offset += 2;
			const nalUnits = [];
			for (let j = 0; j < numNalus; j++) {
				const nalUnitLength = view.getUint16(offset, false);
				offset += 2;
				nalUnits.push(data.subarray(offset, offset + nalUnitLength));
				offset += nalUnitLength;
			}
			arrays.push({
				arrayCompleteness,
				nalUnitType,
				nalUnits
			});
		}
		return {
			configurationVersion,
			generalProfileSpace,
			generalTierFlag,
			generalProfileIdc,
			generalProfileCompatibilityFlags,
			generalConstraintIndicatorFlags,
			generalLevelIdc,
			minSpatialSegmentationIdc,
			parallelismType,
			chromaFormatIdc,
			bitDepthLumaMinus8,
			bitDepthChromaMinus8,
			avgFrameRate,
			constantFrameRate,
			numTemporalLayers,
			temporalIdNested,
			lengthSizeMinusOne,
			arrays
		};
	} catch (error) {
		Logging._error("Error deserializing HEVC Decoder Configuration Record:", error);
		return null;
	}
};
var HevcNaluOrderState;
(function(HevcNaluOrderState) {
	HevcNaluOrderState[HevcNaluOrderState["audAllowed"] = 0] = "audAllowed";
	HevcNaluOrderState[HevcNaluOrderState["beforeFirstVcl"] = 1] = "beforeFirstVcl";
	HevcNaluOrderState[HevcNaluOrderState["afterFirstVcl"] = 2] = "afterFirstVcl";
	HevcNaluOrderState[HevcNaluOrderState["eoBitstreamAllowed"] = 3] = "eoBitstreamAllowed";
	HevcNaluOrderState[HevcNaluOrderState["noMoreDataAllowed"] = 4] = "noMoreDataAllowed";
})(HevcNaluOrderState || (HevcNaluOrderState = {}));
var sanitizeHevcPacketForChromium = (packetData, decoderConfig) => {
	const removedNalUnits = /* @__PURE__ */ new Set();
	let orderState = HevcNaluOrderState.audAllowed;
	for (const loc of iterateHevcNalUnits(packetData, decoderConfig)) {
		if (orderState === HevcNaluOrderState.noMoreDataAllowed) {
			removedNalUnits.add(loc.offset);
			continue;
		}
		const type = extractNalUnitTypeForHevc(packetData[loc.offset]);
		if (orderState === HevcNaluOrderState.eoBitstreamAllowed && type !== 37) {
			removedNalUnits.add(loc.offset);
			continue;
		}
		let remove = false;
		if (type === 35) {
			if (orderState > HevcNaluOrderState.audAllowed) remove = true;
			else orderState = HevcNaluOrderState.beforeFirstVcl;
		} else if (type <= 31) {
			if (orderState > HevcNaluOrderState.afterFirstVcl) remove = true;
			else orderState = HevcNaluOrderState.afterFirstVcl;
		} else if (type === 36) {
			if (orderState !== HevcNaluOrderState.afterFirstVcl) remove = true;
			else orderState = HevcNaluOrderState.eoBitstreamAllowed;
		} else if (type === 37) {
			if (orderState < HevcNaluOrderState.afterFirstVcl) remove = true;
			else orderState = HevcNaluOrderState.noMoreDataAllowed;
		} else if (type === 32 || type === 33 || type === 34 || type === 39 || type >= 41 && type <= 44 || type >= 48 && type <= 55) {
			if (orderState > HevcNaluOrderState.beforeFirstVcl) remove = true;
			else orderState = HevcNaluOrderState.beforeFirstVcl;
		} else if (type === 38 || type === 40 || type >= 45 && type <= 47 || type >= 56 && type <= 63) {
			if (orderState < HevcNaluOrderState.afterFirstVcl) remove = true;
		}
		if (remove) removedNalUnits.add(loc.offset);
	}
	if (removedNalUnits.size === 0) return null;
	const filteredNalUnits = [];
	for (const loc of iterateHevcNalUnits(packetData, decoderConfig)) if (!removedNalUnits.has(loc.offset)) filteredNalUnits.push(packetData.subarray(loc.offset, loc.offset + loc.length));
	return concatHevcNalUnits(filteredNalUnits, decoderConfig);
};
var VP9_COLOR_SPACE_TABLE = {
	1: {
		colourPrimaries: 5,
		transferCharacteristics: 6,
		matrixCoefficients: 5
	},
	2: {
		colourPrimaries: 1,
		transferCharacteristics: 1,
		matrixCoefficients: 1
	},
	3: {
		colourPrimaries: 6,
		transferCharacteristics: 6,
		matrixCoefficients: 6
	},
	4: {
		colourPrimaries: 7,
		transferCharacteristics: 7,
		matrixCoefficients: 7
	},
	5: {
		colourPrimaries: 9,
		transferCharacteristics: 14,
		matrixCoefficients: 9
	},
	7: {
		colourPrimaries: 1,
		transferCharacteristics: 13,
		matrixCoefficients: 0
	}
};
var extractVp9CodecInfoFromPacket = (packet) => {
	const bitstream = new Bitstream(packet);
	if (bitstream.readBits(2) !== 2) return null;
	const profileLowBit = bitstream.readBits(1);
	const profile = (bitstream.readBits(1) << 1) + profileLowBit;
	if (profile === 3) bitstream.skipBits(1);
	if (bitstream.readBits(1) === 1) return null;
	if (bitstream.readBits(1) !== 0) return null;
	bitstream.skipBits(2);
	if (bitstream.readBits(24) !== 4817730) return null;
	let bitDepth = 8;
	if (profile >= 2) bitDepth = bitstream.readBits(1) ? 12 : 10;
	const colorSpace = bitstream.readBits(3);
	let chromaSubsampling = 0;
	let videoFullRangeFlag = 0;
	if (colorSpace !== 7) {
		videoFullRangeFlag = bitstream.readBits(1);
		if (profile === 1 || profile === 3) {
			const subsamplingX = bitstream.readBits(1);
			const subsamplingY = bitstream.readBits(1);
			chromaSubsampling = !subsamplingX && !subsamplingY ? 3 : subsamplingX && !subsamplingY ? 2 : 1;
			bitstream.skipBits(1);
		} else chromaSubsampling = 1;
	} else {
		chromaSubsampling = 3;
		videoFullRangeFlag = 1;
	}
	const widthMinusOne = bitstream.readBits(16);
	const heightMinusOne = bitstream.readBits(16);
	const pictureSize = (widthMinusOne + 1) * (heightMinusOne + 1);
	let level = last(VP9_LEVEL_TABLE).level;
	for (const entry of VP9_LEVEL_TABLE) if (pictureSize <= entry.maxPictureSize) {
		level = entry.level;
		break;
	}
	const colorSpaceValues = VP9_COLOR_SPACE_TABLE[colorSpace];
	const colourPrimaries = colorSpaceValues?.colourPrimaries ?? 2;
	const transferCharacteristics = colorSpaceValues?.transferCharacteristics ?? 2;
	const matrixCoefficients = colorSpaceValues?.matrixCoefficients ?? 2;
	return {
		profile,
		level,
		bitDepth,
		chromaSubsampling,
		videoFullRangeFlag,
		colourPrimaries,
		transferCharacteristics,
		matrixCoefficients
	};
};
var vp9CodecInfoHasColorInfo = (info) => {
	return info.colourPrimaries !== 2 || info.transferCharacteristics !== 2 || info.matrixCoefficients !== 2;
};
/** Iterates over all OBUs in an AV1 packet bitstream. */
var iterateAv1PacketObus = function* (packet) {
	const bitstream = new Bitstream(packet);
	const readLeb128 = () => {
		let value = 0;
		for (let i = 0; i < 8; i++) {
			const byte = bitstream.readAlignedByte();
			value += (byte & 127) * 2 ** (i * 7);
			if (!(byte & 128)) break;
			if (i === 7 && byte & 128) return null;
		}
		if (value > 2 ** 32 - 1) return null;
		return value;
	};
	while (bitstream.getBitsLeft() >= 8) {
		bitstream.skipBits(1);
		const obuType = bitstream.readBits(4);
		const obuExtension = bitstream.readBits(1);
		const obuHasSizeField = bitstream.readBits(1);
		bitstream.skipBits(1);
		if (obuExtension) bitstream.skipBits(8);
		let obuSize;
		if (obuHasSizeField) {
			const obuSizeValue = readLeb128();
			if (obuSizeValue === null) return;
			obuSize = obuSizeValue;
		} else obuSize = Math.floor(bitstream.getBitsLeft() / 8);
		assert(bitstream.pos % 8 === 0);
		yield {
			type: obuType,
			data: packet.subarray(bitstream.pos / 8, bitstream.pos / 8 + obuSize)
		};
		bitstream.skipBits(obuSize * 8);
	}
};
/**
* When AV1 codec information is not provided by the container, we can still try to extract the information by digging
* into the AV1 bitstream.
*/
var extractAv1CodecInfoFromPacket = (packet) => {
	for (const { type, data } of iterateAv1PacketObus(packet)) {
		if (type !== 1) continue;
		const bitstream = new Bitstream(data);
		const seqProfile = bitstream.readBits(3);
		bitstream.readBits(1);
		const reducedStillPictureHeader = bitstream.readBits(1);
		let seqLevel = 0;
		let seqTier = 0;
		let bufferDelayLengthMinus1 = 0;
		if (reducedStillPictureHeader) seqLevel = bitstream.readBits(5);
		else {
			const timingInfoPresentFlag = bitstream.readBits(1);
			let decoderModelInfoPresentFlag = 0;
			if (timingInfoPresentFlag) {
				bitstream.skipBits(32);
				bitstream.skipBits(32);
				if (bitstream.readBits(1)) {
					let leadingZeros = 0;
					while (leadingZeros < 32 && !bitstream.readBits(1)) leadingZeros++;
					if (leadingZeros < 32) bitstream.skipBits(leadingZeros);
				}
				decoderModelInfoPresentFlag = bitstream.readBits(1);
				if (decoderModelInfoPresentFlag) {
					bufferDelayLengthMinus1 = bitstream.readBits(5);
					bitstream.skipBits(32);
					bitstream.skipBits(5);
					bitstream.skipBits(5);
				}
			}
			const initialDisplayDelayPresentFlag = bitstream.readBits(1);
			const operatingPointsCntMinus1 = bitstream.readBits(5);
			for (let i = 0; i <= operatingPointsCntMinus1; i++) {
				bitstream.skipBits(12);
				const seqLevelIdx = bitstream.readBits(5);
				if (i === 0) seqLevel = seqLevelIdx;
				if (seqLevelIdx > 7) {
					const seqTierTemp = bitstream.readBits(1);
					if (i === 0) seqTier = seqTierTemp;
				}
				if (decoderModelInfoPresentFlag) {
					if (bitstream.readBits(1)) {
						const n = bufferDelayLengthMinus1 + 1;
						bitstream.skipBits(n);
						bitstream.skipBits(n);
						bitstream.skipBits(1);
					}
				}
				if (initialDisplayDelayPresentFlag) {
					if (bitstream.readBits(1)) bitstream.skipBits(4);
				}
			}
		}
		const frameWidthBitsMinus1 = bitstream.readBits(4);
		const frameHeightBitsMinus1 = bitstream.readBits(4);
		const n1 = frameWidthBitsMinus1 + 1;
		bitstream.skipBits(n1);
		const n2 = frameHeightBitsMinus1 + 1;
		bitstream.skipBits(n2);
		let frameIdNumbersPresentFlag = 0;
		if (reducedStillPictureHeader) frameIdNumbersPresentFlag = 0;
		else frameIdNumbersPresentFlag = bitstream.readBits(1);
		if (frameIdNumbersPresentFlag) {
			bitstream.skipBits(4);
			bitstream.skipBits(3);
		}
		bitstream.skipBits(1);
		bitstream.skipBits(1);
		bitstream.skipBits(1);
		if (!reducedStillPictureHeader) {
			bitstream.skipBits(1);
			bitstream.skipBits(1);
			bitstream.skipBits(1);
			bitstream.skipBits(1);
			const enableOrderHint = bitstream.readBits(1);
			if (enableOrderHint) {
				bitstream.skipBits(1);
				bitstream.skipBits(1);
			}
			const seqChooseScreenContentTools = bitstream.readBits(1);
			let seqForceScreenContentTools = 0;
			if (seqChooseScreenContentTools) seqForceScreenContentTools = 2;
			else seqForceScreenContentTools = bitstream.readBits(1);
			if (seqForceScreenContentTools > 0) {
				if (!bitstream.readBits(1)) bitstream.skipBits(1);
			}
			if (enableOrderHint) bitstream.skipBits(3);
		}
		bitstream.skipBits(1);
		bitstream.skipBits(1);
		bitstream.skipBits(1);
		const highBitdepth = bitstream.readBits(1);
		let bitDepth = 8;
		if (seqProfile === 2 && highBitdepth) bitDepth = bitstream.readBits(1) ? 12 : 10;
		else if (seqProfile <= 2) bitDepth = highBitdepth ? 10 : 8;
		let monochrome = 0;
		if (seqProfile !== 1) monochrome = bitstream.readBits(1);
		let colourPrimaries = 2;
		let transferCharacteristics = 2;
		let matrixCoefficients = 2;
		if (bitstream.readBits(1)) {
			colourPrimaries = bitstream.readBits(8);
			transferCharacteristics = bitstream.readBits(8);
			matrixCoefficients = bitstream.readBits(8);
		}
		let videoFullRangeFlag = 0;
		let chromaSubsamplingX = 1;
		let chromaSubsamplingY = 1;
		let chromaSamplePosition = 0;
		if (monochrome) videoFullRangeFlag = bitstream.readBits(1);
		else if (colourPrimaries === 1 && transferCharacteristics === 13 && matrixCoefficients === 0) {
			videoFullRangeFlag = 1;
			chromaSubsamplingX = 0;
			chromaSubsamplingY = 0;
		} else {
			videoFullRangeFlag = bitstream.readBits(1);
			if (seqProfile === 0) {
				chromaSubsamplingX = 1;
				chromaSubsamplingY = 1;
			} else if (seqProfile === 1) {
				chromaSubsamplingX = 0;
				chromaSubsamplingY = 0;
			} else if (bitDepth === 12) {
				chromaSubsamplingX = bitstream.readBits(1);
				chromaSubsamplingY = chromaSubsamplingX ? bitstream.readBits(1) : 0;
			} else {
				chromaSubsamplingX = 1;
				chromaSubsamplingY = 0;
			}
			if (chromaSubsamplingX && chromaSubsamplingY) chromaSamplePosition = bitstream.readBits(2);
		}
		return {
			profile: seqProfile,
			level: seqLevel,
			tier: seqTier,
			bitDepth,
			monochrome,
			chromaSubsamplingX,
			chromaSubsamplingY,
			chromaSamplePosition,
			videoFullRangeFlag,
			colourPrimaries,
			transferCharacteristics,
			matrixCoefficients
		};
	}
	return null;
};
var av1CodecInfoHasColorInfo = (info) => {
	return info.colourPrimaries !== 2 || info.transferCharacteristics !== 2 || info.matrixCoefficients !== 2;
};
var extractProresCodecInfoFromPacket = (packet) => {
	const frameHeaderStart = 8;
	if (packet.length < 36) return null;
	const view = toDataView(packet);
	if (view.getUint32(4) !== 1768124518) return null;
	if (view.getUint16(frameHeaderStart) < 28) return null;
	return {
		fullRange: false,
		colourPrimaries: view.getUint8(22),
		transferCharacteristics: view.getUint8(23),
		matrixCoefficients: view.getUint8(24)
	};
};
var parseOpusIdentificationHeader = (bytes) => {
	const view = toDataView(bytes);
	const outputChannelCount = view.getUint8(9);
	const preSkip = view.getUint16(10, true);
	const inputSampleRate = view.getUint32(12, true);
	const outputGain = view.getInt16(16, true);
	const channelMappingFamily = view.getUint8(18);
	let channelMappingTable = null;
	if (channelMappingFamily) channelMappingTable = bytes.subarray(19, 21 + outputChannelCount);
	return {
		outputChannelCount,
		preSkip,
		inputSampleRate,
		outputGain,
		channelMappingFamily,
		channelMappingTable
	};
};
var OPUS_FRAME_DURATION_TABLE = [
	480,
	960,
	1920,
	2880,
	480,
	960,
	1920,
	2880,
	480,
	960,
	1920,
	2880,
	480,
	960,
	480,
	960,
	120,
	240,
	480,
	960,
	120,
	240,
	480,
	960,
	120,
	240,
	480,
	960,
	120,
	240,
	480,
	960
];
var parseOpusTocByte = (packet) => {
	const config = packet[0] >> 3;
	const code = packet[0] & 3;
	let frameCount;
	if (code === 0) frameCount = 1;
	else if (code === 1 || code === 2) frameCount = 2;
	else frameCount = packet[1] & 63;
	return { durationInSamples: OPUS_FRAME_DURATION_TABLE[config] * frameCount };
};
var parseModesFromVorbisSetupPacket = (setupHeader) => {
	if (setupHeader.length < 7) throw new Error("Setup header is too short.");
	if (setupHeader[0] !== 5) throw new Error("Wrong packet type in Setup header.");
	if (String.fromCharCode(...setupHeader.slice(1, 7)) !== "vorbis") throw new Error("Invalid packet signature in Setup header.");
	const bufSize = setupHeader.length;
	const revBuffer = new Uint8Array(bufSize);
	for (let i = 0; i < bufSize; i++) revBuffer[i] = setupHeader[bufSize - 1 - i];
	const bitstream = new Bitstream(revBuffer);
	let gotFramingBit = 0;
	while (bitstream.getBitsLeft() > 97) if (bitstream.readBits(1) === 1) {
		gotFramingBit = bitstream.pos;
		break;
	}
	if (gotFramingBit === 0) throw new Error("Invalid Setup header: framing bit not found.");
	let modeCount = 0;
	let gotModeHeader = false;
	let lastModeCount = 0;
	while (bitstream.getBitsLeft() >= 97) {
		const tempPos = bitstream.pos;
		const a = bitstream.readBits(8);
		const b = bitstream.readBits(16);
		const c = bitstream.readBits(16);
		if (a > 63 || b !== 0 || c !== 0) {
			bitstream.pos = tempPos;
			break;
		}
		bitstream.skipBits(1);
		modeCount++;
		if (modeCount > 64) break;
		if (bitstream.clone().readBits(6) + 1 === modeCount) {
			gotModeHeader = true;
			lastModeCount = modeCount;
		}
	}
	if (!gotModeHeader) throw new Error("Invalid Setup header: mode header not found.");
	if (lastModeCount > 63) throw new Error(`Unsupported mode count: ${lastModeCount}.`);
	const finalModeCount = lastModeCount;
	bitstream.pos = 0;
	bitstream.skipBits(gotFramingBit);
	const modeBlockflags = Array(finalModeCount).fill(0);
	for (let i = finalModeCount - 1; i >= 0; i--) {
		bitstream.skipBits(40);
		modeBlockflags[i] = bitstream.readBits(1);
	}
	return { modeBlockflags };
};
/** Determines a packet's type (key or delta) by digging into the packet bitstream. */
var determineVideoPacketType = (codec, decoderConfig, packetData) => {
	switch (codec) {
		case "avc":
			for (const loc of iterateAvcNalUnits(packetData, decoderConfig)) {
				const nalTypeByte = packetData[loc.offset];
				const type = extractNalUnitTypeForAvc(nalTypeByte);
				if (type >= AvcNalUnitType.NON_IDR_SLICE && type <= AvcNalUnitType.SLICE_DPC) return "delta";
				if (type === AvcNalUnitType.IDR) return "key";
				if (type === AvcNalUnitType.SEI && !isChromium()) {
					const bytes = removeEmulationPreventionBytes(packetData.subarray(loc.offset, loc.offset + loc.length));
					let pos = 1;
					do {
						let payloadType = 0;
						while (true) {
							const nextByte = bytes[pos++];
							if (nextByte === void 0) break;
							payloadType += nextByte;
							if (nextByte < 255) break;
						}
						let payloadSize = 0;
						while (true) {
							const nextByte = bytes[pos++];
							if (nextByte === void 0) break;
							payloadSize += nextByte;
							if (nextByte < 255) break;
						}
						if (payloadType === 6) {
							const bitstream = new Bitstream(bytes);
							bitstream.pos = 8 * pos;
							const recoveryFrameCount = readExpGolomb(bitstream);
							const exactMatchFlag = bitstream.readBits(1);
							if (recoveryFrameCount === 0 && exactMatchFlag === 1) return "key";
						}
						pos += payloadSize;
					} while (pos < bytes.length - 1);
				}
			}
			return "delta";
		case "hevc":
			for (const loc of iterateHevcNalUnits(packetData, decoderConfig)) {
				const type = extractNalUnitTypeForHevc(packetData[loc.offset]);
				if (type < HevcNalUnitType.BLA_W_LP) return "delta";
				if (type <= HevcNalUnitType.RSV_IRAP_VCL23) return "key";
			}
			return "delta";
		case "vp8": return (packetData[0] & 1) === 0 ? "key" : "delta";
		case "vp9": {
			const bitstream = new Bitstream(packetData);
			if (bitstream.readBits(2) !== 2) return null;
			const profileLowBit = bitstream.readBits(1);
			if ((bitstream.readBits(1) << 1) + profileLowBit === 3) bitstream.skipBits(1);
			if (bitstream.readBits(1)) return null;
			return bitstream.readBits(1) === 0 ? "key" : "delta";
		}
		case "av1": {
			let reducedStillPictureHeader = false;
			for (const { type, data } of iterateAv1PacketObus(packetData)) if (type === 1) {
				const bitstream = new Bitstream(data);
				bitstream.skipBits(4);
				reducedStillPictureHeader = !!bitstream.readBits(1);
			} else if (type === 3 || type === 6 || type === 7) {
				if (reducedStillPictureHeader) return "key";
				const bitstream = new Bitstream(data);
				if (bitstream.readBits(1)) return null;
				return bitstream.readBits(2) === 0 ? "key" : "delta";
			}
			return null;
		}
		case "prores": return "key";
		default:
			assertNever(codec);
			assert(false);
	}
};
var FlacBlockType;
(function(FlacBlockType) {
	FlacBlockType[FlacBlockType["STREAMINFO"] = 0] = "STREAMINFO";
	FlacBlockType[FlacBlockType["VORBIS_COMMENT"] = 4] = "VORBIS_COMMENT";
	FlacBlockType[FlacBlockType["PICTURE"] = 6] = "PICTURE";
})(FlacBlockType || (FlacBlockType = {}));
var readVorbisComments = (bytes, metadataTags) => {
	const commentView = toDataView(bytes);
	let commentPos = 0;
	const vendorStringLength = commentView.getUint32(commentPos, true);
	commentPos += 4;
	const vendorString = textDecoder.decode(bytes.subarray(commentPos, commentPos + vendorStringLength));
	commentPos += vendorStringLength;
	if (vendorStringLength > 0) {
		metadataTags.raw ??= {};
		metadataTags.raw["vendor"] ??= vendorString;
	}
	const listLength = commentView.getUint32(commentPos, true);
	commentPos += 4;
	for (let i = 0; i < listLength; i++) {
		const stringLength = commentView.getUint32(commentPos, true);
		commentPos += 4;
		const string = textDecoder.decode(bytes.subarray(commentPos, commentPos + stringLength));
		commentPos += stringLength;
		const separatorIndex = string.indexOf("=");
		if (separatorIndex === -1) continue;
		const key = string.slice(0, separatorIndex).toUpperCase();
		const value = string.slice(separatorIndex + 1);
		metadataTags.raw ??= {};
		if (Array.isArray(metadataTags.raw[key])) metadataTags.raw[key] = [...metadataTags.raw[key], value];
		else if (typeof metadataTags.raw[key] === "string") metadataTags.raw[key] = [metadataTags.raw[key], value];
		else metadataTags.raw[key] ??= value;
		switch (key) {
			case "TITLE":
				metadataTags.title ??= value;
				break;
			case "DESCRIPTION":
				metadataTags.description ??= value;
				break;
			case "ARTIST":
				metadataTags.artist ??= value;
				break;
			case "ALBUM":
				metadataTags.album ??= value;
				break;
			case "ALBUMARTIST":
				metadataTags.albumArtist ??= value;
				break;
			case "COMMENT":
				metadataTags.comment ??= value;
				break;
			case "LYRICS":
				metadataTags.lyrics ??= value;
				break;
			case "TRACKNUMBER":
				{
					const parts = value.split("/");
					const trackNum = Number.parseInt(parts[0], 10);
					const tracksTotal = parts[1] && Number.parseInt(parts[1], 10);
					if (Number.isInteger(trackNum) && trackNum > 0) metadataTags.trackNumber ??= trackNum;
					if (tracksTotal && Number.isInteger(tracksTotal) && tracksTotal > 0) metadataTags.tracksTotal ??= tracksTotal;
				}
				break;
			case "TRACKTOTAL":
				{
					const tracksTotal = Number.parseInt(value, 10);
					if (Number.isInteger(tracksTotal) && tracksTotal > 0) metadataTags.tracksTotal ??= tracksTotal;
				}
				break;
			case "DISCNUMBER":
				{
					const parts = value.split("/");
					const discNum = Number.parseInt(parts[0], 10);
					const discsTotal = parts[1] && Number.parseInt(parts[1], 10);
					if (Number.isInteger(discNum) && discNum > 0) metadataTags.discNumber ??= discNum;
					if (discsTotal && Number.isInteger(discsTotal) && discsTotal > 0) metadataTags.discsTotal ??= discsTotal;
				}
				break;
			case "DISCTOTAL":
				{
					const discsTotal = Number.parseInt(value, 10);
					if (Number.isInteger(discsTotal) && discsTotal > 0) metadataTags.discsTotal ??= discsTotal;
				}
				break;
			case "DATE":
				{
					const date = new Date(value);
					if (!Number.isNaN(date.getTime())) metadataTags.date ??= date;
				}
				break;
			case "BPM":
				{
					const bpm = Number.parseInt(value, 10);
					if (Number.isInteger(bpm) && bpm > 0) metadataTags.beatsPerMinute ??= bpm;
				}
				break;
			case "GENRE":
				metadataTags.genre ??= value;
				break;
			case "METADATA_BLOCK_PICTURE": {
				const decoded = base64ToBytes(value);
				const view = toDataView(decoded);
				const pictureType = view.getUint32(0, false);
				const mediaTypeLength = view.getUint32(4, false);
				const mediaType = String.fromCharCode(...decoded.subarray(8, 8 + mediaTypeLength));
				const descriptionLength = view.getUint32(8 + mediaTypeLength, false);
				const description = textDecoder.decode(decoded.subarray(12 + mediaTypeLength, 12 + mediaTypeLength + descriptionLength));
				const dataLength = view.getUint32(mediaTypeLength + descriptionLength + 28);
				const data = decoded.subarray(mediaTypeLength + descriptionLength + 32, mediaTypeLength + descriptionLength + 32 + dataLength);
				metadataTags.images ??= [];
				metadataTags.images.push({
					data,
					mimeType: mediaType,
					kind: pictureType === 3 ? "coverFront" : pictureType === 4 ? "coverBack" : "unknown",
					name: void 0,
					description: description || void 0
				});
			}
		}
	}
};
/**
* Channel counts indexed by acmod (Table 4.3).
* Does NOT include LFE - add lfeon to get total channel count.
*/
var AC3_ACMOD_CHANNEL_COUNTS = [
	2,
	1,
	2,
	3,
	3,
	4,
	4,
	5
];
/**
* Parse an AC-3 syncframe to extract BSI (Bit Stream Information) fields.
* Section 4.3
*/
var parseAc3SyncFrame = (data) => {
	if (data.length < 7) return null;
	if (data[0] !== 11 || data[1] !== 119) return null;
	const bitstream = new Bitstream(data);
	bitstream.skipBits(16);
	bitstream.skipBits(16);
	const fscod = bitstream.readBits(2);
	if (fscod === 3) return null;
	const frmsizecod = bitstream.readBits(6);
	const bsid = bitstream.readBits(5);
	if (bsid > 8) return null;
	const bsmod = bitstream.readBits(3);
	const acmod = bitstream.readBits(3);
	if ((acmod & 1) !== 0 && acmod !== 1) bitstream.skipBits(2);
	if ((acmod & 4) !== 0) bitstream.skipBits(2);
	if (acmod === 2) bitstream.skipBits(2);
	return {
		fscod,
		bsid,
		bsmod,
		acmod,
		lfeon: bitstream.readBits(1),
		bitRateCode: Math.floor(frmsizecod / 2)
	};
};
/**
* AC-3 frame sizes in bytes, indexed by [3 * frmsizecod + fscod].
* fscod: 0=48kHz, 1=44.1kHz, 2=32kHz
* Values are 16-bit words * 2 (to convert to bytes).
* Table 4.13
*/
var AC3_FRAME_SIZES = [
	128,
	138,
	192,
	128,
	140,
	192,
	160,
	174,
	240,
	160,
	176,
	240,
	192,
	208,
	288,
	192,
	210,
	288,
	224,
	242,
	336,
	224,
	244,
	336,
	256,
	278,
	384,
	256,
	280,
	384,
	320,
	348,
	480,
	320,
	350,
	480,
	384,
	416,
	576,
	384,
	418,
	576,
	448,
	486,
	672,
	448,
	488,
	672,
	512,
	556,
	768,
	512,
	558,
	768,
	640,
	696,
	960,
	640,
	698,
	960,
	768,
	834,
	1152,
	768,
	836,
	1152,
	896,
	974,
	1344,
	896,
	976,
	1344,
	1024,
	1114,
	1536,
	1024,
	1116,
	1536,
	1280,
	1392,
	1920,
	1280,
	1394,
	1920,
	1536,
	1670,
	2304,
	1536,
	1672,
	2304,
	1792,
	1950,
	2688,
	1792,
	1952,
	2688,
	2048,
	2228,
	3072,
	2048,
	2230,
	3072,
	2304,
	2506,
	3456,
	2304,
	2508,
	3456,
	2560,
	2786,
	3840,
	2560,
	2788,
	3840
];
/** Number of samples per AC-3 syncframe (always 1536) */
var AC3_SAMPLES_PER_FRAME = 1536;
new Uint8Array([
	5,
	4,
	65,
	67,
	45,
	51
]);
new Uint8Array([
	5,
	4,
	69,
	65,
	67,
	51
]);
/** Number of audio blocks per syncframe, indexed by numblkscod */
var EAC3_NUMBLKS_TABLE = [
	1,
	2,
	3,
	6
];
/**
* Parse an E-AC-3 syncframe to extract BSI fields.
* Section E.1.2
*/
var parseEac3SyncFrame = (data) => {
	if (data.length < 6) return null;
	if (data[0] !== 11 || data[1] !== 119) return null;
	const bitstream = new Bitstream(data);
	bitstream.skipBits(16);
	const strmtyp = bitstream.readBits(2);
	bitstream.skipBits(3);
	if (strmtyp !== 0 && strmtyp !== 2) return null;
	const frmsiz = bitstream.readBits(11);
	const fscod = bitstream.readBits(2);
	let fscod2 = 0;
	let numblkscod;
	if (fscod === 3) {
		fscod2 = bitstream.readBits(2);
		numblkscod = 3;
	} else numblkscod = bitstream.readBits(2);
	const acmod = bitstream.readBits(3);
	const lfeon = bitstream.readBits(1);
	const bsid = bitstream.readBits(5);
	if (bsid < 11 || bsid > 16) return null;
	const numblks = EAC3_NUMBLKS_TABLE[numblkscod];
	let fs;
	if (fscod < 3) fs = AC3_SAMPLE_RATES[fscod] / 1e3;
	else fs = EAC3_REDUCED_SAMPLE_RATES[fscod2] / 1e3;
	return {
		dataRate: Math.round((frmsiz + 1) * fs / (numblks * 16)),
		substreams: [{
			fscod,
			fscod2,
			bsid,
			bsmod: 0,
			acmod,
			lfeon,
			numDepSub: 0,
			chanLoc: 0
		}]
	};
};
/**
* Parse a dec3 box to extract E-AC-3 parameters.
* Section F.6
*/
var parseEac3Config = (data) => {
	if (data.length < 2) return null;
	const bitstream = new Bitstream(data);
	const dataRate = bitstream.readBits(13);
	const numIndSub = bitstream.readBits(3);
	const substreams = [];
	for (let i = 0; i <= numIndSub; i++) {
		if (Math.ceil(bitstream.pos / 8) + 3 > data.length) break;
		const fscod = bitstream.readBits(2);
		const bsid = bitstream.readBits(5);
		bitstream.skipBits(1);
		bitstream.skipBits(1);
		const bsmod = bitstream.readBits(3);
		const acmod = bitstream.readBits(3);
		const lfeon = bitstream.readBits(1);
		bitstream.skipBits(3);
		const numDepSub = bitstream.readBits(4);
		let chanLoc = 0;
		if (numDepSub > 0) chanLoc = bitstream.readBits(9);
		else bitstream.skipBits(1);
		substreams.push({
			fscod,
			fscod2: null,
			bsid,
			bsmod,
			acmod,
			lfeon,
			numDepSub,
			chanLoc
		});
	}
	if (substreams.length === 0) return null;
	return {
		dataRate,
		substreams
	};
};
/**
* Get sample rate from E-AC-3 config.
* See ATSC A/52:2018 for handling fscod2.
*/
var getEac3SampleRate = (config) => {
	const sub = config.substreams[0];
	assert(sub);
	if (sub.fscod < 3) return AC3_SAMPLE_RATES[sub.fscod];
	else if (sub.fscod2 !== null && sub.fscod2 < 3) return EAC3_REDUCED_SAMPLE_RATES[sub.fscod2];
	return null;
};
/**
* Get channel count from E-AC-3 config (first independent substream only).
*/
var getEac3ChannelCount = (config) => {
	const sub = config.substreams[0];
	assert(sub);
	let channels = AC3_ACMOD_CHANNEL_COUNTS[sub.acmod] + sub.lfeon;
	if (sub.numDepSub > 0) {
		const CHAN_LOC_COUNTS = [
			2,
			2,
			1,
			1,
			2,
			2,
			2,
			1,
			1
		];
		for (let bit = 0; bit < 9; bit++) if (sub.chanLoc & 1 << 8 - bit) channels += CHAN_LOC_COUNTS[bit];
	}
	return channels;
};
/** The largest nuExtSSHeaderSize can get, and therefore how far the asset descriptors can reach. */
var DTS_EXSS_MAX_HEADER_SIZE = 4096;
/** Number of PCM blocks that a core frame's length must be a multiple of. */
var DTS_SUBBAND_SAMPLES = 8;
/** Core sample rates indexed by SFREQ. Zeroes mark invalid codes. Table 5-4 */
var DTS_CORE_SAMPLE_RATES = [
	0,
	8e3,
	16e3,
	32e3,
	0,
	0,
	11025,
	22050,
	44100,
	0,
	0,
	12e3,
	24e3,
	48e3,
	96e3,
	192e3
];
/**
* Core bit rates in bps indexed by RATE, where a zero means the code isn't a constant rate. Table 5-7
*
* Note that FFmpeg's ff_dca_bit_rates has 896000 where the spec has 960, and defines rates for codes 25 to 28
* which this revision of the spec calls invalid. We keep the latter, since they cost nothing and some content
* predating the spec revision uses them.
*/
var DTS_CORE_BIT_RATES = [
	32e3,
	56e3,
	64e3,
	96e3,
	112e3,
	128e3,
	192e3,
	224e3,
	256e3,
	32e4,
	384e3,
	448e3,
	512e3,
	576e3,
	64e4,
	768e3,
	96e4,
	1024e3,
	1152e3,
	128e4,
	1344e3,
	1408e3,
	1411200,
	1472e3,
	1536e3,
	192e4,
	2048e3,
	3072e3,
	384e4,
	0,
	0,
	0
];
/** Source PCM resolutions in bits indexed by PCMR. Zeroes mark invalid codes. */
var DTS_PCM_RESOLUTIONS = [
	16,
	16,
	20,
	20,
	0,
	24,
	24,
	0
];
/** Channel counts indexed by AMODE, not counting LFE. */
var DTS_AMODE_CHANNEL_COUNTS = [
	1,
	2,
	2,
	2,
	2,
	3,
	3,
	4,
	4,
	5,
	6,
	6,
	6,
	7,
	8,
	8
];
/**
* Speaker layout masks indexed by AMODE, expressed with the same bits as `ChannelLayout` in the DTSSpecificBox
* and `nuSpkrActivityMask` in an extension substream asset descriptor.
*/
var DTS_AMODE_CHANNEL_LAYOUTS = [
	1,
	2,
	2,
	2,
	2,
	3,
	18,
	19,
	6,
	7,
	518,
	323,
	83,
	519,
	582,
	535
];
/** The LFE1 speaker bit in a channel layout mask. */
var DTS_CHANNEL_LAYOUT_LFE1 = 8;
/** The channel layout bits that stand for a pair of speakers rather than a single one. */
var DTS_CHANNEL_LAYOUT_PAIR_MASK = 44646;
/** Reference clock rates indexed by nuRefClockCode. The last code is unused. Table 7-3 */
var DTS_EXSS_REF_CLOCKS = [
	32e3,
	44100,
	48e3,
	0
];
/** Sample rates used by extension substream assets, indexed by nuMaxSampleRate. */
var DTS_EXSS_SAMPLE_RATES = [
	8e3,
	16e3,
	32e3,
	64e3,
	128e3,
	22050,
	44100,
	88200,
	176400,
	352800,
	12e3,
	24e3,
	48e3,
	96e3,
	192e3,
	384e3
];
/** Frame durations that the DTSSpecificBox can express, indexed by FrameDuration. */
var DTS_SPECIFIC_BOX_FRAME_DURATIONS = [
	512,
	1024,
	2048,
	4096
];
/**
* Parse one complete DTS frame, being a core substream frame followed by any number of extension substreams,
* or an extension substream on its own. Section 5 and Section 7.4.1
*/
var parseDtsFrame = (data) => {
	const core = parseDtsCoreFrameHeader(data);
	const view = toDataView(data);
	let offset = core ? Math.ceil(core.frameSize / 4) * 4 : 0;
	let firstExss = null;
	while (offset + 4 <= data.length && view.getUint32(offset) === 1683496997) {
		const exss = parseDtsExssHeader(data.subarray(offset));
		if (!exss) break;
		firstExss ??= exss;
		offset += exss.frameSize;
	}
	if (core) return {
		frameSize: firstExss ? offset : core.frameSize,
		sampleRate: core.sampleRate,
		numberOfChannels: core.numberOfChannels,
		sampleCount: core.sampleCount,
		channelLayout: core.channelLayout,
		pcmResolution: core.pcmResolution,
		bitRate: core.bitRate,
		core,
		hasExtensions: firstExss !== null
	};
	if (!firstExss?.asset) return null;
	const { asset } = firstExss;
	return {
		frameSize: offset,
		sampleRate: asset.sampleRate,
		numberOfChannels: asset.numberOfChannels,
		sampleCount: asset.sampleCount,
		channelLayout: asset.channelLayout,
		pcmResolution: asset.pcmResolution,
		bitRate: 0,
		core: null,
		hasExtensions: true
	};
};
/**
* Works out which four-character code describes a packet, or null when the packet doesn't say. Telling 'dtsl'
* from 'dtse' would mean working out whether the asset holds XLL or LBR data, which sits behind the speaker
* remapping and mixing metadata deep in the asset descriptor, so we don't do it.
*/
var extractDtsFourCcFromPacket = (data) => {
	const frameInfo = parseDtsFrame(data);
	if (!frameInfo?.core) return null;
	return frameInfo.hasExtensions ? "dtsh" : "dtsc";
};
/** Parse the header of a core substream frame. Section 5.3 */
var parseDtsCoreFrameHeader = (data) => {
	if (data.length < 18) return null;
	if (data[0] !== 127 || data[1] !== 254 || data[2] !== 128 || data[3] !== 1) return null;
	const bitstream = new Bitstream(data);
	bitstream.skipBits(32);
	bitstream.skipBits(1);
	if (bitstream.readBits(5) !== 31) return null;
	const cpf = bitstream.readBits(1);
	const npcmblocks = bitstream.readBits(7) + 1;
	if (npcmblocks % DTS_SUBBAND_SAMPLES !== 0) return null;
	const frameSize = bitstream.readBits(14) + 1;
	if (frameSize < 96) return null;
	const amode = bitstream.readBits(6);
	if (amode >= DTS_AMODE_CHANNEL_COUNTS.length) return null;
	const sampleRate = DTS_CORE_SAMPLE_RATES[bitstream.readBits(4)];
	if (sampleRate === 0) return null;
	const bitRate = DTS_CORE_BIT_RATES[bitstream.readBits(5)];
	if (bitstream.readBits(1) !== 0) return null;
	bitstream.skipBits(4);
	bitstream.skipBits(5);
	const lff = bitstream.readBits(2);
	if (lff === 3) return null;
	bitstream.skipBits(1);
	if (cpf) bitstream.skipBits(16);
	bitstream.skipBits(7);
	const pcmResolution = DTS_PCM_RESOLUTIONS[bitstream.readBits(3)];
	if (pcmResolution === 0) return null;
	const lfePresent = lff !== 0;
	return {
		frameSize,
		sampleRate,
		numberOfChannels: DTS_AMODE_CHANNEL_COUNTS[amode] + (lfePresent ? 1 : 0),
		sampleCount: npcmblocks * 32,
		channelLayout: DTS_AMODE_CHANNEL_LAYOUTS[amode] | (lfePresent ? DTS_CHANNEL_LAYOUT_LFE1 : 0),
		amode,
		lfePresent,
		bitRate,
		pcmResolution
	};
};
/** Parse the header of an extension substream, along with its first audio asset descriptor. Section 7.4.1 */
var parseDtsExssHeader = (data) => {
	if (data.length < 10) return null;
	if (data[0] !== 100 || data[1] !== 88 || data[2] !== 32 || data[3] !== 37) return null;
	const bitstream = new Bitstream(data);
	bitstream.skipBits(32);
	bitstream.skipBits(8);
	const extSsIndex = bitstream.readBits(2);
	const wideHeader = bitstream.readBits(1);
	const headerSizeBits = 8 + 4 * wideHeader;
	const frameSizeBits = 16 + 4 * wideHeader;
	bitstream.skipBits(headerSizeBits);
	const frameSize = bitstream.readBits(frameSizeBits) + 1;
	const incomplete = {
		frameSize,
		asset: null
	};
	if (!bitstream.readBits(1)) return incomplete;
	const refClock = DTS_EXSS_REF_CLOCKS[bitstream.readBits(2)];
	const frameDurationCycles = 512 * (bitstream.readBits(3) + 1);
	if (bitstream.readBits(1)) bitstream.skipBits(36);
	const numAudioPresentations = bitstream.readBits(3) + 1;
	const numAssets = bitstream.readBits(3) + 1;
	const activeExssMasks = [];
	for (let i = 0; i < numAudioPresentations; i++) activeExssMasks.push(bitstream.readBits(extSsIndex + 1));
	for (const mask of activeExssMasks) bitstream.skipBits(8 * popcount(mask));
	if (bitstream.readBits(1)) {
		bitstream.skipBits(2);
		const spkrMaskBits = bitstream.readBits(2) + 1 << 2;
		const numMixOutConfigs = bitstream.readBits(2) + 1;
		bitstream.skipBits(numMixOutConfigs * spkrMaskBits);
	}
	for (let i = 0; i < numAssets; i++) bitstream.skipBits(frameSizeBits);
	bitstream.skipBits(9);
	bitstream.skipBits(3);
	if (bitstream.readBits(1)) bitstream.skipBits(4);
	if (bitstream.readBits(1)) bitstream.skipBits(24);
	if (bitstream.readBits(1)) bitstream.skipBits(8 * (bitstream.readBits(10) + 1));
	const pcmResolution = bitstream.readBits(5) + 1;
	const sampleRate = DTS_EXSS_SAMPLE_RATES[bitstream.readBits(4)];
	const numberOfChannels = bitstream.readBits(8) + 1;
	let channelLayout = 0;
	if (bitstream.readBits(1)) {
		if (numberOfChannels > 2) bitstream.skipBits(1);
		if (numberOfChannels > 6) bitstream.skipBits(1);
		if (bitstream.readBits(1)) {
			const spkrMaskBits = bitstream.readBits(2) + 1 << 2;
			channelLayout = bitstream.readBits(spkrMaskBits);
		}
	}
	if (refClock === 0 || bitstream.getBitsLeft() < 0) return incomplete;
	return {
		frameSize,
		asset: {
			sampleRate,
			numberOfChannels,
			sampleCount: Math.round(frameDurationCycles * sampleRate / refClock),
			channelLayout,
			pcmResolution
		}
	};
};
/** Parse a DTSSpecificBox (ddts). */
var parseDtsSpecificBox = (data) => {
	if (data.length < 20) return null;
	const view = toDataView(data);
	const sampleRate = view.getUint32(0);
	if (sampleRate === 0) return null;
	const bitstream = new Bitstream(data);
	bitstream.seekToByte(13);
	const frameDuration = bitstream.readBits(2);
	bitstream.skipBits(5);
	const coreLfePresent = bitstream.readBits(1);
	const coreLayout = bitstream.readBits(6);
	bitstream.skipBits(14);
	bitstream.skipBits(1);
	bitstream.skipBits(3);
	const channelLayout = bitstream.readBits(16);
	let numberOfChannels = null;
	if (channelLayout !== 0) numberOfChannels = getDtsChannelCount(channelLayout);
	else if (coreLayout < DTS_AMODE_CHANNEL_COUNTS.length) numberOfChannels = DTS_AMODE_CHANNEL_COUNTS[coreLayout] + coreLfePresent;
	return {
		sampleRate,
		maxBitrate: view.getUint32(4),
		avgBitrate: view.getUint32(8),
		pcmSampleDepth: data[12],
		sampleCount: DTS_SPECIFIC_BOX_FRAME_DURATIONS[frameDuration],
		channelLayout,
		numberOfChannels
	};
};
/** Build the payload of a DTSSpecificBox (ddts) from a frame of the stream it describes. */
var buildDtsSpecificBox = (frameInfo) => {
	const bytes = /* @__PURE__ */ new Uint8Array(20);
	const view = toDataView(bytes);
	view.setUint32(0, frameInfo.sampleRate);
	view.setUint32(4, frameInfo.bitRate);
	view.setUint32(8, frameInfo.bitRate);
	bytes[12] = frameInfo.pcmResolution;
	const streamConstruction = frameInfo.core && !frameInfo.hasExtensions ? 1 : 0;
	const bitstream = new Bitstream(bytes);
	bitstream.seekToByte(13);
	bitstream.writeBits(2, Math.max(DTS_SPECIFIC_BOX_FRAME_DURATIONS.indexOf(frameInfo.sampleCount), 0));
	bitstream.writeBits(5, streamConstruction);
	bitstream.writeBits(1, frameInfo.core?.lfePresent ? 1 : 0);
	bitstream.writeBits(6, frameInfo.core?.amode ?? 0);
	bitstream.writeBits(14, frameInfo.core ? frameInfo.core.frameSize - 1 : 0);
	bitstream.writeBits(1, 0);
	bitstream.writeBits(3, 0);
	bitstream.writeBits(16, frameInfo.channelLayout);
	bitstream.writeBits(1, 0);
	bitstream.writeBits(1, 0);
	bitstream.writeBits(1, 0);
	bitstream.writeBits(5, 0);
	return bytes;
};
/** Count the channels in a DTS speaker layout mask, where some bits stand for a pair of speakers. */
var getDtsChannelCount = (channelLayout) => {
	return popcount(channelLayout) + popcount(channelLayout & DTS_CHANNEL_LAYOUT_PAIR_MASK);
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/codec.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
/**
* List of known video codecs, ordered by encoding preference.
* @group Codecs
* @public
*/
var VIDEO_CODECS = [
	"avc",
	"hevc",
	"vp9",
	"av1",
	"vp8",
	"prores"
];
/**
* List of known PCM (uncompressed) audio codecs, ordered by encoding preference.
* @group Codecs
* @public
*/
var PCM_AUDIO_CODECS = [
	"pcm-s16",
	"pcm-s16be",
	"pcm-s24",
	"pcm-s24be",
	"pcm-s32",
	"pcm-s32be",
	"pcm-f32",
	"pcm-f32be",
	"pcm-f64",
	"pcm-f64be",
	"pcm-u8",
	"pcm-s8",
	"ulaw",
	"alaw"
];
/**
* List of known compressed audio codecs, ordered by encoding preference.
* @group Codecs
* @public
*/
var NON_PCM_AUDIO_CODECS = [
	"aac",
	"opus",
	"mp3",
	"vorbis",
	"flac",
	"ac3",
	"eac3",
	"dts"
];
/**
* List of known audio codecs, ordered by encoding preference.
* @group Codecs
* @public
*/
var AUDIO_CODECS = [...NON_PCM_AUDIO_CODECS, ...PCM_AUDIO_CODECS];
/**
* List of known subtitle codecs, ordered by encoding preference.
* @group Codecs
* @public
*/
var SUBTITLE_CODECS = ["webvtt"];
var AVC_LEVEL_TABLE = [
	{
		maxMacroblocks: 99,
		maxBitrate: 64e3,
		maxDpbMbs: 396,
		level: 10
	},
	{
		maxMacroblocks: 396,
		maxBitrate: 192e3,
		maxDpbMbs: 900,
		level: 11
	},
	{
		maxMacroblocks: 396,
		maxBitrate: 384e3,
		maxDpbMbs: 2376,
		level: 12
	},
	{
		maxMacroblocks: 396,
		maxBitrate: 768e3,
		maxDpbMbs: 2376,
		level: 13
	},
	{
		maxMacroblocks: 396,
		maxBitrate: 2e6,
		maxDpbMbs: 2376,
		level: 20
	},
	{
		maxMacroblocks: 792,
		maxBitrate: 4e6,
		maxDpbMbs: 4752,
		level: 21
	},
	{
		maxMacroblocks: 1620,
		maxBitrate: 4e6,
		maxDpbMbs: 8100,
		level: 22
	},
	{
		maxMacroblocks: 1620,
		maxBitrate: 1e7,
		maxDpbMbs: 8100,
		level: 30
	},
	{
		maxMacroblocks: 3600,
		maxBitrate: 14e6,
		maxDpbMbs: 18e3,
		level: 31
	},
	{
		maxMacroblocks: 5120,
		maxBitrate: 2e7,
		maxDpbMbs: 20480,
		level: 32
	},
	{
		maxMacroblocks: 8192,
		maxBitrate: 2e7,
		maxDpbMbs: 32768,
		level: 40
	},
	{
		maxMacroblocks: 8192,
		maxBitrate: 5e7,
		maxDpbMbs: 32768,
		level: 41
	},
	{
		maxMacroblocks: 8704,
		maxBitrate: 5e7,
		maxDpbMbs: 34816,
		level: 42
	},
	{
		maxMacroblocks: 22080,
		maxBitrate: 135e6,
		maxDpbMbs: 110400,
		level: 50
	},
	{
		maxMacroblocks: 36864,
		maxBitrate: 24e7,
		maxDpbMbs: 184320,
		level: 51
	},
	{
		maxMacroblocks: 36864,
		maxBitrate: 24e7,
		maxDpbMbs: 184320,
		level: 52
	},
	{
		maxMacroblocks: 139264,
		maxBitrate: 24e7,
		maxDpbMbs: 696320,
		level: 60
	},
	{
		maxMacroblocks: 139264,
		maxBitrate: 48e7,
		maxDpbMbs: 696320,
		level: 61
	},
	{
		maxMacroblocks: 139264,
		maxBitrate: 8e8,
		maxDpbMbs: 696320,
		level: 62
	}
];
var HEVC_LEVEL_TABLE = [
	{
		maxPictureSize: 36864,
		maxBitrate: 128e3,
		tier: "L",
		level: 30
	},
	{
		maxPictureSize: 122880,
		maxBitrate: 15e5,
		tier: "L",
		level: 60
	},
	{
		maxPictureSize: 245760,
		maxBitrate: 3e6,
		tier: "L",
		level: 63
	},
	{
		maxPictureSize: 552960,
		maxBitrate: 6e6,
		tier: "L",
		level: 90
	},
	{
		maxPictureSize: 983040,
		maxBitrate: 1e7,
		tier: "L",
		level: 93
	},
	{
		maxPictureSize: 2228224,
		maxBitrate: 12e6,
		tier: "L",
		level: 120
	},
	{
		maxPictureSize: 2228224,
		maxBitrate: 3e7,
		tier: "H",
		level: 120
	},
	{
		maxPictureSize: 2228224,
		maxBitrate: 2e7,
		tier: "L",
		level: 123
	},
	{
		maxPictureSize: 2228224,
		maxBitrate: 5e7,
		tier: "H",
		level: 123
	},
	{
		maxPictureSize: 8912896,
		maxBitrate: 25e6,
		tier: "L",
		level: 150
	},
	{
		maxPictureSize: 8912896,
		maxBitrate: 1e8,
		tier: "H",
		level: 150
	},
	{
		maxPictureSize: 8912896,
		maxBitrate: 4e7,
		tier: "L",
		level: 153
	},
	{
		maxPictureSize: 8912896,
		maxBitrate: 16e7,
		tier: "H",
		level: 153
	},
	{
		maxPictureSize: 8912896,
		maxBitrate: 6e7,
		tier: "L",
		level: 156
	},
	{
		maxPictureSize: 8912896,
		maxBitrate: 24e7,
		tier: "H",
		level: 156
	},
	{
		maxPictureSize: 35651584,
		maxBitrate: 6e7,
		tier: "L",
		level: 180
	},
	{
		maxPictureSize: 35651584,
		maxBitrate: 24e7,
		tier: "H",
		level: 180
	},
	{
		maxPictureSize: 35651584,
		maxBitrate: 12e7,
		tier: "L",
		level: 183
	},
	{
		maxPictureSize: 35651584,
		maxBitrate: 48e7,
		tier: "H",
		level: 183
	},
	{
		maxPictureSize: 35651584,
		maxBitrate: 24e7,
		tier: "L",
		level: 186
	},
	{
		maxPictureSize: 35651584,
		maxBitrate: 8e8,
		tier: "H",
		level: 186
	}
];
var VP9_LEVEL_TABLE = [
	{
		maxPictureSize: 36864,
		maxBitrate: 2e5,
		level: 10
	},
	{
		maxPictureSize: 73728,
		maxBitrate: 8e5,
		level: 11
	},
	{
		maxPictureSize: 122880,
		maxBitrate: 18e5,
		level: 20
	},
	{
		maxPictureSize: 245760,
		maxBitrate: 36e5,
		level: 21
	},
	{
		maxPictureSize: 552960,
		maxBitrate: 72e5,
		level: 30
	},
	{
		maxPictureSize: 983040,
		maxBitrate: 12e6,
		level: 31
	},
	{
		maxPictureSize: 2228224,
		maxBitrate: 18e6,
		level: 40
	},
	{
		maxPictureSize: 2228224,
		maxBitrate: 3e7,
		level: 41
	},
	{
		maxPictureSize: 8912896,
		maxBitrate: 6e7,
		level: 50
	},
	{
		maxPictureSize: 8912896,
		maxBitrate: 12e7,
		level: 51
	},
	{
		maxPictureSize: 8912896,
		maxBitrate: 18e7,
		level: 52
	},
	{
		maxPictureSize: 35651584,
		maxBitrate: 18e7,
		level: 60
	},
	{
		maxPictureSize: 35651584,
		maxBitrate: 24e7,
		level: 61
	},
	{
		maxPictureSize: 35651584,
		maxBitrate: 48e7,
		level: 62
	}
];
var AV1_LEVEL_TABLE = [
	{
		maxPictureSize: 147456,
		maxBitrate: 15e5,
		tier: "M",
		level: 0
	},
	{
		maxPictureSize: 278784,
		maxBitrate: 3e6,
		tier: "M",
		level: 1
	},
	{
		maxPictureSize: 665856,
		maxBitrate: 6e6,
		tier: "M",
		level: 4
	},
	{
		maxPictureSize: 1065024,
		maxBitrate: 1e7,
		tier: "M",
		level: 5
	},
	{
		maxPictureSize: 2359296,
		maxBitrate: 12e6,
		tier: "M",
		level: 8
	},
	{
		maxPictureSize: 2359296,
		maxBitrate: 3e7,
		tier: "H",
		level: 8
	},
	{
		maxPictureSize: 2359296,
		maxBitrate: 2e7,
		tier: "M",
		level: 9
	},
	{
		maxPictureSize: 2359296,
		maxBitrate: 5e7,
		tier: "H",
		level: 9
	},
	{
		maxPictureSize: 8912896,
		maxBitrate: 3e7,
		tier: "M",
		level: 12
	},
	{
		maxPictureSize: 8912896,
		maxBitrate: 1e8,
		tier: "H",
		level: 12
	},
	{
		maxPictureSize: 8912896,
		maxBitrate: 4e7,
		tier: "M",
		level: 13
	},
	{
		maxPictureSize: 8912896,
		maxBitrate: 16e7,
		tier: "H",
		level: 13
	},
	{
		maxPictureSize: 8912896,
		maxBitrate: 6e7,
		tier: "M",
		level: 14
	},
	{
		maxPictureSize: 8912896,
		maxBitrate: 24e7,
		tier: "H",
		level: 14
	},
	{
		maxPictureSize: 35651584,
		maxBitrate: 6e7,
		tier: "M",
		level: 15
	},
	{
		maxPictureSize: 35651584,
		maxBitrate: 24e7,
		tier: "H",
		level: 15
	},
	{
		maxPictureSize: 35651584,
		maxBitrate: 6e7,
		tier: "M",
		level: 16
	},
	{
		maxPictureSize: 35651584,
		maxBitrate: 24e7,
		tier: "H",
		level: 16
	},
	{
		maxPictureSize: 35651584,
		maxBitrate: 1e8,
		tier: "M",
		level: 17
	},
	{
		maxPictureSize: 35651584,
		maxBitrate: 48e7,
		tier: "H",
		level: 17
	},
	{
		maxPictureSize: 35651584,
		maxBitrate: 16e7,
		tier: "M",
		level: 18
	},
	{
		maxPictureSize: 35651584,
		maxBitrate: 8e8,
		tier: "H",
		level: 18
	},
	{
		maxPictureSize: 35651584,
		maxBitrate: 16e7,
		tier: "M",
		level: 19
	},
	{
		maxPictureSize: 35651584,
		maxBitrate: 8e8,
		tier: "H",
		level: 19
	}
];
var VP9_DEFAULT_SUFFIX = ".01.01.01.01.00";
var AV1_DEFAULT_SUFFIX = ".0.110.01.01.01.0";
var PRORES_FOURCCS = [
	"ap4x",
	"ap4h",
	"apch",
	"apcn",
	"apcs",
	"apco"
];
var DTS_FOURCCS = [
	"dtsc",
	"dtsh",
	"dtsl",
	"dtse"
];
var PRORES_PROFILE_TARGET_BITRATES = [
	{
		fourCc: "apco",
		bitrate: 45e6,
		alpha: false
	},
	{
		fourCc: "apcs",
		bitrate: 102e6,
		alpha: false
	},
	{
		fourCc: "apcn",
		bitrate: 147e6,
		alpha: false
	},
	{
		fourCc: "apch",
		bitrate: 22e7,
		alpha: false
	},
	{
		fourCc: "ap4h",
		bitrate: 33e7,
		alpha: true
	},
	{
		fourCc: "ap4x",
		bitrate: 5e8,
		alpha: true
	}
];
var buildVideoCodecString = (codec, width, height, bitrate, alpha) => {
	if (codec === "avc") {
		const profileIndication = 100;
		const totalMacroblocks = Math.ceil(width / 16) * Math.ceil(height / 16);
		const levelInfo = AVC_LEVEL_TABLE.find((level) => totalMacroblocks <= level.maxMacroblocks && bitrate <= level.maxBitrate) ?? last(AVC_LEVEL_TABLE);
		const levelIndication = levelInfo ? levelInfo.level : 0;
		return `avc1.${profileIndication.toString(16).padStart(2, "0")}00${levelIndication.toString(16).padStart(2, "0")}`;
	} else if (codec === "hevc") {
		const profilePrefix = "";
		const profileIdc = 1;
		const compatibilityFlags = "6";
		const pictureSize = width * height;
		const levelInfo = HEVC_LEVEL_TABLE.find((level) => pictureSize <= level.maxPictureSize && bitrate <= level.maxBitrate) ?? last(HEVC_LEVEL_TABLE);
		return `hev1.${profilePrefix}${profileIdc}.${compatibilityFlags}.${levelInfo.tier}${levelInfo.level}.B0`;
	} else if (codec === "vp8") return "vp8";
	else if (codec === "vp9") {
		const profile = "00";
		const pictureSize = width * height;
		return `vp09.${profile}.${(VP9_LEVEL_TABLE.find((level) => pictureSize <= level.maxPictureSize && bitrate <= level.maxBitrate) ?? last(VP9_LEVEL_TABLE)).level.toString().padStart(2, "0")}.08`;
	} else if (codec === "av1") {
		const profile = 0;
		const pictureSize = width * height;
		const levelInfo = AV1_LEVEL_TABLE.find((level) => pictureSize <= level.maxPictureSize && bitrate <= level.maxBitrate) ?? last(AV1_LEVEL_TABLE);
		return `av01.${profile}.${levelInfo.level.toString().padStart(2, "0")}${levelInfo.tier}.08`;
	} else if (codec === "prores") {
		const scaleFactor = Math.pow(width * height / 2073600, .95);
		const candidates = PRORES_PROFILE_TARGET_BITRATES.filter((x) => x.alpha === alpha);
		let bestFourCc = candidates[0].fourCc;
		let smallestDifference = Infinity;
		for (const { fourCc, bitrate: targetBitrate } of candidates) {
			const difference = Math.abs(targetBitrate * scaleFactor - bitrate);
			if (difference < smallestDifference) {
				smallestDifference = difference;
				bestFourCc = fourCc;
			}
		}
		return bestFourCc;
	} else assertNever(codec);
	throw new TypeError(`Unhandled codec '${String(codec)}'.`);
};
var generateVp9CodecConfigurationFromCodecString = (codecString) => {
	const parts = codecString.split(".");
	return [
		1,
		1,
		Number(parts[1]),
		2,
		1,
		Number(parts[2]),
		3,
		1,
		Number(parts[3]),
		4,
		1,
		parts[4] ? Number(parts[4]) : 1
	];
};
var generateAv1CodecConfigurationFromCodecString = (codecString) => {
	const parts = codecString.split(".");
	const firstByte = 129;
	const profile = Number(parts[1]);
	const levelAndTier = parts[2];
	const level = Number(levelAndTier.slice(0, -1));
	const secondByte = (profile << 5) + level;
	const tier = levelAndTier.slice(-1) === "H" ? 1 : 0;
	const bitDepth = Number(parts[3]);
	const highBitDepth = bitDepth === 8 ? 0 : 1;
	const twelveBit = bitDepth === 12 ? 1 : 0;
	const monochrome = parts[4] ? Number(parts[4]) : 0;
	const chromaSubsamplingX = parts[5] ? Number(parts[5][0]) : 1;
	const chromaSubsamplingY = parts[5] ? Number(parts[5][1]) : 1;
	const chromaSamplePosition = parts[5] ? Number(parts[5][2]) : 0;
	return [
		firstByte,
		secondByte,
		(tier << 7) + (highBitDepth << 6) + (twelveBit << 5) + (monochrome << 4) + (chromaSubsamplingX << 3) + (chromaSubsamplingY << 2) + chromaSamplePosition,
		0
	];
};
var extractVideoCodecString = (trackInfo) => {
	const { codec, codecDescription, colorSpace, avcCodecInfo, hevcCodecInfo, vp9CodecInfo, av1CodecInfo, proresFormat } = trackInfo;
	if (codec === "avc") {
		assert(trackInfo.avcType !== null);
		if (avcCodecInfo) {
			const bytes = new Uint8Array([
				avcCodecInfo.avcProfileIndication,
				avcCodecInfo.profileCompatibility,
				avcCodecInfo.avcLevelIndication
			]);
			return `avc${trackInfo.avcType}.${bytesToHexString(bytes)}`;
		}
		if (!codecDescription || codecDescription.byteLength < 4) throw new TypeError("AVC decoder description is not provided or is not at least 4 bytes long.");
		return `avc${trackInfo.avcType}.${bytesToHexString(codecDescription.subarray(1, 4))}`;
	} else if (codec === "hevc") {
		let generalProfileSpace;
		let generalProfileIdc;
		let compatibilityFlags;
		let generalTierFlag;
		let generalLevelIdc;
		let constraintFlags;
		if (hevcCodecInfo) {
			generalProfileSpace = hevcCodecInfo.generalProfileSpace;
			generalProfileIdc = hevcCodecInfo.generalProfileIdc;
			compatibilityFlags = reverseBitsU32(hevcCodecInfo.generalProfileCompatibilityFlags);
			generalTierFlag = hevcCodecInfo.generalTierFlag;
			generalLevelIdc = hevcCodecInfo.generalLevelIdc;
			constraintFlags = [...hevcCodecInfo.generalConstraintIndicatorFlags];
		} else {
			if (!codecDescription || codecDescription.byteLength < 23) throw new TypeError("HEVC decoder description is not provided or is not at least 23 bytes long.");
			const view = toDataView(codecDescription);
			const profileByte = view.getUint8(1);
			generalProfileSpace = profileByte >> 6 & 3;
			generalProfileIdc = profileByte & 31;
			compatibilityFlags = reverseBitsU32(view.getUint32(2));
			generalTierFlag = profileByte >> 5 & 1;
			generalLevelIdc = view.getUint8(12);
			constraintFlags = [];
			for (let i = 0; i < 6; i++) constraintFlags.push(view.getUint8(6 + i));
		}
		let codecString = "hev1.";
		codecString += [
			"",
			"A",
			"B",
			"C"
		][generalProfileSpace] + generalProfileIdc;
		codecString += ".";
		codecString += compatibilityFlags.toString(16).toUpperCase();
		codecString += ".";
		codecString += generalTierFlag === 0 ? "L" : "H";
		codecString += generalLevelIdc;
		while (constraintFlags.length > 0 && constraintFlags[constraintFlags.length - 1] === 0) constraintFlags.pop();
		if (constraintFlags.length > 0) {
			codecString += ".";
			codecString += constraintFlags.map((x) => x.toString(16).toUpperCase()).join(".");
		}
		return codecString;
	} else if (codec === "vp8") return "vp8";
	else if (codec === "vp9") {
		if (!vp9CodecInfo) {
			const pictureSize = trackInfo.width * trackInfo.height;
			let level = last(VP9_LEVEL_TABLE).level;
			for (const entry of VP9_LEVEL_TABLE) if (pictureSize <= entry.maxPictureSize) {
				level = entry.level;
				break;
			}
			return `vp09.00.${level.toString().padStart(2, "0")}.08`;
		}
		const profile = vp9CodecInfo.profile.toString().padStart(2, "0");
		const level = vp9CodecInfo.level.toString().padStart(2, "0");
		const bitDepth = vp9CodecInfo.bitDepth.toString().padStart(2, "0");
		const chromaSubsampling = vp9CodecInfo.chromaSubsampling.toString().padStart(2, "0");
		const colourPrimaries = vp9CodecInfo.colourPrimaries.toString().padStart(2, "0");
		const transferCharacteristics = vp9CodecInfo.transferCharacteristics.toString().padStart(2, "0");
		const matrixCoefficients = vp9CodecInfo.matrixCoefficients.toString().padStart(2, "0");
		const videoFullRangeFlag = vp9CodecInfo.videoFullRangeFlag.toString().padStart(2, "0");
		let string = `vp09.${profile}.${level}.${bitDepth}.${chromaSubsampling}`;
		string += `.${colourPrimaries}.${transferCharacteristics}.${matrixCoefficients}.${videoFullRangeFlag}`;
		if (string.endsWith(VP9_DEFAULT_SUFFIX)) string = string.slice(0, -15);
		return string;
	} else if (codec === "av1") {
		if (!av1CodecInfo) {
			const pictureSize = trackInfo.width * trackInfo.height;
			let level = last(VP9_LEVEL_TABLE).level;
			for (const entry of VP9_LEVEL_TABLE) if (pictureSize <= entry.maxPictureSize) {
				level = entry.level;
				break;
			}
			return `av01.0.${level.toString().padStart(2, "0")}M.08`;
		}
		const profile = av1CodecInfo.profile;
		const level = av1CodecInfo.level.toString().padStart(2, "0");
		const tier = av1CodecInfo.tier ? "H" : "M";
		const bitDepth = av1CodecInfo.bitDepth.toString().padStart(2, "0");
		const monochrome = av1CodecInfo.monochrome ? "1" : "0";
		const chromaSubsampling = 100 * av1CodecInfo.chromaSubsamplingX + 10 * av1CodecInfo.chromaSubsamplingY + 1 * (av1CodecInfo.chromaSubsamplingX && av1CodecInfo.chromaSubsamplingY ? av1CodecInfo.chromaSamplePosition : 0);
		let colorPrimaries;
		let transferCharacteristics;
		let matrixCoefficients;
		let videoFullRangeFlag;
		if (av1CodecInfoHasColorInfo(av1CodecInfo)) {
			colorPrimaries = av1CodecInfo.colourPrimaries;
			transferCharacteristics = av1CodecInfo.transferCharacteristics;
			matrixCoefficients = av1CodecInfo.matrixCoefficients;
			videoFullRangeFlag = av1CodecInfo.videoFullRangeFlag;
		} else {
			colorPrimaries = colorSpace?.primaries ? COLOR_PRIMARIES_MAP[colorSpace.primaries] : 1;
			transferCharacteristics = colorSpace?.transfer ? TRANSFER_CHARACTERISTICS_MAP[colorSpace.transfer] : 1;
			matrixCoefficients = colorSpace?.matrix ? MATRIX_COEFFICIENTS_MAP[colorSpace.matrix] : 1;
			videoFullRangeFlag = colorSpace?.fullRange ? 1 : 0;
		}
		let string = `av01.${profile}.${level}${tier}.${bitDepth}`;
		string += `.${monochrome}.${chromaSubsampling.toString().padStart(3, "0")}`;
		string += `.${colorPrimaries.toString().padStart(2, "0")}`;
		string += `.${transferCharacteristics.toString().padStart(2, "0")}`;
		string += `.${matrixCoefficients.toString().padStart(2, "0")}`;
		string += `.${videoFullRangeFlag}`;
		if (string.endsWith(AV1_DEFAULT_SUFFIX)) string = string.slice(0, -17);
		return string;
	} else if (codec === "prores") return proresFormat ?? "apch";
	else if (codec !== null) assertNever(codec);
	throw new TypeError(`Unhandled codec '${codec}'.`);
};
var extractColorSpace = (info) => {
	switch (info.codec) {
		case "avc":
			{
				let spsData = info.avcCodecInfo?.sequenceParameterSets[0];
				if (!spsData && info.codecDescription) spsData = deserializeAvcDecoderConfigurationRecord(info.codecDescription)?.sequenceParameterSets[0];
				if (spsData) {
					const spsInfo = parseAvcSps(spsData);
					if (spsInfo) return {
						primaries: COLOR_PRIMARIES_MAP_INVERSE[spsInfo.colourPrimaries],
						transfer: TRANSFER_CHARACTERISTICS_MAP_INVERSE[spsInfo.transferCharacteristics],
						matrix: MATRIX_COEFFICIENTS_MAP_INVERSE[spsInfo.matrixCoefficients],
						fullRange: !!spsInfo.fullRangeFlag
					};
				}
			}
			break;
		case "hevc":
			{
				let spsData = info.hevcCodecInfo?.arrays.find((x) => x.nalUnitType === HevcNalUnitType.SPS_NUT)?.nalUnits[0];
				if (!spsData && info.codecDescription) spsData = deserializeHevcDecoderConfigurationRecord(info.codecDescription)?.arrays.find((x) => x.nalUnitType === HevcNalUnitType.SPS_NUT)?.nalUnits[0];
				if (spsData) {
					const spsInfo = parseHevcSps(spsData);
					if (spsInfo) return {
						primaries: COLOR_PRIMARIES_MAP_INVERSE[spsInfo.colourPrimaries],
						transfer: TRANSFER_CHARACTERISTICS_MAP_INVERSE[spsInfo.transferCharacteristics],
						matrix: MATRIX_COEFFICIENTS_MAP_INVERSE[spsInfo.matrixCoefficients],
						fullRange: !!spsInfo.fullRangeFlag
					};
				}
			}
			break;
		case "vp8": break;
		case "vp9":
			if (info.vp9CodecInfo) return {
				primaries: COLOR_PRIMARIES_MAP_INVERSE[info.vp9CodecInfo.colourPrimaries],
				transfer: TRANSFER_CHARACTERISTICS_MAP_INVERSE[info.vp9CodecInfo.transferCharacteristics],
				matrix: MATRIX_COEFFICIENTS_MAP_INVERSE[info.vp9CodecInfo.matrixCoefficients],
				fullRange: !!info.vp9CodecInfo.videoFullRangeFlag
			};
			break;
		case "av1":
			if (info.av1CodecInfo) return {
				primaries: COLOR_PRIMARIES_MAP_INVERSE[info.av1CodecInfo.colourPrimaries],
				transfer: TRANSFER_CHARACTERISTICS_MAP_INVERSE[info.av1CodecInfo.transferCharacteristics],
				matrix: MATRIX_COEFFICIENTS_MAP_INVERSE[info.av1CodecInfo.matrixCoefficients],
				fullRange: !!info.av1CodecInfo.videoFullRangeFlag
			};
			break;
		case "prores": if (info.proresCodecInfo) return {
			primaries: COLOR_PRIMARIES_MAP_INVERSE[info.proresCodecInfo.colourPrimaries],
			transfer: TRANSFER_CHARACTERISTICS_MAP_INVERSE[info.proresCodecInfo.transferCharacteristics],
			matrix: MATRIX_COEFFICIENTS_MAP_INVERSE[info.proresCodecInfo.matrixCoefficients],
			fullRange: info.proresCodecInfo.fullRange
		};
	}
	return {
		primaries: void 0,
		transfer: void 0,
		matrix: void 0,
		fullRange: void 0
	};
};
var buildAudioCodecString = (codec, numberOfChannels, sampleRate) => {
	if (codec === "aac") {
		if (numberOfChannels >= 2 && sampleRate <= 24e3) return "mp4a.40.29";
		if (sampleRate <= 24e3) return "mp4a.40.5";
		return "mp4a.40.2";
	} else if (codec === "mp3") return "mp3";
	else if (codec === "opus") return "opus";
	else if (codec === "vorbis") return "vorbis";
	else if (codec === "flac") return "flac";
	else if (codec === "ac3") return "ac-3";
	else if (codec === "eac3") return "ec-3";
	else if (codec === "dts") return "dtsc";
	else if (PCM_AUDIO_CODECS.includes(codec)) return codec;
	throw new TypeError(`Unhandled codec '${codec}'.`);
};
var extractAudioCodecString = (trackInfo) => {
	const { codec, codecDescription, aacCodecInfo, dtsFormat } = trackInfo;
	if (codec === "aac") {
		if (!aacCodecInfo) throw new TypeError("AAC codec info must be provided.");
		if (aacCodecInfo.isMpeg2) return "mp4a.67";
		else {
			let objectType;
			if (aacCodecInfo.objectType !== null) objectType = aacCodecInfo.objectType;
			else objectType = parseAacAudioSpecificConfig(codecDescription).objectType;
			return `mp4a.40.${objectType}`;
		}
	} else if (codec === "mp3") return "mp3";
	else if (codec === "opus") return "opus";
	else if (codec === "vorbis") return "vorbis";
	else if (codec === "flac") return "flac";
	else if (codec === "ac3") return "ac-3";
	else if (codec === "eac3") return "ec-3";
	else if (codec === "dts") return dtsFormat ?? "dtsc";
	else if (codec && PCM_AUDIO_CODECS.includes(codec)) return codec;
	throw new TypeError(`Unhandled codec '${codec}'.`);
};
var OPUS_SAMPLE_RATE = 48e3;
var PCM_CODEC_REGEX = /^pcm-([usf])(\d+)(be)?$/;
var parsePcmCodec = (codec) => {
	assert(PCM_AUDIO_CODECS.includes(codec));
	if (codec === "ulaw") return {
		dataType: "ulaw",
		sampleSize: 1,
		littleEndian: true,
		silentValue: 255
	};
	else if (codec === "alaw") return {
		dataType: "alaw",
		sampleSize: 1,
		littleEndian: true,
		silentValue: 213
	};
	const match = PCM_CODEC_REGEX.exec(codec);
	assert(match);
	let dataType;
	if (match[1] === "u") dataType = "unsigned";
	else if (match[1] === "s") dataType = "signed";
	else dataType = "float";
	const sampleSize = Number(match[2]) / 8;
	const littleEndian = match[3] !== "be";
	return {
		dataType,
		sampleSize,
		littleEndian,
		silentValue: codec === "pcm-u8" ? 128 : 0
	};
};
var inferCodecFromCodecString = (codecString) => {
	if (codecString.startsWith("avc1") || codecString.startsWith("avc3")) return "avc";
	else if (codecString.startsWith("hev1") || codecString.startsWith("hvc1")) return "hevc";
	else if (codecString === "vp8") return "vp8";
	else if (codecString.startsWith("vp09")) return "vp9";
	else if (codecString.startsWith("av01")) return "av1";
	else if (PRORES_FOURCCS.includes(codecString)) return "prores";
	if (codecString === "mp3" || codecString === "mp4a.69" || codecString === "mp4a.6B" || codecString === "mp4a.6b" || codecString === "mp4a.40.34") return "mp3";
	else if (codecString.startsWith("mp4a.40.") || codecString === "mp4a.67") return "aac";
	else if (codecString === "opus" || codecString === "Opus") return "opus";
	else if (codecString === "vorbis") return "vorbis";
	else if (codecString === "flac") return "flac";
	else if (codecString === "ac-3" || codecString === "ac3") return "ac3";
	else if (codecString === "ec-3" || codecString === "eac3") return "eac3";
	else if (DTS_FOURCCS.includes(codecString)) return "dts";
	else if (codecString === "ulaw") return "ulaw";
	else if (codecString === "alaw") return "alaw";
	else if (PCM_CODEC_REGEX.test(codecString)) return codecString;
	if (codecString === "webvtt") return "webvtt";
	return null;
};
var getVideoEncoderConfigExtension = (codec) => {
	if (codec === "avc") return { avc: { format: "avc" } };
	else if (codec === "hevc") return { hevc: { format: "hevc" } };
	return {};
};
var getAudioEncoderConfigExtension = (codec) => {
	if (codec === "aac") return { aac: { format: "aac" } };
	else if (codec === "opus") return { opus: { format: "opus" } };
	return {};
};
var VALID_VIDEO_CODEC_STRING_PREFIXES = [
	"avc1",
	"avc3",
	"hev1",
	"hvc1",
	"vp8",
	"vp09",
	"av01",
	...PRORES_FOURCCS
];
var AVC_CODEC_STRING_REGEX = /^(avc1|avc3)\.[0-9a-fA-F]{6}$/;
var HEVC_CODEC_STRING_REGEX = /^(hev1|hvc1)\.(?:[ABC]?\d+)\.[0-9a-fA-F]{1,8}\.[LH]\d+(?:\.[0-9a-fA-F]{1,2}){0,6}$/;
var VP9_CODEC_STRING_REGEX = /^vp09(?:\.\d{2}){3}(?:(?:\.\d{2}){5})?$/;
var AV1_CODEC_STRING_REGEX = /^av01\.\d\.\d{2}[MH]\.\d{2}(?:\.\d\.\d{3}\.\d{2}\.\d{2}\.\d{2}\.\d)?$/;
var validateVideoChunkMetadata = (metadata, trackCodec) => {
	if (!metadata) throw new TypeError("Video chunk metadata must be provided.");
	if (typeof metadata !== "object") throw new TypeError("Video chunk metadata must be an object.");
	if (!metadata.decoderConfig) throw new TypeError("Video chunk metadata must include a decoder configuration.");
	if (typeof metadata.decoderConfig !== "object") throw new TypeError("Video chunk metadata decoder configuration must be an object.");
	if (typeof metadata.decoderConfig.codec !== "string") throw new TypeError("Video chunk metadata decoder configuration must specify a codec string.");
	if (!VALID_VIDEO_CODEC_STRING_PREFIXES.some((prefix) => metadata.decoderConfig.codec.startsWith(prefix))) throw new TypeError("Video chunk metadata decoder configuration codec string must be a valid video codec string as specified in the Mediabunny Codec Registry.");
	if (!Number.isInteger(metadata.decoderConfig.codedWidth) || metadata.decoderConfig.codedWidth <= 0) throw new TypeError("Video chunk metadata decoder configuration must specify a valid codedWidth (positive integer).");
	if (!Number.isInteger(metadata.decoderConfig.codedHeight) || metadata.decoderConfig.codedHeight <= 0) throw new TypeError("Video chunk metadata decoder configuration must specify a valid codedHeight (positive integer).");
	if (metadata.decoderConfig.displayAspectWidth !== void 0 && (!Number.isInteger(metadata.decoderConfig.displayAspectWidth) || metadata.decoderConfig.displayAspectWidth <= 0)) throw new TypeError("Video chunk metadata decoder configuration displayAspectWidth, when defined, must be a positive integer.");
	if (metadata.decoderConfig.displayAspectHeight !== void 0 && (!Number.isInteger(metadata.decoderConfig.displayAspectHeight) || metadata.decoderConfig.displayAspectHeight <= 0)) throw new TypeError("Video chunk metadata decoder configuration displayAspectHeight, when defined, must be a positive integer.");
	if (metadata.decoderConfig.displayAspectWidth !== void 0 !== (metadata.decoderConfig.displayAspectHeight !== void 0)) throw new TypeError("Video chunk metadata decoder configuration must specify both displayAspectWidth and displayAspectHeight, or neither.");
	if (metadata.decoderConfig.description !== void 0) {
		if (!isAllowSharedBufferSource(metadata.decoderConfig.description)) throw new TypeError("Video chunk metadata decoder configuration description, when defined, must be an ArrayBuffer or an ArrayBuffer view.");
	}
	if (metadata.decoderConfig.colorSpace !== void 0) {
		const { colorSpace } = metadata.decoderConfig;
		if (typeof colorSpace !== "object") throw new TypeError("Video chunk metadata decoder configuration colorSpace, when provided, must be an object.");
		const primariesValues = Object.keys(COLOR_PRIMARIES_MAP);
		if (colorSpace.primaries != null && !primariesValues.includes(colorSpace.primaries)) throw new TypeError(`Video chunk metadata decoder configuration colorSpace primaries, when defined, must be one of ${primariesValues.join(", ")}.`);
		const transferValues = Object.keys(TRANSFER_CHARACTERISTICS_MAP);
		if (colorSpace.transfer != null && !transferValues.includes(colorSpace.transfer)) throw new TypeError(`Video chunk metadata decoder configuration colorSpace transfer, when defined, must be one of ${transferValues.join(", ")}.`);
		const matrixValues = Object.keys(MATRIX_COEFFICIENTS_MAP);
		if (colorSpace.matrix != null && !matrixValues.includes(colorSpace.matrix)) throw new TypeError(`Video chunk metadata decoder configuration colorSpace matrix, when defined, must be one of ${matrixValues.join(", ")}.`);
		if (colorSpace.fullRange != null && typeof colorSpace.fullRange !== "boolean") throw new TypeError("Video chunk metadata decoder configuration colorSpace fullRange, when defined, must be a boolean.");
	}
	if (metadata.decoderConfig.codec.startsWith("avc1") || metadata.decoderConfig.codec.startsWith("avc3")) {
		if (!AVC_CODEC_STRING_REGEX.test(metadata.decoderConfig.codec)) throw new TypeError("Video chunk metadata decoder configuration codec string for AVC must be a valid AVC codec string as specified in Section 3.4 of RFC 6381.");
	} else if (metadata.decoderConfig.codec.startsWith("hev1") || metadata.decoderConfig.codec.startsWith("hvc1")) {
		if (!HEVC_CODEC_STRING_REGEX.test(metadata.decoderConfig.codec)) throw new TypeError("Video chunk metadata decoder configuration codec string for HEVC must be a valid HEVC codec string as specified in Section E.3 of ISO 14496-15.");
	} else if (metadata.decoderConfig.codec.startsWith("vp8")) {
		if (metadata.decoderConfig.codec !== "vp8") throw new TypeError("Video chunk metadata decoder configuration codec string for VP8 must be \"vp8\".");
	} else if (metadata.decoderConfig.codec.startsWith("vp09")) {
		if (!VP9_CODEC_STRING_REGEX.test(metadata.decoderConfig.codec)) throw new TypeError("Video chunk metadata decoder configuration codec string for VP9 must be a valid VP9 codec string as specified in Section \"Codecs Parameter String\" of https://www.webmproject.org/vp9/mp4/.");
	} else if (metadata.decoderConfig.codec.startsWith("av01")) {
		if (!AV1_CODEC_STRING_REGEX.test(metadata.decoderConfig.codec)) throw new TypeError("Video chunk metadata decoder configuration codec string for AV1 must be a valid AV1 codec string as specified in Section \"Codecs Parameter String\" of https://aomediacodec.github.io/av1-isobmff/.");
	} else if (PRORES_FOURCCS.some((x) => metadata.decoderConfig.codec.startsWith(x))) {
		if (!PRORES_FOURCCS.some((x) => metadata.decoderConfig.codec === x)) throw new TypeError(`Video chunk metadata decoder configuration codec string for ProRes must be one of the valid ProRes four-character codes: ${PRORES_FOURCCS.join(", ")}.`);
	}
	if (trackCodec !== null && inferCodecFromCodecString(metadata.decoderConfig.codec) !== trackCodec) throw new TypeError(`Video chunk metadata decoder configuration codec string '${metadata.decoderConfig.codec}' does not fit to the track codec '${trackCodec}'.`);
};
var VALID_AUDIO_CODEC_STRING_PREFIXES = [
	"mp4a",
	"mp3",
	"opus",
	"vorbis",
	"flac",
	"ulaw",
	"alaw",
	"pcm",
	"ac-3",
	"ec-3",
	"dts"
];
var validateAudioChunkMetadata = (metadata, trackCodec) => {
	if (!metadata) throw new TypeError("Audio chunk metadata must be provided.");
	if (typeof metadata !== "object") throw new TypeError("Audio chunk metadata must be an object.");
	if (!metadata.decoderConfig) throw new TypeError("Audio chunk metadata must include a decoder configuration.");
	if (typeof metadata.decoderConfig !== "object") throw new TypeError("Audio chunk metadata decoder configuration must be an object.");
	if (typeof metadata.decoderConfig.codec !== "string") throw new TypeError("Audio chunk metadata decoder configuration must specify a codec string.");
	if (!VALID_AUDIO_CODEC_STRING_PREFIXES.some((prefix) => metadata.decoderConfig.codec.startsWith(prefix))) throw new TypeError("Audio chunk metadata decoder configuration codec string must be a valid audio codec string as specified in the Mediabunny Codec Registry.");
	if (!Number.isInteger(metadata.decoderConfig.sampleRate) || metadata.decoderConfig.sampleRate <= 0) throw new TypeError("Audio chunk metadata decoder configuration must specify a valid sampleRate (positive integer).");
	if (!Number.isInteger(metadata.decoderConfig.numberOfChannels) || metadata.decoderConfig.numberOfChannels <= 0) throw new TypeError("Audio chunk metadata decoder configuration must specify a valid numberOfChannels (positive integer).");
	if (metadata.decoderConfig.description !== void 0) {
		if (!isAllowSharedBufferSource(metadata.decoderConfig.description)) throw new TypeError("Audio chunk metadata decoder configuration description, when defined, must be an ArrayBuffer or an ArrayBuffer view.");
	}
	if (metadata.decoderConfig.codec.startsWith("mp4a") && metadata.decoderConfig.codec !== "mp4a.69" && metadata.decoderConfig.codec !== "mp4a.6B" && metadata.decoderConfig.codec !== "mp4a.6b") {
		if (![
			"mp4a.40.2",
			"mp4a.40.02",
			"mp4a.40.5",
			"mp4a.40.05",
			"mp4a.40.29",
			"mp4a.67"
		].includes(metadata.decoderConfig.codec)) throw new TypeError("Audio chunk metadata decoder configuration codec string for AAC must be a valid AAC codec string as specified in https://www.w3.org/TR/webcodecs-aac-codec-registration/.");
	} else if (metadata.decoderConfig.codec.startsWith("mp3") || metadata.decoderConfig.codec.startsWith("mp4a")) {
		if (metadata.decoderConfig.codec !== "mp3" && metadata.decoderConfig.codec !== "mp4a.69" && metadata.decoderConfig.codec !== "mp4a.6B" && metadata.decoderConfig.codec !== "mp4a.6b") throw new TypeError("Audio chunk metadata decoder configuration codec string for MP3 must be \"mp3\", \"mp4a.69\" or \"mp4a.6B\".");
	} else if (metadata.decoderConfig.codec.startsWith("opus")) {
		if (metadata.decoderConfig.codec !== "opus") throw new TypeError("Audio chunk metadata decoder configuration codec string for Opus must be \"opus\".");
		if (metadata.decoderConfig.description && metadata.decoderConfig.description.byteLength < 18) throw new TypeError("Audio chunk metadata decoder configuration description, when specified, is expected to be an Identification Header as specified in Section 5.1 of RFC 7845.");
	} else if (metadata.decoderConfig.codec.startsWith("vorbis")) {
		if (metadata.decoderConfig.codec !== "vorbis") throw new TypeError("Audio chunk metadata decoder configuration codec string for Vorbis must be \"vorbis\".");
		if (!metadata.decoderConfig.description) throw new TypeError("Audio chunk metadata decoder configuration for Vorbis must include a description, which is expected to adhere to the format described in https://www.w3.org/TR/webcodecs-vorbis-codec-registration/.");
	} else if (metadata.decoderConfig.codec.startsWith("flac")) {
		if (metadata.decoderConfig.codec !== "flac") throw new TypeError("Audio chunk metadata decoder configuration codec string for FLAC must be \"flac\".");
		if (!metadata.decoderConfig.description || metadata.decoderConfig.description.byteLength < 42) throw new TypeError("Audio chunk metadata decoder configuration for FLAC must include a description, which is expected to adhere to the format described in https://www.w3.org/TR/webcodecs-flac-codec-registration/.");
	} else if (metadata.decoderConfig.codec.startsWith("ac-3") || metadata.decoderConfig.codec.startsWith("ac3")) {
		if (metadata.decoderConfig.codec !== "ac-3") throw new TypeError("Audio chunk metadata decoder configuration codec string for AC-3 must be \"ac-3\".");
	} else if (metadata.decoderConfig.codec.startsWith("ec-3") || metadata.decoderConfig.codec.startsWith("eac3")) {
		if (metadata.decoderConfig.codec !== "ec-3") throw new TypeError("Audio chunk metadata decoder configuration codec string for EC-3 must be \"ec-3\".");
	} else if (metadata.decoderConfig.codec.startsWith("dts")) {
		if (!DTS_FOURCCS.includes(metadata.decoderConfig.codec)) throw new TypeError(`Audio chunk metadata decoder configuration codec string for DTS must be one of the following four-character codes: ${DTS_FOURCCS.join(", ")}.`);
	} else if (metadata.decoderConfig.codec.startsWith("pcm") || metadata.decoderConfig.codec.startsWith("ulaw") || metadata.decoderConfig.codec.startsWith("alaw")) {
		if (!PCM_AUDIO_CODECS.includes(metadata.decoderConfig.codec)) throw new TypeError(`Audio chunk metadata decoder configuration codec string for PCM must be one of the supported PCM codecs (${PCM_AUDIO_CODECS.join(", ")}).`);
	}
	if (trackCodec !== null && inferCodecFromCodecString(metadata.decoderConfig.codec) !== trackCodec) throw new TypeError(`Audio chunk metadata decoder configuration codec string '${metadata.decoderConfig.codec}' does not fit to the track codec '${trackCodec}'.`);
};
var validateSubtitleMetadata = (metadata) => {
	if (!metadata) throw new TypeError("Subtitle metadata must be provided.");
	if (typeof metadata !== "object") throw new TypeError("Subtitle metadata must be an object.");
	if (!metadata.config) throw new TypeError("Subtitle metadata must include a config object.");
	if (typeof metadata.config !== "object") throw new TypeError("Subtitle metadata config must be an object.");
	if (typeof metadata.config.description !== "string") throw new TypeError("Subtitle metadata config description must be a string.");
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/packet.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var PLACEHOLDER_DATA = /* #__PURE__ */ new Uint8Array(0);
/**
* Represents an encoded chunk of media. Mainly used as an expressive wrapper around WebCodecs API's
* [`EncodedVideoChunk`](https://developer.mozilla.org/en-US/docs/Web/API/EncodedVideoChunk) and
* [`EncodedAudioChunk`](https://developer.mozilla.org/en-US/docs/Web/API/EncodedAudioChunk), but can also be used
* standalone.
* @group Packets
* @public
*/
var EncodedPacket = class EncodedPacket {
	/** Creates a new {@link EncodedPacket} from raw bytes and timing information. */
	constructor(data, type, timestamp, duration, sequenceNumber = -1, byteLength, sideData) {
		this.data = data;
		this.type = type;
		this.timestamp = timestamp;
		this.duration = duration;
		this.sequenceNumber = sequenceNumber;
		if (data === PLACEHOLDER_DATA && byteLength === void 0) throw new Error("Internal error: byteLength must be explicitly provided when constructing metadata-only packets.");
		if (byteLength === void 0) byteLength = data.byteLength;
		if (!(data instanceof Uint8Array)) throw new TypeError("data must be a Uint8Array.");
		if (type !== "key" && type !== "delta") throw new TypeError("type must be either \"key\" or \"delta\".");
		if (!Number.isFinite(timestamp)) throw new TypeError("timestamp must be a number.");
		if (!Number.isFinite(duration) || duration < 0) throw new TypeError("duration must be a non-negative number.");
		if (!Number.isFinite(sequenceNumber)) throw new TypeError("sequenceNumber must be a number.");
		if (!Number.isInteger(byteLength) || byteLength < 0) throw new TypeError("byteLength must be a non-negative integer.");
		if (sideData !== void 0 && (typeof sideData !== "object" || !sideData)) throw new TypeError("sideData, when provided, must be an object.");
		if (sideData?.alpha !== void 0 && !(sideData.alpha instanceof Uint8Array)) throw new TypeError("sideData.alpha, when provided, must be a Uint8Array.");
		if (sideData?.alphaByteLength !== void 0 && (!Number.isInteger(sideData.alphaByteLength) || sideData.alphaByteLength < 0)) throw new TypeError("sideData.alphaByteLength, when provided, must be a non-negative integer.");
		this.byteLength = byteLength;
		this.sideData = sideData ?? {};
		if (this.sideData.alpha && this.sideData.alphaByteLength === void 0) this.sideData.alphaByteLength = this.sideData.alpha.byteLength;
	}
	/**
	* If this packet is a metadata-only packet. Metadata-only packets don't contain their packet data. They are the
	* result of retrieving packets with {@link PacketRetrievalOptions.metadataOnly} set to `true`.
	*/
	get isMetadataOnly() {
		return this.data === PLACEHOLDER_DATA;
	}
	/** The timestamp of this packet in microseconds. */
	get microsecondTimestamp() {
		return Math.trunc(SECOND_TO_MICROSECOND_FACTOR * this.timestamp);
	}
	/** The duration of this packet in microseconds. */
	get microsecondDuration() {
		return Math.trunc(SECOND_TO_MICROSECOND_FACTOR * this.duration);
	}
	/** Converts this packet to an
	* [`EncodedVideoChunk`](https://developer.mozilla.org/en-US/docs/Web/API/EncodedVideoChunk) for use with the
	* WebCodecs API. */
	toEncodedVideoChunk() {
		if (this.isMetadataOnly) throw new TypeError("Metadata-only packets cannot be converted to a video chunk.");
		if (typeof EncodedVideoChunk === "undefined") throw new Error("EncodedVideoChunk is not available in this environment.");
		return new EncodedVideoChunk({
			data: this.data,
			type: this.type,
			timestamp: this.microsecondTimestamp,
			duration: this.microsecondDuration
		});
	}
	/**
	* Converts this packet to an
	* [`EncodedVideoChunk`](https://developer.mozilla.org/en-US/docs/Web/API/EncodedVideoChunk) for use with the
	* WebCodecs API, using the alpha side data instead of the color data. Throws if no alpha side data is defined.
	*/
	alphaToEncodedVideoChunk(type = this.type) {
		if (!this.sideData.alpha) throw new TypeError("This packet does not contain alpha side data.");
		if (this.isMetadataOnly) throw new TypeError("Metadata-only packets cannot be converted to a video chunk.");
		if (typeof EncodedVideoChunk === "undefined") throw new Error("EncodedVideoChunk is not available in this environment.");
		return new EncodedVideoChunk({
			data: this.sideData.alpha,
			type,
			timestamp: this.microsecondTimestamp,
			duration: this.microsecondDuration
		});
	}
	/** Converts this packet to an
	* [`EncodedAudioChunk`](https://developer.mozilla.org/en-US/docs/Web/API/EncodedAudioChunk) for use with the
	* WebCodecs API. */
	toEncodedAudioChunk() {
		if (this.isMetadataOnly) throw new TypeError("Metadata-only packets cannot be converted to an audio chunk.");
		if (typeof EncodedAudioChunk === "undefined") throw new Error("EncodedAudioChunk is not available in this environment.");
		return new EncodedAudioChunk({
			data: this.data,
			type: this.type,
			timestamp: this.microsecondTimestamp,
			duration: this.microsecondDuration
		});
	}
	/**
	* Creates an {@link EncodedPacket} from an
	* [`EncodedVideoChunk`](https://developer.mozilla.org/en-US/docs/Web/API/EncodedVideoChunk) or
	* [`EncodedAudioChunk`](https://developer.mozilla.org/en-US/docs/Web/API/EncodedAudioChunk). This method is useful
	* for converting chunks from the WebCodecs API to `EncodedPacket` instances.
	*/
	static fromEncodedChunk(chunk, sideData) {
		if (!(chunk instanceof EncodedVideoChunk || chunk instanceof EncodedAudioChunk)) throw new TypeError("chunk must be an EncodedVideoChunk or EncodedAudioChunk.");
		const data = new Uint8Array(chunk.byteLength);
		chunk.copyTo(data);
		return new EncodedPacket(data, chunk.type, chunk.timestamp / 1e6, (chunk.duration ?? 0) / 1e6, void 0, void 0, sideData);
	}
	/** Clones this packet while optionally modifying the new packet's data. */
	clone(options) {
		if (options !== void 0 && (typeof options !== "object" || options === null)) throw new TypeError("options, when provided, must be an object.");
		if (options?.data !== void 0 && !(options.data instanceof Uint8Array)) throw new TypeError("options.data, when provided, must be a Uint8Array.");
		if (options?.type !== void 0 && options.type !== "key" && options.type !== "delta") throw new TypeError("options.type, when provided, must be either \"key\" or \"delta\".");
		if (options?.timestamp !== void 0 && !Number.isFinite(options.timestamp)) throw new TypeError("options.timestamp, when provided, must be a number.");
		if (options?.duration !== void 0 && !Number.isFinite(options.duration)) throw new TypeError("options.duration, when provided, must be a number.");
		if (options?.sequenceNumber !== void 0 && !Number.isFinite(options.sequenceNumber)) throw new TypeError("options.sequenceNumber, when provided, must be a number.");
		if (options?.sideData !== void 0 && (typeof options.sideData !== "object" || options.sideData === null)) throw new TypeError("options.sideData, when provided, must be an object.");
		return new EncodedPacket(options?.data ?? this.data, options?.type ?? this.type, options?.timestamp ?? this.timestamp, options?.duration ?? this.duration, options?.sequenceNumber ?? this.sequenceNumber, this.byteLength, options?.sideData ?? this.sideData);
	}
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/sample.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var __addDisposableResource = function(env, value, async) {
	if (value !== null && value !== void 0) {
		if (typeof value !== "object" && typeof value !== "function") throw new TypeError("Object expected.");
		var dispose, inner;
		if (async) {
			if (!Symbol.asyncDispose) throw new TypeError("Symbol.asyncDispose is not defined.");
			dispose = value[Symbol.asyncDispose];
		}
		if (dispose === void 0) {
			if (!Symbol.dispose) throw new TypeError("Symbol.dispose is not defined.");
			dispose = value[Symbol.dispose];
			if (async) inner = dispose;
		}
		if (typeof dispose !== "function") throw new TypeError("Object not disposable.");
		if (inner) dispose = function() {
			try {
				inner.call(this);
			} catch (e) {
				return Promise.reject(e);
			}
		};
		env.stack.push({
			value,
			dispose,
			async
		});
	} else if (async) env.stack.push({ async: true });
	return value;
};
var __disposeResources = (function(SuppressedError) {
	return function(env) {
		function fail(e) {
			env.error = env.hasError ? new SuppressedError(e, env.error, "An error was suppressed during disposal.") : e;
			env.hasError = true;
		}
		var r, s = 0;
		function next() {
			while (r = env.stack.pop()) try {
				if (!r.async && s === 1) return s = 0, env.stack.push(r), Promise.resolve().then(next);
				if (r.dispose) {
					var result = r.dispose.call(r.value);
					if (r.async) return s |= 2, Promise.resolve(result).then(next, function(e) {
						fail(e);
						return next();
					});
				} else s |= 1;
			} catch (e) {
				fail(e);
			}
			if (s === 1) return env.hasError ? Promise.reject(env.error) : Promise.resolve();
			if (env.hasError) throw env.error;
		}
		return next();
	};
})(typeof SuppressedError === "function" ? SuppressedError : function(error, suppressed, message) {
	var e = new Error(message);
	return e.name = "SuppressedError", e.error = error, e.suppressed = suppressed, e;
});
polyfillSymbolDispose();
var lastVideoGcErrorLog = -Infinity;
var lastAudioGcErrorLog = -Infinity;
var finalizationRegistry = null;
if (typeof FinalizationRegistry !== "undefined") finalizationRegistry = new FinalizationRegistry((value) => {
	const now = performance.now();
	if (value.type === "video") {
		if (now - lastVideoGcErrorLog >= 1e3) {
			Logging._error("A VideoSample was garbage collected without first being closed. For proper resource management, make sure to call close() on all your VideoSamples as soon as you're done using them.");
			lastVideoGcErrorLog = now;
		}
		if (typeof VideoFrame !== "undefined" && value.data instanceof VideoFrame) value.data.close();
	} else {
		if (now - lastAudioGcErrorLog >= 1e3) {
			Logging._error("An AudioSample was garbage collected without first being closed. For proper resource management, make sure to call close() on all your AudioSamples as soon as you're done using them.");
			lastAudioGcErrorLog = now;
		}
		if (typeof AudioData !== "undefined" && value.data instanceof AudioData) value.data.close();
	}
});
/**
* Abstract base class for custom video sample resources. Implement this class to provide custom backing
* for VideoSample instances.
* @group Samples
* @public
*/
var VideoSampleResource = class {
	constructor() {
		/** @internal */
		this._referenceCount = 0;
		/** @internal */
		this._lastAllocationBuffer = null;
	}
};
/**
* The list of {@link VideoSample} pixel formats.
* @group Samples
* @public
*/
var VIDEO_SAMPLE_PIXEL_FORMATS = [
	"I420",
	"I420P10",
	"I420P12",
	"I420A",
	"I420AP10",
	"I420AP12",
	"I422",
	"I422P10",
	"I422P12",
	"I422A",
	"I422AP10",
	"I422AP12",
	"I444",
	"I444P10",
	"I444P12",
	"I444A",
	"I444AP10",
	"I444AP12",
	"NV12",
	"RGBA",
	"RGBX",
	"BGRA",
	"BGRX"
];
var VIDEO_SAMPLE_PIXEL_FORMATS_SET = new Set(VIDEO_SAMPLE_PIXEL_FORMATS);
/**
* Represents a raw, unencoded video sample (frame). Mainly used as an expressive wrapper around WebCodecs API's
* [`VideoFrame`](https://developer.mozilla.org/en-US/docs/Web/API/VideoFrame), but can also be used standalone.
* @group Samples
* @public
*/
var VideoSample = class VideoSample {
	/** The width of the frame in pixels. */
	get codedWidth() {
		return this.visibleRect.width;
	}
	/** The height of the frame in pixels. */
	get codedHeight() {
		return this.visibleRect.height;
	}
	/** The display width of the frame in pixels, after aspect ratio adjustment, rotation and flip. */
	get displayWidth() {
		return this.rotation % 180 === 0 ? this.squarePixelWidth : this.squarePixelHeight;
	}
	/** The display height of the frame in pixels, after aspect ratio adjustment, rotation and flip. */
	get displayHeight() {
		return this.rotation % 180 === 0 ? this.squarePixelHeight : this.squarePixelWidth;
	}
	/** The presentation timestamp of the frame in microseconds. */
	get microsecondTimestamp() {
		return Math.trunc(SECOND_TO_MICROSECOND_FACTOR * this.timestamp);
	}
	/** The duration of the frame in microseconds. */
	get microsecondDuration() {
		return Math.trunc(SECOND_TO_MICROSECOND_FACTOR * this.duration);
	}
	/**
	* Whether this sample uses a pixel format that can hold transparency data. Note that this doesn't necessarily mean
	* that the sample is transparent.
	*/
	get hasAlpha() {
		return this.format && this.format.includes("A");
	}
	constructor(data, init) {
		/** @internal */
		this._closed = false;
		if (data instanceof ArrayBuffer || typeof SharedArrayBuffer !== "undefined" && data instanceof SharedArrayBuffer || ArrayBuffer.isView(data)) {
			if (!init || typeof init !== "object") throw new TypeError("init must be an object.");
			if (init.format === void 0 || !VIDEO_SAMPLE_PIXEL_FORMATS_SET.has(init.format)) throw new TypeError("init.format must be one of: " + VIDEO_SAMPLE_PIXEL_FORMATS.join(", "));
			if (!Number.isInteger(init.codedWidth) || init.codedWidth <= 0) throw new TypeError("init.codedWidth must be a positive integer.");
			if (!Number.isInteger(init.codedHeight) || init.codedHeight <= 0) throw new TypeError("init.codedHeight must be a positive integer.");
			if (init.rotation !== void 0 && ![
				0,
				90,
				180,
				270
			].includes(init.rotation)) throw new TypeError("init.rotation, when provided, must be 0, 90, 180, or 270.");
			if (init.flip !== void 0 && typeof init.flip !== "boolean") throw new TypeError("init.flip, when provided, must be a boolean.");
			if (!Number.isFinite(init.timestamp)) throw new TypeError("init.timestamp must be a number.");
			if (init.duration !== void 0 && (!Number.isFinite(init.duration) || init.duration < 0)) throw new TypeError("init.duration, when provided, must be a non-negative number.");
			if (init.layout !== void 0) {
				if (!Array.isArray(init.layout)) throw new TypeError("init.layout, when provided, must be an array.");
				for (const plane of init.layout) {
					if (!plane || typeof plane !== "object" || Array.isArray(plane)) throw new TypeError("Each entry in init.layout must be an object.");
					if (!Number.isInteger(plane.offset) || plane.offset < 0) throw new TypeError("plane.offset must be a non-negative integer.");
					if (!Number.isInteger(plane.stride) || plane.stride < 0) throw new TypeError("plane.stride must be a non-negative integer.");
				}
			}
			if (init.visibleRect !== void 0) validateRectangle(init.visibleRect, "init.visibleRect");
			if (init.displayWidth !== void 0 && (!Number.isInteger(init.displayWidth) || init.displayWidth <= 0)) throw new TypeError("init.displayWidth, when provided, must be a positive integer.");
			if (init.displayHeight !== void 0 && (!Number.isInteger(init.displayHeight) || init.displayHeight <= 0)) throw new TypeError("init.displayHeight, when provided, must be a positive integer.");
			if (init.displayWidth !== void 0 !== (init.displayHeight !== void 0)) throw new TypeError("init.displayWidth and init.displayHeight must be either both provided or both omitted.");
			this.format = init.format;
			this.rotation = init.rotation ?? 0;
			this.flip = init.flip ?? false;
			this.timestamp = init.timestamp;
			this.duration = init.duration ?? 0;
			const layout = init.layout ?? createDefaultPlaneLayout(init.format, init.codedWidth, init.codedHeight);
			let colorSpaceInit = init.colorSpace ?? null;
			if (colorSpaceInit === null) {
				if (this.format === "RGBA" || this.format === "RGBX" || this.format === "BGRA" || this.format === "BGRX") colorSpaceInit = {
					primaries: "bt709",
					transfer: "iec61966-2-1",
					matrix: "rgb",
					fullRange: true
				};
				else colorSpaceInit = {
					primaries: "bt709",
					transfer: "bt709",
					matrix: "bt709",
					fullRange: false
				};
			}
			this.visibleRect = {
				left: init.visibleRect?.left ?? 0,
				top: init.visibleRect?.top ?? 0,
				width: init.visibleRect?.width ?? init.codedWidth,
				height: init.visibleRect?.height ?? init.codedHeight
			};
			if (init.displayWidth !== void 0) {
				this.squarePixelWidth = this.rotation % 180 === 0 ? init.displayWidth : init.displayHeight;
				this.squarePixelHeight = this.rotation % 180 === 0 ? init.displayHeight : init.displayWidth;
			} else {
				this.squarePixelWidth = this.visibleRect.width;
				this.squarePixelHeight = this.visibleRect.height;
			}
			this._data = init._doNotCopy ? toUint8Array(data) : toUint8Array(data).slice();
			this._layout = layout;
			this.colorSpace = new VideoSampleColorSpace(colorSpaceInit);
		} else if (typeof VideoFrame !== "undefined" && data instanceof VideoFrame) {
			if (init?.rotation !== void 0 && ![
				0,
				90,
				180,
				270
			].includes(init.rotation)) throw new TypeError("init.rotation, when provided, must be 0, 90, 180, or 270.");
			if (init?.flip !== void 0 && typeof init.flip !== "boolean") throw new TypeError("init.flip, when provided, must be a boolean.");
			if (init?.timestamp !== void 0 && !Number.isFinite(init?.timestamp)) throw new TypeError("init.timestamp, when provided, must be a number.");
			if (init?.duration !== void 0 && (!Number.isFinite(init.duration) || init.duration < 0)) throw new TypeError("init.duration, when provided, must be a non-negative number.");
			if (init?.visibleRect !== void 0) validateRectangle(init.visibleRect, "init.visibleRect");
			this._data = data;
			this._layout = null;
			this.format = data.format;
			this.visibleRect = {
				left: data.visibleRect?.x ?? 0,
				top: data.visibleRect?.y ?? 0,
				width: data.visibleRect?.width ?? data.codedWidth,
				height: data.visibleRect?.height ?? data.codedHeight
			};
			this.rotation = init?.rotation ?? 0;
			this.flip = init?.flip ?? false;
			this.squarePixelWidth = data.displayWidth;
			this.squarePixelHeight = data.displayHeight;
			this.timestamp = init?.timestamp ?? data.timestamp / 1e6;
			this.duration = init?.duration ?? (data.duration ?? 0) / 1e6;
			this.colorSpace = new VideoSampleColorSpace(data.colorSpace);
		} else if (typeof HTMLImageElement !== "undefined" && data instanceof HTMLImageElement || typeof SVGImageElement !== "undefined" && data instanceof SVGImageElement || typeof ImageBitmap !== "undefined" && data instanceof ImageBitmap || typeof HTMLVideoElement !== "undefined" && data instanceof HTMLVideoElement || typeof HTMLCanvasElement !== "undefined" && data instanceof HTMLCanvasElement || typeof OffscreenCanvas !== "undefined" && data instanceof OffscreenCanvas) {
			if (!init || typeof init !== "object") throw new TypeError("init must be an object.");
			if (init.rotation !== void 0 && ![
				0,
				90,
				180,
				270
			].includes(init.rotation)) throw new TypeError("init.rotation, when provided, must be 0, 90, 180, or 270.");
			if (init.flip !== void 0 && typeof init.flip !== "boolean") throw new TypeError("init.flip, when provided, must be a boolean.");
			if (!Number.isFinite(init.timestamp)) throw new TypeError("init.timestamp must be a number.");
			if (init.duration !== void 0 && (!Number.isFinite(init.duration) || init.duration < 0)) throw new TypeError("init.duration, when provided, must be a non-negative number.");
			if (init.visibleRect !== void 0) validateRectangle(init.visibleRect, "init.visibleRect");
			if (typeof VideoFrame !== "undefined") return new VideoSample(new VideoFrame(data, {
				timestamp: Math.trunc(init.timestamp * SECOND_TO_MICROSECOND_FACTOR),
				duration: Math.trunc((init.duration ?? 0) * SECOND_TO_MICROSECOND_FACTOR) || void 0,
				visibleRect: init.visibleRect && {
					x: init.visibleRect.left,
					y: init.visibleRect.top,
					width: init.visibleRect.width,
					height: init.visibleRect.height
				}
			}), init);
			let width = 0;
			let height = 0;
			if ("naturalWidth" in data) {
				width = data.naturalWidth;
				height = data.naturalHeight;
			} else if ("videoWidth" in data) {
				width = data.videoWidth;
				height = data.videoHeight;
			} else if ("width" in data) {
				width = Number(data.width);
				height = Number(data.height);
			}
			if (!width || !height) throw new TypeError("Could not determine dimensions.");
			const visibleRect = init.visibleRect ?? {
				left: 0,
				top: 0,
				width,
				height
			};
			const canvas = new OffscreenCanvas(visibleRect.width, visibleRect.height);
			const context = canvas.getContext("2d", {
				alpha: isFirefox(),
				willReadFrequently: true
			});
			if (!context) throw new Error("OffscreenCanvas must have support for the '2d' context in order to create a VideoSample from this data.");
			context.drawImage(data, -visibleRect.left, -visibleRect.top);
			this._data = canvas;
			this._layout = null;
			this.format = "RGBX";
			this.visibleRect = {
				left: 0,
				top: 0,
				width: visibleRect.width,
				height: visibleRect.height
			};
			this.squarePixelWidth = visibleRect.width;
			this.squarePixelHeight = visibleRect.height;
			this.rotation = init.rotation ?? 0;
			this.flip = init.flip ?? false;
			this.timestamp = init.timestamp;
			this.duration = init.duration ?? 0;
			this.colorSpace = new VideoSampleColorSpace({
				matrix: "rgb",
				primaries: "bt709",
				transfer: "iec61966-2-1",
				fullRange: true
			});
		} else if (data instanceof VideoSampleResource) {
			if (!init || typeof init !== "object") throw new TypeError("init must be an object.");
			if (init.rotation !== void 0 && ![
				0,
				90,
				180,
				270
			].includes(init.rotation)) throw new TypeError("init.rotation, when provided, must be 0, 90, 180, or 270.");
			if (init.flip !== void 0 && typeof init.flip !== "boolean") throw new TypeError("init.flip, when provided, must be a boolean.");
			if (!Number.isFinite(init.timestamp)) throw new TypeError("init.timestamp must be a number.");
			if (init.duration !== void 0 && (!Number.isFinite(init.duration) || init.duration < 0)) throw new TypeError("init.duration, when provided, must be a non-negative number.");
			this._data = data;
			data._referenceCount++;
			this.format = data.getFormat();
			if (this.format !== null && !VIDEO_SAMPLE_PIXEL_FORMATS.includes(this.format)) throw new TypeError("getFormat() must return a VideoSamplePixelFormat or null.");
			this.visibleRect = {
				left: 0,
				top: 0,
				width: data.getCodedWidth(),
				height: data.getCodedHeight()
			};
			if (!Number.isInteger(this.visibleRect.width) || this.visibleRect.width <= 0) throw new TypeError("getCodedWidth() must return a positive integer.");
			if (!Number.isInteger(this.visibleRect.height) || this.visibleRect.height <= 0) throw new TypeError("getCodedHeight() must return a positive integer.");
			this.squarePixelWidth = data.getSquarePixelWidth();
			if (!Number.isInteger(this.squarePixelWidth) || this.squarePixelWidth <= 0) throw new TypeError("getSquarePixelWidth() must return a positive integer.");
			this.squarePixelHeight = data.getSquarePixelHeight();
			if (!Number.isInteger(this.squarePixelHeight) || this.squarePixelHeight <= 0) throw new TypeError("getSquarePixelHeight() must return a positive integer.");
			this.rotation = init.rotation ?? 0;
			this.flip = init.flip ?? false;
			this.timestamp = init.timestamp;
			this.duration = init.duration ?? 0;
			this.colorSpace = data.getColorSpace();
		} else throw new TypeError("Invalid data type: Must be a BufferSource, CanvasImageSource, or VideoSampleResource.");
		this.encodeOptions = init?.encodeOptions ?? {};
		this.pixelAspectRatio = simplifyRational({
			num: this.squarePixelWidth * this.codedHeight,
			den: this.squarePixelHeight * this.codedWidth
		});
		finalizationRegistry?.register(this, {
			type: "video",
			data: this._data
		}, this);
	}
	/** Clones this video sample. */
	clone() {
		if (this._closed) throw new Error("VideoSample is closed.");
		assert(this._data !== null);
		if (this._data instanceof VideoSampleResource) return new VideoSample(this._data, {
			timestamp: this.timestamp,
			duration: this.duration,
			rotation: this.rotation,
			flip: this.flip,
			encodeOptions: this.encodeOptions
		});
		else if (isVideoFrame(this._data)) return new VideoSample(this._data.clone(), {
			timestamp: this.timestamp,
			duration: this.duration,
			rotation: this.rotation,
			flip: this.flip,
			encodeOptions: this.encodeOptions
		});
		else if (this._data instanceof Uint8Array) {
			assert(this._layout);
			return new VideoSample(this._data, {
				format: this.format,
				layout: this._layout,
				codedWidth: this.codedWidth,
				codedHeight: this.codedHeight,
				timestamp: this.timestamp,
				duration: this.duration,
				colorSpace: this.colorSpace,
				rotation: this.rotation,
				flip: this.flip,
				visibleRect: this.visibleRect,
				displayWidth: this.displayWidth,
				displayHeight: this.displayHeight,
				encodeOptions: this.encodeOptions,
				_doNotCopy: true
			});
		} else return new VideoSample(this._data, {
			format: this.format,
			codedWidth: this.codedWidth,
			codedHeight: this.codedHeight,
			timestamp: this.timestamp,
			duration: this.duration,
			colorSpace: this.colorSpace,
			rotation: this.rotation,
			flip: this.flip,
			visibleRect: this.visibleRect,
			displayWidth: this.displayWidth,
			displayHeight: this.displayHeight,
			encodeOptions: this.encodeOptions
		});
	}
	/**
	* Closes this video sample, releasing held resources. Video samples should be closed as soon as they are not
	* needed anymore.
	*/
	close() {
		if (this._closed) return;
		finalizationRegistry?.unregister(this);
		if (this._data instanceof VideoSampleResource) {
			this._data._referenceCount--;
			if (this._data._referenceCount === 0) this._data.close();
		} else if (isVideoFrame(this._data)) this._data.close();
		else this._data = null;
		this._closed = true;
	}
	/**
	* Returns the number of bytes required to hold this video sample's pixel data.
	*/
	allocationSize(options = {}) {
		validateVideoFrameCopyToOptions(options);
		if (this._closed) throw new Error("VideoSample is closed.");
		if ((options.format ?? this.format) == null) throw new Error("Cannot get allocation size when format is null.");
		if (isVideoFrame(this._data)) return this._data.allocationSize(options);
		return ParseVideoFrameCopyToOptions(this, options).allocationSize;
	}
	/**
	* Copies this video sample's pixel data to an ArrayBuffer or ArrayBufferView.
	* @returns The byte layout of the planes of the copied data.
	*/
	async copyTo(destination, options = {}) {
		if (!isAllowSharedBufferSource(destination)) throw new TypeError("destination must be an ArrayBuffer or an ArrayBuffer view.");
		validateVideoFrameCopyToOptions(options);
		if (this._closed) throw new Error("VideoSample is closed.");
		if ((options.format ?? this.format) == null) throw new Error("Cannot copy video sample data when format is null.");
		assert(this._data !== null);
		if (isVideoFrame(this._data)) return this._data.copyTo(destination, options);
		if (options.format && ![
			"RGBA",
			"RGBX",
			"BGRA",
			"BGRX"
		].includes(this.format) && [
			"RGBA",
			"RGBX",
			"BGRA",
			"BGRX"
		].includes(options.format)) {
			if (this._data instanceof VideoSampleResource) {
				const env_1 = {
					stack: [],
					error: void 0,
					hasError: false
				};
				try {
					const rgbSample = __addDisposableResource(env_1, await this._data.toRgbSample({
						timestamp: this.timestamp,
						duration: this.duration,
						rotation: this.rotation,
						flip: this.flip
					}, options.colorSpace ?? "srgb"), false);
					if (!(rgbSample instanceof VideoSample)) throw new TypeError("toRgbSample() must return a VideoSample.");
					if (![
						"RGBA",
						"RGBX",
						"BGRA",
						"BGRX"
					].includes(rgbSample.format)) throw new Error(`Sample returned by toRgbSample was expected to have an RGB format, got '${rgbSample.format}' instead.`);
					return await rgbSample.copyTo(destination, options);
				} catch (e_1) {
					env_1.error = e_1;
					env_1.hasError = true;
				} finally {
					__disposeResources(env_1);
				}
			} else {
				if (typeof VideoFrame === "undefined") throw new Error("For this sample, converting from a non-RGB to an RGB format requires VideoFrame to be defined.");
				const tempFrame = this.toVideoFrame();
				const result = await tempFrame.copyTo(destination, options);
				tempFrame.close();
				return result;
			}
		}
		const combinedLayout = ParseVideoFrameCopyToOptions(this, options);
		assert(this.format);
		const destBytes = toUint8Array(destination);
		if (destBytes.byteLength < combinedLayout.allocationSize) throw new TypeError(`Destination buffer too small. Required: ${combinedLayout.allocationSize}, Available: ${destBytes.byteLength}`);
		const planeConfigs = getPlaneConfigs(this.format);
		let dataPlanes;
		if (this._data instanceof VideoSampleResource) {
			let result = this._data.getDataPlanes();
			if (isThenable(result)) result = await result;
			if (!Array.isArray(result) || result.some((x) => !(x.data instanceof Uint8Array) || !Number.isInteger(x.stride) || x.stride < 0)) throw new TypeError("getDataPlanes() must return an array of objects with a Uint8Array \"data\" property and a non-negative integer \"stride\" property.");
			dataPlanes = result;
		} else if (this._data instanceof Uint8Array) {
			assert(this._layout);
			assert(this._layout.length === planeConfigs.length);
			dataPlanes = this._layout.map((planeLayout, i) => {
				const height = Math.ceil(this.codedHeight / planeConfigs[i].heightDivisor);
				return {
					data: this._data.subarray(planeLayout.offset, planeLayout.offset + planeLayout.stride * height),
					stride: planeLayout.stride
				};
			});
		} else {
			const context = this._data.getContext("2d");
			assert(context);
			dataPlanes = [{
				data: toUint8Array(context.getImageData(0, 0, this.codedWidth, this.codedHeight).data),
				stride: 4 * this.codedWidth
			}];
		}
		const planeLayouts = [];
		const numPlanes = planeConfigs.length;
		for (let planeIndex = 0; planeIndex < numPlanes; planeIndex++) {
			const computedLayout = combinedLayout.computedLayouts[planeIndex];
			const sourceStride = dataPlanes[planeIndex].stride;
			const sourceData = dataPlanes[planeIndex].data;
			let sourceOffset = computedLayout.sourceTop * sourceStride;
			sourceOffset += computedLayout.sourceLeftBytes;
			let destinationOffset = computedLayout.destinationOffset;
			const rowBytes = computedLayout.sourceWidthBytes;
			const layout = {
				offset: destinationOffset,
				stride: computedLayout.destinationStride
			};
			for (let row = 0; row < computedLayout.sourceHeight; row++) {
				if (sourceOffset + rowBytes > sourceData.byteLength) throw new Error(`Source buffer OOB read.`);
				if (destinationOffset + rowBytes > destBytes.byteLength) throw new Error(`Destination buffer OOB write.`);
				const srcSub = sourceData.subarray(sourceOffset, sourceOffset + rowBytes);
				destBytes.set(srcSub, destinationOffset);
				sourceOffset += sourceStride;
				destinationOffset += computedLayout.destinationStride;
			}
			planeLayouts.push(layout);
		}
		if (options.format !== void 0) {
			const needsRgbConversion = this.format.startsWith("RGB") !== options.format.startsWith("RGB");
			const needsAlphaConversion = this.format.includes("X") && options.format.includes("A");
			if (needsRgbConversion || needsAlphaConversion) for (let i = 0; i < combinedLayout.allocationSize; i += 4) {
				if (needsRgbConversion) {
					const r = destBytes[i];
					const b = destBytes[i + 2];
					destBytes[i] = b;
					destBytes[i + 2] = r;
				}
				if (needsAlphaConversion) destBytes[i + 3] = 255;
			}
		}
		return planeLayouts;
	}
	/**
	* Converts this video sample to a VideoFrame for use with the WebCodecs API. The VideoFrame returned by this
	* method *must* be closed separately from this video sample.
	*/
	toVideoFrame() {
		if (this._closed) throw new Error("VideoSample is closed.");
		assert(this._data !== null);
		if (this._data instanceof VideoSampleResource) {
			if (this.format === null) throw new Error("Cannot convert a VideoSampleResource-backed VideoSample to VideoFrame if format is null.");
			const planes = this._data.getDataPlanes();
			if (isThenable(planes)) throw new Error("Cannot convert a VideoSampleResource-backed VideoSample to VideoFrame if getDataPlanes() returns a promise.");
			const size = planes.reduce((a, b) => a + b.data.byteLength, 0);
			const buffer = new Uint8Array(size);
			let offset = 0;
			const offsets = [];
			for (const plane of planes) {
				buffer.set(plane.data, offset);
				offsets.push(offset);
				offset += plane.data.byteLength;
			}
			return new VideoFrame(buffer, {
				format: this.format,
				layout: planes.map((x, i) => ({
					offset: offsets[i],
					stride: x.stride
				})),
				codedWidth: this.codedWidth,
				codedHeight: this.codedHeight,
				timestamp: this.microsecondTimestamp,
				duration: this.microsecondDuration,
				colorSpace: this.colorSpace,
				visibleRect: this.visibleRect,
				displayWidth: this.squarePixelWidth,
				displayHeight: this.squarePixelHeight
			});
		} else if (isVideoFrame(this._data)) return new VideoFrame(this._data, {
			timestamp: this.microsecondTimestamp,
			duration: this.microsecondDuration || void 0
		});
		else if (this._data instanceof Uint8Array) {
			assert(this._layout);
			return new VideoFrame(this._data, {
				format: this.format,
				codedWidth: this.codedWidth,
				codedHeight: this.codedHeight,
				layout: this._layout,
				timestamp: this.microsecondTimestamp,
				duration: this.microsecondDuration || void 0,
				colorSpace: this.colorSpace,
				visibleRect: this.visibleRect,
				displayWidth: this.squarePixelWidth,
				displayHeight: this.squarePixelHeight
			});
		} else return new VideoFrame(this._data, {
			timestamp: this.microsecondTimestamp,
			duration: this.microsecondDuration || void 0
		});
	}
	draw(context, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8) {
		let sx = 0;
		let sy = 0;
		let sWidth = this.displayWidth;
		let sHeight = this.displayHeight;
		let dx = 0;
		let dy = 0;
		let dWidth = this.displayWidth;
		let dHeight = this.displayHeight;
		if (arg5 !== void 0) {
			sx = arg1;
			sy = arg2;
			sWidth = arg3;
			sHeight = arg4;
			dx = arg5;
			dy = arg6;
			if (arg7 !== void 0) {
				dWidth = arg7;
				dHeight = arg8;
			} else {
				dWidth = sWidth;
				dHeight = sHeight;
			}
		} else {
			dx = arg1;
			dy = arg2;
			if (arg3 !== void 0) {
				dWidth = arg3;
				dHeight = arg4;
			}
		}
		if (!(typeof CanvasRenderingContext2D !== "undefined" && context instanceof CanvasRenderingContext2D || typeof OffscreenCanvasRenderingContext2D !== "undefined" && context instanceof OffscreenCanvasRenderingContext2D)) throw new TypeError("context must be a CanvasRenderingContext2D or OffscreenCanvasRenderingContext2D.");
		if (!Number.isFinite(sx)) throw new TypeError("sx must be a number.");
		if (!Number.isFinite(sy)) throw new TypeError("sy must be a number.");
		if (!Number.isFinite(sWidth) || sWidth < 0) throw new TypeError("sWidth must be a non-negative number.");
		if (!Number.isFinite(sHeight) || sHeight < 0) throw new TypeError("sHeight must be a non-negative number.");
		if (!Number.isFinite(dx)) throw new TypeError("dx must be a number.");
		if (!Number.isFinite(dy)) throw new TypeError("dy must be a number.");
		if (!Number.isFinite(dWidth) || dWidth < 0) throw new TypeError("dWidth must be a non-negative number.");
		if (!Number.isFinite(dHeight) || dHeight < 0) throw new TypeError("dHeight must be a non-negative number.");
		if (this._closed) throw new Error("VideoSample is closed.");
		({sx, sy, sWidth, sHeight} = this._unmapSourceRegion(sx, sy, sWidth, sHeight, this.rotation, this.flip));
		const source = this.toCanvasImageSource();
		context.save();
		const centerX = dx + dWidth / 2;
		const centerY = dy + dHeight / 2;
		context.translate(centerX, centerY);
		if (this.flip) context.scale(-1, 1);
		context.rotate(this.rotation * Math.PI / 180);
		const aspectRatioChange = this.rotation % 180 === 0 ? 1 : dWidth / dHeight;
		context.scale(1 / aspectRatioChange, aspectRatioChange);
		context.drawImage(source, sx, sy, sWidth, sHeight, -dWidth / 2, -dHeight / 2, dWidth, dHeight);
		context.restore();
	}
	/**
	* Draws the sample in the middle of the canvas corresponding to the context with the specified fit behavior.
	*/
	drawWithFit(context, options) {
		if (!(typeof CanvasRenderingContext2D !== "undefined" && context instanceof CanvasRenderingContext2D || typeof OffscreenCanvasRenderingContext2D !== "undefined" && context instanceof OffscreenCanvasRenderingContext2D)) throw new TypeError("context must be a CanvasRenderingContext2D or OffscreenCanvasRenderingContext2D.");
		if (!options || typeof options !== "object") throw new TypeError("options must be an object.");
		if (![
			"fill",
			"contain",
			"cover"
		].includes(options.fit)) throw new TypeError("options.fit must be 'fill', 'contain', or 'cover'.");
		if (options.rotation !== void 0 && ![
			0,
			90,
			180,
			270
		].includes(options.rotation)) throw new TypeError("options.rotation, when provided, must be 0, 90, 180, or 270.");
		if (options.flip !== void 0 && typeof options.flip !== "boolean") throw new TypeError("options.flip, when provided, must be a boolean.");
		if (options.crop !== void 0) validateCropRectangle(options.crop, "options.");
		const canvasWidth = context.canvas.width;
		const canvasHeight = context.canvas.height;
		const rotation = options.rotation ?? this.rotation;
		const flip = options.flip ?? this.flip;
		const [rotatedWidth, rotatedHeight] = rotation % 180 === 0 ? [this.squarePixelWidth, this.squarePixelHeight] : [this.squarePixelHeight, this.squarePixelWidth];
		let finalCrop = options.crop;
		if (finalCrop) finalCrop = clampCropRectangle(finalCrop, rotatedWidth, rotatedHeight);
		let dx;
		let dy;
		let newWidth;
		let newHeight;
		const { sx, sy, sWidth, sHeight } = this._unmapSourceRegion(options.crop?.left ?? 0, options.crop?.top ?? 0, options.crop?.width ?? rotatedWidth, options.crop?.height ?? rotatedHeight, rotation, flip);
		if (options.fit === "fill") {
			dx = 0;
			dy = 0;
			newWidth = canvasWidth;
			newHeight = canvasHeight;
		} else {
			const [sampleWidth, sampleHeight] = options.crop ? [options.crop.width, options.crop.height] : [rotatedWidth, rotatedHeight];
			const scale = options.fit === "contain" ? Math.min(canvasWidth / sampleWidth, canvasHeight / sampleHeight) : Math.max(canvasWidth / sampleWidth, canvasHeight / sampleHeight);
			newWidth = sampleWidth * scale;
			newHeight = sampleHeight * scale;
			dx = (canvasWidth - newWidth) / 2;
			dy = (canvasHeight - newHeight) / 2;
		}
		context.save();
		const aspectRatioChange = rotation % 180 === 0 ? 1 : newWidth / newHeight;
		context.translate(canvasWidth / 2, canvasHeight / 2);
		if (flip) context.scale(-1, 1);
		context.rotate(rotation * Math.PI / 180);
		context.scale(1 / aspectRatioChange, aspectRatioChange);
		context.translate(-canvasWidth / 2, -canvasHeight / 2);
		context.drawImage(this.toCanvasImageSource(), sx, sy, sWidth, sHeight, dx, dy, newWidth, newHeight);
		context.restore();
	}
	/** @internal */
	_unmapSourceRegion(sx, sy, sWidth, sHeight, rotation, flip) {
		if (flip) sx = (rotation % 180 === 0 ? this.squarePixelWidth : this.squarePixelHeight) - sx - sWidth;
		if (rotation === 90) [sx, sy, sWidth, sHeight] = [
			sy,
			this.squarePixelHeight - sx - sWidth,
			sHeight,
			sWidth
		];
		else if (rotation === 180) [sx, sy] = [this.squarePixelWidth - sx - sWidth, this.squarePixelHeight - sy - sHeight];
		else if (rotation === 270) [sx, sy, sWidth, sHeight] = [
			this.squarePixelWidth - sy - sHeight,
			sx,
			sHeight,
			sWidth
		];
		return {
			sx,
			sy,
			sWidth,
			sHeight
		};
	}
	/**
	* Draws the sample onto the target canvas with fit behavior, manually mipmapping on strong downscales for quality.
	* @internal
	*/
	_drawWithFitAndMipmapping(targetCanvas, targetContext, options) {
		const targetWidth = targetCanvas.width;
		const targetHeight = targetCanvas.height;
		const [rotatedWidth, rotatedHeight] = options.rotation % 180 === 0 ? [this.squarePixelWidth, this.squarePixelHeight] : [this.squarePixelHeight, this.squarePixelWidth];
		const sourceWidth = options.crop ? options.crop.width : rotatedWidth;
		const sourceHeight = options.crop ? options.crop.height : rotatedHeight;
		let mipLevels = 0;
		if (2 * targetWidth < sourceWidth && 2 * targetHeight < sourceHeight) mipLevels = Math.floor(Math.log2(Math.min(sourceWidth / targetWidth, sourceHeight / targetHeight)));
		const drawWidth = targetWidth * 2 ** mipLevels;
		const drawHeight = targetHeight * 2 ** mipLevels;
		const { canvas, context, isNew } = mipLevels > 0 ? getTransformationCanvas(drawWidth, drawHeight) : {
			canvas: targetCanvas,
			context: targetContext,
			isNew: options.targetIsFresh
		};
		context.imageSmoothingQuality = "high";
		if (options.fillBlack) {
			context.fillStyle = "black";
			context.fillRect(0, 0, drawWidth, drawHeight);
		} else if (!isNew) context.clearRect(0, 0, drawWidth, drawHeight);
		this.drawWithFit(context, {
			fit: options.fit,
			rotation: options.rotation,
			flip: options.flip,
			crop: options.crop
		});
		context.globalCompositeOperation = "copy";
		for (let i = mipLevels; i > 1; i--) {
			const levelWidth = targetWidth * 2 ** i;
			const levelHeight = targetHeight * 2 ** i;
			context.drawImage(canvas, 0, 0, levelWidth, levelHeight, 0, 0, levelWidth / 2, levelHeight / 2);
		}
		context.globalCompositeOperation = "source-over";
		if (mipLevels > 0) {
			targetContext.imageSmoothingQuality = "high";
			targetContext.globalCompositeOperation = "copy";
			targetContext.drawImage(canvas, 0, 0, 2 * targetWidth, 2 * targetHeight, 0, 0, targetWidth, targetHeight);
			targetContext.globalCompositeOperation = "source-over";
		}
	}
	/**
	* Converts this video sample to a
	* [`CanvasImageSource`](https://udn.realityripple.com/docs/Web/API/CanvasImageSource) for drawing to a canvas.
	*
	* You must use the value returned by this method immediately, as any VideoFrame created internally may
	* automatically be closed in the next microtask.
	*/
	toCanvasImageSource() {
		if (this._closed) throw new Error("VideoSample is closed.");
		assert(this._data !== null);
		if (this._data instanceof VideoSampleResource || this._data instanceof Uint8Array) {
			const videoFrame = this.toVideoFrame();
			queueMicrotask(() => videoFrame.close());
			return videoFrame;
		} else return this._data;
	}
	/**
	* Transform this video sample to a new video sample given the options. Can be used to resize, rotate, flip, and
	* crop the sample.
	*
	* In non-browser environments, this method will not work by default. To make it work, register a custom
	* transformer function via {@link registerVideoSampleTransformer}.
	*/
	async transform(options) {
		if (!options || typeof options !== "object") throw new TypeError("options must be an object.");
		if (options.width !== void 0 && (!Number.isInteger(options.width) || options.width <= 0)) throw new TypeError("options.width, when provided, must be a positive integer.");
		if (options.height !== void 0 && (!Number.isInteger(options.height) || options.height <= 0)) throw new TypeError("options.height, when provided, must be a positive integer.");
		if (options.roundDimensionsTo !== void 0 && (!Number.isInteger(options.roundDimensionsTo) || options.roundDimensionsTo <= 0)) throw new TypeError("options.roundDimensionsTo, when provided, must be a positive integer.");
		if (options.fit !== void 0 && ![
			"fill",
			"contain",
			"cover"
		].includes(options.fit)) throw new TypeError("options.fit, when provided, must be one of \"fill\", \"contain\", or \"cover\".");
		if (options.width !== void 0 && options.height !== void 0 && options.fit === void 0) throw new TypeError("When both options.width and options.height are provided, options.fit must also be provided.");
		if (options.rotate !== void 0 && ![
			0,
			90,
			180,
			270
		].includes(options.rotate)) throw new TypeError("options.rotate, when provided, must be 0, 90, 180 or 270.");
		if (options.flip !== void 0 && typeof options.flip !== "boolean") throw new TypeError("options.flip, when provided, must be a boolean.");
		if (options.crop !== void 0) validateCropRectangle(options.crop, "options.");
		if (options.alpha !== void 0 && !["keep", "discard"].includes(options.alpha)) throw new TypeError("options.alpha, when provided, must be 'keep' or 'discard'.");
		const { rotation, flip } = composeRotationAndFlip(this.rotation, this.flip, options.rotate ?? 0, options.flip ?? false);
		const [rotatedWidth, rotatedHeight] = rotation % 180 === 0 ? [this.squarePixelWidth, this.squarePixelHeight] : [this.squarePixelHeight, this.squarePixelWidth];
		let finalCrop = options.crop;
		if (finalCrop) finalCrop = clampCropRectangle(finalCrop, rotatedWidth, rotatedHeight);
		const cropWidth = finalCrop ? finalCrop.width : rotatedWidth;
		const cropHeight = finalCrop ? finalCrop.height : rotatedHeight;
		const originalAspectRatio = cropWidth / cropHeight;
		let targetWidth;
		let targetHeight;
		if (options.width !== void 0 && options.height === void 0) {
			targetWidth = options.width;
			targetHeight = targetWidth / originalAspectRatio;
		} else if (options.width === void 0 && options.height !== void 0) {
			targetHeight = options.height;
			targetWidth = targetHeight * originalAspectRatio;
		} else if (options.width !== void 0 && options.height !== void 0) {
			targetWidth = options.width;
			targetHeight = options.height;
		} else {
			targetWidth = cropWidth;
			targetHeight = cropHeight;
		}
		targetWidth = roundToMultiple(targetWidth, options.roundDimensionsTo ?? 1);
		targetHeight = roundToMultiple(targetHeight, options.roundDimensionsTo ?? 1);
		const description = {
			width: targetWidth,
			height: targetHeight,
			fit: options.fit ?? "fill",
			rotation,
			flip,
			crop: finalCrop ?? {
				left: 0,
				top: 0,
				width: rotatedWidth,
				height: rotatedHeight
			},
			alpha: options.alpha ?? "keep"
		};
		for (const transformer of registeredVideoSampleTransformers) {
			let result = transformer(this, description);
			if (isThenable(result)) result = await result;
			if (result !== null) return result;
		}
		const { canvas, context, isNew } = getTransformationCanvas(description.width, description.height);
		this._drawWithFitAndMipmapping(canvas, context, {
			fit: description.fit,
			rotation: description.rotation,
			flip: description.flip,
			crop: description.crop,
			targetIsFresh: isNew,
			fillBlack: description.alpha === "discard"
		});
		return new VideoSample(canvas, {
			timestamp: this.timestamp,
			duration: this.duration,
			rotation: 0,
			flip: false
		});
	}
	/** Sets the rotation metadata of this video sample. */
	setRotation(newRotation) {
		if (![
			0,
			90,
			180,
			270
		].includes(newRotation)) throw new TypeError("newRotation must be 0, 90, 180, or 270.");
		this.rotation = newRotation;
	}
	/** Sets the flip metadata of this video sample. */
	setFlip(newFlip) {
		if (typeof newFlip !== "boolean") throw new TypeError("newFlip must be a boolean.");
		this.flip = newFlip;
	}
	/** Sets the presentation timestamp of this video sample, in seconds. */
	setTimestamp(newTimestamp) {
		if (!Number.isFinite(newTimestamp)) throw new TypeError("newTimestamp must be a number.");
		this.timestamp = newTimestamp;
	}
	/** Sets the duration of this video sample, in seconds. */
	setDuration(newDuration) {
		if (!Number.isFinite(newDuration) || newDuration < 0) throw new TypeError("newDuration must be a non-negative number.");
		this.duration = newDuration;
	}
	/** Sets the encode options used when this sample is passed to an encoder. */
	setEncodeOptions(newEncodeOptions) {
		if (!newEncodeOptions || typeof newEncodeOptions !== "object") throw new TypeError("newEncodeOptions must be an object.");
		this.encodeOptions = newEncodeOptions;
	}
	/** Calls `.close()`. */
	[Symbol.dispose]() {
		this.close();
	}
};
var registeredVideoSampleTransformers = [];
var TRANSFORMATION_CANVAS_CACHE_MAX_SIZE = 3;
var transformationCanvasCache = [];
var transformationCanvasCacheNextAge = 0;
var getTransformationCanvas = (width, height) => {
	for (const entry of transformationCanvasCache) if (entry.canvas.width === width && entry.canvas.height === height) {
		entry.age = transformationCanvasCacheNextAge++;
		return {
			canvas: entry.canvas,
			context: entry.context,
			isNew: false
		};
	}
	let canvas;
	if (typeof OffscreenCanvas !== "undefined") canvas = new OffscreenCanvas(width, height);
	else {
		if (typeof window === "undefined" || typeof document === "undefined") throw new Error("Cannot transform VideoSamples in this environment. Either run in an environment with OffscreenCanvas or HTMLCanvasElement, or supply a custom VideoSample transformer using registerVideoSampleTransformer().");
		canvas = document.createElement("canvas");
		canvas.width = width;
		canvas.height = height;
	}
	const context = canvas.getContext("2d", {
		alpha: true,
		willReadFrequently: false
	});
	if (!context) throw new Error("The '2d' canvas context is required to transform VideoSamples. Register a custom transformer using registerVideoSampleTransformer to work around this limitation.");
	if (transformationCanvasCache.length >= TRANSFORMATION_CANVAS_CACHE_MAX_SIZE) transformationCanvasCache.splice(arrayArgmin(transformationCanvasCache, (x) => x.age), 1);
	transformationCanvasCache.push({
		canvas,
		context,
		age: transformationCanvasCacheNextAge++
	});
	return {
		canvas,
		context,
		isNew: true
	};
};
/**
* Describes the color space of a {@link VideoSample}. Corresponds to the WebCodecs API's VideoColorSpace.
* @group Samples
* @public
*/
var VideoSampleColorSpace = class {
	/** Creates a new VideoSampleColorSpace. */
	constructor(init) {
		if (init !== void 0) {
			if (!init || typeof init !== "object") throw new TypeError("init.colorSpace, when provided, must be an object.");
			const primariesValues = Object.keys(COLOR_PRIMARIES_MAP);
			if (init.primaries != null && !primariesValues.includes(init.primaries)) throw new TypeError(`init.colorSpace.primaries, when provided, must be one of ${primariesValues.join(", ")}.`);
			const transferValues = Object.keys(TRANSFER_CHARACTERISTICS_MAP);
			if (init.transfer != null && !transferValues.includes(init.transfer)) throw new TypeError(`init.colorSpace.transfer, when provided, must be one of ${transferValues.join(", ")}.`);
			const matrixValues = Object.keys(MATRIX_COEFFICIENTS_MAP);
			if (init.matrix != null && !matrixValues.includes(init.matrix)) throw new TypeError(`init.colorSpace.matrix, when provided, must be one of ${matrixValues.join(", ")}.`);
			if (init.fullRange != null && typeof init.fullRange !== "boolean") throw new TypeError("init.colorSpace.fullRange, when provided, must be a boolean.");
		}
		this.primaries = init?.primaries ?? null;
		this.transfer = init?.transfer ?? null;
		this.matrix = init?.matrix ?? null;
		this.fullRange = init?.fullRange ?? null;
	}
	/** Serializes the color space to a JSON object. */
	toJSON() {
		return {
			primaries: this.primaries,
			transfer: this.transfer,
			matrix: this.matrix,
			fullRange: this.fullRange
		};
	}
};
var isVideoFrame = (x) => {
	return typeof VideoFrame !== "undefined" && x instanceof VideoFrame;
};
var clampCropRectangle = (crop, outerWidth, outerHeight) => {
	const left = Math.min(crop.left, outerWidth);
	const top = Math.min(crop.top, outerHeight);
	const width = Math.min(crop.width, outerWidth - left);
	const height = Math.min(crop.height, outerHeight - top);
	assert(width >= 0);
	assert(height >= 0);
	return {
		left,
		top,
		width,
		height
	};
};
var validateCropRectangle = (crop, prefix) => {
	if (!crop || typeof crop !== "object") throw new TypeError(prefix + "crop, when provided, must be an object.");
	if (!Number.isInteger(crop.left) || crop.left < 0) throw new TypeError(prefix + "crop.left must be a non-negative integer.");
	if (!Number.isInteger(crop.top) || crop.top < 0) throw new TypeError(prefix + "crop.top must be a non-negative integer.");
	if (!Number.isInteger(crop.width) || crop.width < 0) throw new TypeError(prefix + "crop.width must be a non-negative integer.");
	if (!Number.isInteger(crop.height) || crop.height < 0) throw new TypeError(prefix + "crop.height must be a non-negative integer.");
};
var validateVideoFrameCopyToOptions = (options) => {
	if (!options || typeof options !== "object") throw new TypeError("options must be an object.");
	if (options.colorSpace !== void 0 && !["display-p3", "srgb"].includes(options.colorSpace)) throw new TypeError("options.colorSpace, when provided, must be 'display-p3' or 'srgb'.");
	if (options.format !== void 0 && typeof options.format !== "string") throw new TypeError("options.format, when provided, must be a string.");
	if (options.layout !== void 0) {
		if (!Array.isArray(options.layout)) throw new TypeError("options.layout, when provided, must be an array.");
		for (const plane of options.layout) {
			if (!plane || typeof plane !== "object") throw new TypeError("Each entry in options.layout must be an object.");
			if (!Number.isInteger(plane.offset) || plane.offset < 0) throw new TypeError("plane.offset must be a non-negative integer.");
			if (!Number.isInteger(plane.stride) || plane.stride < 0) throw new TypeError("plane.stride must be a non-negative integer.");
		}
	}
	if (options.rect !== void 0) {
		if (!options.rect || typeof options.rect !== "object") throw new TypeError("options.rect, when provided, must be an object.");
		if (options.rect.x !== void 0 && (!Number.isInteger(options.rect.x) || options.rect.x < 0)) throw new TypeError("options.rect.x, when provided, must be a non-negative integer.");
		if (options.rect.y !== void 0 && (!Number.isInteger(options.rect.y) || options.rect.y < 0)) throw new TypeError("options.rect.y, when provided, must be a non-negative integer.");
		if (options.rect.width !== void 0 && (!Number.isInteger(options.rect.width) || options.rect.width < 0)) throw new TypeError("options.rect.width, when provided, must be a non-negative integer.");
		if (options.rect.height !== void 0 && (!Number.isInteger(options.rect.height) || options.rect.height < 0)) throw new TypeError("options.rect.height, when provided, must be a non-negative integer.");
	}
};
/** Implements logic from WebCodecs § 9.4.6 "Compute Layout and Allocation Size" */
var createDefaultPlaneLayout = (format, codedWidth, codedHeight) => {
	const planes = getPlaneConfigs(format);
	const layouts = [];
	let currentOffset = 0;
	for (const plane of planes) {
		const planeWidth = Math.ceil(codedWidth / plane.widthDivisor);
		const planeHeight = Math.ceil(codedHeight / plane.heightDivisor);
		const stride = planeWidth * plane.sampleBytes;
		const planeSize = stride * planeHeight;
		layouts.push({
			offset: currentOffset,
			stride
		});
		currentOffset += planeSize;
	}
	return layouts;
};
/** Helper to retrieve plane configurations based on WebCodecs § 9.8 Pixel Format definitions. */
var getPlaneConfigs = (format) => {
	const yuv = (yBytes, uvBytes, subX, subY, hasAlpha) => {
		const configs = [
			{
				sampleBytes: yBytes,
				widthDivisor: 1,
				heightDivisor: 1
			},
			{
				sampleBytes: uvBytes,
				widthDivisor: subX,
				heightDivisor: subY
			},
			{
				sampleBytes: uvBytes,
				widthDivisor: subX,
				heightDivisor: subY
			}
		];
		if (hasAlpha) configs.push({
			sampleBytes: yBytes,
			widthDivisor: 1,
			heightDivisor: 1
		});
		return configs;
	};
	switch (format) {
		case "I420": return yuv(1, 1, 2, 2, false);
		case "I420P10":
		case "I420P12": return yuv(2, 2, 2, 2, false);
		case "I420A": return yuv(1, 1, 2, 2, true);
		case "I420AP10":
		case "I420AP12": return yuv(2, 2, 2, 2, true);
		case "I422": return yuv(1, 1, 2, 1, false);
		case "I422P10":
		case "I422P12": return yuv(2, 2, 2, 1, false);
		case "I422A": return yuv(1, 1, 2, 1, true);
		case "I422AP10":
		case "I422AP12": return yuv(2, 2, 2, 1, true);
		case "I444": return yuv(1, 1, 1, 1, false);
		case "I444P10":
		case "I444P12": return yuv(2, 2, 1, 1, false);
		case "I444A": return yuv(1, 1, 1, 1, true);
		case "I444AP10":
		case "I444AP12": return yuv(2, 2, 1, 1, true);
		case "NV12": return [{
			sampleBytes: 1,
			widthDivisor: 1,
			heightDivisor: 1
		}, {
			sampleBytes: 2,
			widthDivisor: 2,
			heightDivisor: 2
		}];
		case "RGBA":
		case "RGBX":
		case "BGRA":
		case "BGRX": return [{
			sampleBytes: 4,
			widthDivisor: 1,
			heightDivisor: 1
		}];
		default:
			assertNever(format);
			assert(false);
	}
};
/** Taken from the WebCodecs spec. */
var ParseVideoFrameCopyToOptions = (sample, options) => {
	const defaultRect = {
		left: 0,
		top: 0,
		width: sample.codedWidth,
		height: sample.codedHeight
	};
	const overrideRect = options.rect;
	const parsedRect = ParseVisibleRect(defaultRect, overrideRect, sample.codedWidth, sample.codedHeight, sample.format);
	const optLayout = options.layout;
	let format;
	if (!options.format || options.format === sample.format) format = sample.format;
	else if ([
		"RGBA",
		"RGBX",
		"BGRA",
		"BGRX"
	].includes(options.format)) format = options.format;
	else throw new Error("NotSupportedError: Invalid destination format.");
	return ComputeLayoutAndAllocationSize(parsedRect, format, optLayout);
};
/** Taken from the WebCodecs spec. */
var ParseVisibleRect = (defaultRect, overrideRect, codedWidth, codedHeight, format) => {
	const sourceRect = { ...defaultRect };
	if (overrideRect !== void 0) {
		if (overrideRect.width === 0 || overrideRect.height === 0) throw new TypeError("visibleRect dimensions cannot be zero.");
		if ((overrideRect.x || 0) + (overrideRect.width || 0) > codedWidth) throw new TypeError("visibleRect exceeds codedWidth.");
		if ((overrideRect.y || 0) + (overrideRect.height || 0) > codedHeight) throw new TypeError("visibleRect exceeds codedHeight.");
		sourceRect.x = overrideRect.x || 0;
		sourceRect.y = overrideRect.y || 0;
		sourceRect.width = overrideRect.width || 0;
		sourceRect.height = overrideRect.height || 0;
	}
	if (!VerifyRectOffsetAlignment(format, sourceRect)) throw new TypeError("visibleRect alignment is invalid for the format.");
	return sourceRect;
};
/** Taken from the WebCodecs spec. */
var VerifyRectOffsetAlignment = (format, rect) => {
	if (format === null) return true;
	const planes = getPlaneConfigs(format);
	for (let planeIndex = 0; planeIndex < planes.length; planeIndex++) {
		const plane = planes[planeIndex];
		const sampleWidth = plane.widthDivisor;
		const sampleHeight = plane.heightDivisor;
		if ((rect.x || 0) % sampleWidth !== 0) return false;
		if ((rect.y || 0) % sampleHeight !== 0) return false;
	}
	return true;
};
/** Taken from the WebCodecs spec. */
var ComputeLayoutAndAllocationSize = (parsedRect, format, layout) => {
	const planes = getPlaneConfigs(format);
	const numPlanes = planes.length;
	if (layout !== void 0 && layout.length !== numPlanes) throw new TypeError(`Layout must have ${numPlanes} planes.`);
	let minAllocationSize = 0;
	const computedLayouts = [];
	const endOffsets = [];
	for (let planeIndex = 0; planeIndex < numPlanes; planeIndex++) {
		const plane = planes[planeIndex];
		const sampleBytes = plane.sampleBytes;
		const sampleWidth = plane.widthDivisor;
		const sampleHeight = plane.heightDivisor;
		const computedLayout = {
			destinationOffset: 0,
			destinationStride: 0,
			sourceTop: 0,
			sourceHeight: 0,
			sourceLeftBytes: 0,
			sourceWidthBytes: 0
		};
		computedLayout.sourceTop = Math.ceil(Math.trunc(parsedRect.y || 0) / sampleHeight);
		computedLayout.sourceHeight = Math.ceil(Math.trunc(parsedRect.height || 0) / sampleHeight);
		computedLayout.sourceLeftBytes = Math.floor(Math.trunc(parsedRect.x || 0) / sampleWidth) * sampleBytes;
		computedLayout.sourceWidthBytes = Math.floor(Math.trunc(parsedRect.width || 0) / sampleWidth) * sampleBytes;
		if (layout !== void 0) {
			const planeLayout = layout[planeIndex];
			if (planeLayout.stride < computedLayout.sourceWidthBytes) throw new TypeError(`Stride for plane ${planeIndex} is too small.`);
			computedLayout.destinationOffset = planeLayout.offset;
			computedLayout.destinationStride = planeLayout.stride;
		} else {
			computedLayout.destinationOffset = minAllocationSize;
			computedLayout.destinationStride = computedLayout.sourceWidthBytes;
		}
		const planeEnd = computedLayout.destinationStride * computedLayout.sourceHeight + computedLayout.destinationOffset;
		if (planeEnd > 4294967295) throw new TypeError("Allocation size exceeds limit.");
		endOffsets.push(planeEnd);
		minAllocationSize = Math.max(minAllocationSize, planeEnd);
		for (let earlierPlaneIndex = 0; earlierPlaneIndex < planeIndex; earlierPlaneIndex++) {
			const earlierLayout = computedLayouts[earlierPlaneIndex];
			if (endOffsets[planeIndex] <= earlierLayout.destinationOffset || endOffsets[earlierPlaneIndex] <= computedLayout.destinationOffset) continue;
			throw new TypeError("Planes overlap.");
		}
		computedLayouts.push(computedLayout);
	}
	return {
		allocationSize: minAllocationSize,
		computedLayouts
	};
};
var AUDIO_SAMPLE_FORMATS = /* @__PURE__ */ new Set([
	"f32",
	"f32-planar",
	"s16",
	"s16-planar",
	"s32",
	"s32-planar",
	"u8",
	"u8-planar"
]);
/**
* Abstract base class for custom audio sample resources. Implement this class to provide custom backing
* for AudioSample instances.
* @group Samples
* @public
*/
var AudioSampleResource = class {
	constructor() {
		/** @internal */
		this._referenceCount = 0;
	}
};
/**
* Represents a raw, unencoded audio sample. Mainly used as an expressive wrapper around WebCodecs API's
* [`AudioData`](https://developer.mozilla.org/en-US/docs/Web/API/AudioData), but can also be used standalone.
* @group Samples
* @public
*/
var AudioSample = class AudioSample {
	/** The presentation timestamp of the sample in microseconds. */
	get microsecondTimestamp() {
		return Math.trunc(SECOND_TO_MICROSECOND_FACTOR * this.timestamp);
	}
	/** The duration of the sample in microseconds. */
	get microsecondDuration() {
		return Math.trunc(SECOND_TO_MICROSECOND_FACTOR * this.duration);
	}
	constructor(init) {
		/** @internal */
		this._closed = false;
		if (isAudioData(init)) {
			if (init.format === null) throw new TypeError("AudioData with null format is not supported.");
			this._data = init;
			this.format = init.format;
			this.sampleRate = init.sampleRate;
			this.numberOfFrames = init.numberOfFrames;
			this.numberOfChannels = init.numberOfChannels;
			this.timestamp = init.timestamp / 1e6;
			this.duration = init.numberOfFrames / init.sampleRate;
		} else if (init instanceof AudioSampleResource) {
			this._data = init;
			init._referenceCount++;
			this.format = init.getFormat();
			if (!AUDIO_SAMPLE_FORMATS.has(this.format)) throw new TypeError("getFormat() must return an AudioSampleFormat.");
			this.sampleRate = init.getSampleRate();
			if (!Number.isInteger(this.sampleRate) || this.sampleRate <= 0) throw new TypeError("getSampleRate() must return a positive integer.");
			this.numberOfFrames = init.getNumberOfFrames();
			if (!Number.isInteger(this.numberOfFrames) || this.numberOfFrames < 0) throw new TypeError("getNumberOfFrames() must return a non-negative integer.");
			this.numberOfChannels = init.getNumberOfChannels();
			if (!Number.isInteger(this.numberOfChannels) || this.numberOfChannels <= 0) throw new TypeError("getNumberOfChannels() must return a positive integer.");
			this.timestamp = init.getTimestamp();
			if (!Number.isFinite(this.timestamp)) throw new TypeError("getTimestamp() must return a finite number.");
			this.duration = this.numberOfFrames / this.sampleRate;
		} else {
			if (!init || typeof init !== "object") throw new TypeError("Invalid AudioDataInit: must be an object.");
			if (!AUDIO_SAMPLE_FORMATS.has(init.format)) throw new TypeError("Invalid AudioDataInit: invalid format.");
			if (!Number.isFinite(init.sampleRate) || init.sampleRate <= 0) throw new TypeError("Invalid AudioDataInit: sampleRate must be > 0.");
			if (!Number.isInteger(init.numberOfChannels) || init.numberOfChannels === 0) throw new TypeError("Invalid AudioDataInit: numberOfChannels must be an integer > 0.");
			if (!Number.isFinite(init?.timestamp)) throw new TypeError("init.timestamp must be a number.");
			const numberOfFrames = init.data.byteLength / (getBytesPerSample(init.format) * init.numberOfChannels);
			if (!Number.isInteger(numberOfFrames)) throw new TypeError("Invalid AudioDataInit: data size is not a multiple of frame size.");
			this.format = init.format;
			this.sampleRate = init.sampleRate;
			this.numberOfFrames = numberOfFrames;
			this.numberOfChannels = init.numberOfChannels;
			this.timestamp = init.timestamp;
			this.duration = numberOfFrames / init.sampleRate;
			let dataBuffer;
			if (init.data instanceof ArrayBuffer) dataBuffer = new Uint8Array(init.data);
			else if (ArrayBuffer.isView(init.data)) dataBuffer = new Uint8Array(init.data.buffer, init.data.byteOffset, init.data.byteLength);
			else throw new TypeError("Invalid AudioDataInit: data is not a BufferSource.");
			const expectedSize = this.numberOfFrames * this.numberOfChannels * getBytesPerSample(this.format);
			if (dataBuffer.byteLength < expectedSize) throw new TypeError("Invalid AudioDataInit: insufficient data size.");
			this._data = dataBuffer;
		}
		finalizationRegistry?.register(this, {
			type: "audio",
			data: this._data
		}, this);
	}
	/** Returns the number of bytes required to hold the audio sample's data as specified by the given options. */
	allocationSize(options) {
		if (!options || typeof options !== "object") throw new TypeError("options must be an object.");
		if (!Number.isInteger(options.planeIndex) || options.planeIndex < 0) throw new TypeError("planeIndex must be a non-negative integer.");
		if (options.format !== void 0 && !AUDIO_SAMPLE_FORMATS.has(options.format)) throw new TypeError("Invalid format.");
		if (options.frameOffset !== void 0 && (!Number.isInteger(options.frameOffset) || options.frameOffset < 0)) throw new TypeError("frameOffset must be a non-negative integer.");
		if (options.frameCount !== void 0 && (!Number.isInteger(options.frameCount) || options.frameCount < 0)) throw new TypeError("frameCount must be a non-negative integer.");
		if (this._closed) throw new Error("AudioSample is closed.");
		const destFormat = options.format ?? this.format;
		const frameOffset = options.frameOffset ?? 0;
		if (frameOffset >= this.numberOfFrames) throw new RangeError("frameOffset out of range");
		const copyFrameCount = options.frameCount !== void 0 ? options.frameCount : this.numberOfFrames - frameOffset;
		if (copyFrameCount > this.numberOfFrames - frameOffset) throw new RangeError("frameCount out of range");
		const bytesPerSample = getBytesPerSample(destFormat);
		const isPlanar = formatIsPlanar(destFormat);
		if (isPlanar && options.planeIndex >= this.numberOfChannels) throw new RangeError("planeIndex out of range");
		if (!isPlanar && options.planeIndex !== 0) throw new RangeError("planeIndex out of range");
		return (isPlanar ? copyFrameCount : copyFrameCount * this.numberOfChannels) * bytesPerSample;
	}
	/** Copies the audio sample's data to an ArrayBuffer or ArrayBufferView as specified by the given options. */
	copyTo(destination, options) {
		if (!isAllowSharedBufferSource(destination)) throw new TypeError("destination must be an ArrayBuffer or an ArrayBuffer view.");
		if (!options || typeof options !== "object") throw new TypeError("options must be an object.");
		if (!Number.isInteger(options.planeIndex) || options.planeIndex < 0) throw new TypeError("planeIndex must be a non-negative integer.");
		if (options.format !== void 0 && !AUDIO_SAMPLE_FORMATS.has(options.format)) throw new TypeError("Invalid format.");
		if (options.frameOffset !== void 0 && (!Number.isInteger(options.frameOffset) || options.frameOffset < 0)) throw new TypeError("frameOffset must be a non-negative integer.");
		if (options.frameCount !== void 0 && (!Number.isInteger(options.frameCount) || options.frameCount < 0)) throw new TypeError("frameCount must be a non-negative integer.");
		if (this._closed) throw new Error("AudioSample is closed.");
		const { format, frameCount: optFrameCount, frameOffset: optFrameOffset } = options;
		let { planeIndex } = options;
		let srcFormat = this.format;
		const destFormat = format ?? this.format;
		if (!destFormat) throw new Error("Destination format not determined");
		const numFrames = this.numberOfFrames;
		const numChannels = this.numberOfChannels;
		const frameOffset = optFrameOffset ?? 0;
		if (frameOffset >= numFrames) throw new RangeError("frameOffset out of range");
		const copyFrameCount = optFrameCount !== void 0 ? optFrameCount : numFrames - frameOffset;
		if (copyFrameCount > numFrames - frameOffset) throw new RangeError("frameCount out of range");
		const destBytesPerSample = getBytesPerSample(destFormat);
		const destIsPlanar = formatIsPlanar(destFormat);
		if (destIsPlanar && planeIndex >= numChannels) throw new RangeError("planeIndex out of range");
		if (!destIsPlanar && planeIndex !== 0) throw new RangeError("planeIndex out of range");
		const requiredSize = (destIsPlanar ? copyFrameCount : copyFrameCount * numChannels) * destBytesPerSample;
		if (destination.byteLength < requiredSize) throw new RangeError("Destination buffer is too small");
		const destView = toDataView(destination);
		const writeFn = getWriteFunction(destFormat);
		if (isAudioData(this._data)) {
			if (isWebKit() && numChannels > 2 && destFormat !== srcFormat) {
				doAudioDataCopyToWebKitWorkaround(this._data, destView, srcFormat, destFormat, numChannels, planeIndex, frameOffset, copyFrameCount);
				return;
			} else try {
				this._data.copyTo(destination, {
					planeIndex,
					frameOffset,
					frameCount: copyFrameCount,
					format: destFormat
				});
				return;
			} catch (error) {
				if (destFormat === "f32-planar") throw error;
				srcFormat = "f32-planar";
			}
		}
		const readFn = getReadFunction(srcFormat);
		const srcBytesPerSample = getBytesPerSample(srcFormat);
		const srcIsPlanar = formatIsPlanar(srcFormat);
		let uint8Data;
		if (this._data instanceof AudioSampleResource) {
			const getDataPlaneValidated = (index) => {
				const result = this._data.getDataPlane(index);
				if (!(result instanceof Uint8Array)) throw new TypeError("getDataPlane() must return a Uint8Array.");
				const expectedSize = numFrames * srcBytesPerSample * (srcIsPlanar ? 1 : numChannels);
				if (result.byteLength !== expectedSize) throw new TypeError(`Data plane ${index} has invalid size. Expected exactly ${expectedSize} bytes, got ${result.byteLength} bytes.`);
				return result;
			};
			if (srcIsPlanar) {
				if (destIsPlanar) {
					uint8Data = getDataPlaneValidated(planeIndex);
					planeIndex = 0;
				} else {
					uint8Data = new Uint8Array(numFrames * srcBytesPerSample * numChannels);
					for (let ch = 0; ch < numChannels; ch++) {
						const planeData = getDataPlaneValidated(ch);
						uint8Data.set(planeData, ch * numFrames * srcBytesPerSample);
					}
				}
			} else uint8Data = getDataPlaneValidated(0);
		} else if (this._data instanceof Uint8Array) uint8Data = this._data;
		else {
			assert(srcFormat === "f32-planar");
			if (destIsPlanar) {
				uint8Data = new Uint8Array(this._data.allocationSize({
					format: "f32-planar",
					planeIndex
				}));
				this._data.copyTo(uint8Data, {
					format: "f32-planar",
					planeIndex
				});
				planeIndex = 0;
			} else {
				uint8Data = new Uint8Array(this._data.allocationSize({
					format: "f32-planar",
					planeIndex: 0
				}) * numChannels);
				for (let ch = 0; ch < numChannels; ch++) this._data.copyTo(uint8Data.subarray(ch * numFrames * srcBytesPerSample, (ch + 1) * numFrames * srcBytesPerSample), {
					format: "f32-planar",
					planeIndex: ch
				});
			}
		}
		const srcView = toDataView(uint8Data);
		for (let i = 0; i < copyFrameCount; i++) if (destIsPlanar) {
			const destOffset = i * destBytesPerSample;
			let srcOffset;
			if (srcIsPlanar) srcOffset = (planeIndex * numFrames + (i + frameOffset)) * srcBytesPerSample;
			else srcOffset = ((i + frameOffset) * numChannels + planeIndex) * srcBytesPerSample;
			writeFn(destView, destOffset, readFn(srcView, srcOffset));
		} else for (let ch = 0; ch < numChannels; ch++) {
			const destOffset = (i * numChannels + ch) * destBytesPerSample;
			let srcOffset;
			if (srcIsPlanar) srcOffset = (ch * numFrames + (i + frameOffset)) * srcBytesPerSample;
			else srcOffset = ((i + frameOffset) * numChannels + ch) * srcBytesPerSample;
			writeFn(destView, destOffset, readFn(srcView, srcOffset));
		}
	}
	/** Clones this audio sample. */
	clone() {
		if (this._closed) throw new Error("AudioSample is closed.");
		if (this._data instanceof AudioSampleResource) {
			const sample = new AudioSample(this._data);
			sample.setTimestamp(this.timestamp);
			return sample;
		} else if (isAudioData(this._data)) {
			const sample = new AudioSample(this._data.clone());
			sample.setTimestamp(this.timestamp);
			return sample;
		} else return new AudioSample({
			format: this.format,
			sampleRate: this.sampleRate,
			numberOfFrames: this.numberOfFrames,
			numberOfChannels: this.numberOfChannels,
			timestamp: this.timestamp,
			data: this._data
		});
	}
	/**
	* Returns a new {@link AudioSample} containing only the frames in the range [startFrame, endFrame). Both bounds
	* must lie within this sample's range of frames. The returned sample's timestamp is shifted to match the start of
	* the trimmed section.
	*/
	trim(startFrame, endFrame = this.numberOfFrames) {
		if (!Number.isInteger(startFrame) || startFrame < 0) throw new TypeError("startFrame must be a non-negative integer.");
		if (!Number.isInteger(endFrame) || endFrame < 0) throw new TypeError("endFrame must be a non-negative integer.");
		if (startFrame > this.numberOfFrames) throw new RangeError("startFrame out of range.");
		if (endFrame > this.numberOfFrames) throw new RangeError("endFrame out of range.");
		if (endFrame < startFrame) throw new RangeError("endFrame must not be less than startFrame.");
		if (this._closed) throw new Error("AudioSample is closed.");
		const frameCount = endFrame - startFrame;
		const bytesPerSample = getBytesPerSample(this.format);
		let data;
		if (formatIsPlanar(this.format)) {
			const planeSize = frameCount * bytesPerSample;
			data = new Uint8Array(planeSize * this.numberOfChannels);
			if (frameCount > 0) for (let i = 0; i < this.numberOfChannels; i++) this.copyTo(data.subarray(i * planeSize, (i + 1) * planeSize), {
				planeIndex: i,
				format: this.format,
				frameOffset: startFrame,
				frameCount
			});
		} else {
			data = new Uint8Array(frameCount * this.numberOfChannels * bytesPerSample);
			if (frameCount > 0) this.copyTo(data, {
				planeIndex: 0,
				format: this.format,
				frameOffset: startFrame,
				frameCount
			});
		}
		return new AudioSample({
			data,
			format: this.format,
			sampleRate: this.sampleRate,
			numberOfChannels: this.numberOfChannels,
			timestamp: this.timestamp + startFrame / this.sampleRate
		});
	}
	/**
	* Closes this audio sample, releasing held resources. Audio samples should be closed as soon as they are not
	* needed anymore.
	*/
	close() {
		if (this._closed) return;
		finalizationRegistry?.unregister(this);
		if (this._data instanceof AudioSampleResource) {
			this._data._referenceCount--;
			if (this._data._referenceCount === 0) this._data.close();
		} else if (isAudioData(this._data)) this._data.close();
		else this._data = /* @__PURE__ */ new Uint8Array(0);
		this._closed = true;
	}
	/**
	* Converts this audio sample to an AudioData for use with the WebCodecs API. The AudioData returned by this
	* method *must* be closed separately from this audio sample.
	*/
	toAudioData() {
		if (this._closed) throw new Error("AudioSample is closed.");
		if (this._data instanceof AudioSampleResource) return this._createAudioDataFromData();
		else if (isAudioData(this._data)) {
			if (this._data.timestamp === this.microsecondTimestamp) return this._data.clone();
			else return this._createAudioDataFromData();
		} else return new AudioData({
			format: this.format,
			sampleRate: this.sampleRate,
			numberOfFrames: this.numberOfFrames,
			numberOfChannels: this.numberOfChannels,
			timestamp: this.microsecondTimestamp,
			data: this._data.buffer instanceof ArrayBuffer ? this._data.buffer : this._data.slice()
		});
	}
	/** @internal */
	_createAudioDataFromData() {
		if (formatIsPlanar(this.format)) {
			const size = this.allocationSize({
				planeIndex: 0,
				format: this.format
			});
			const data = new ArrayBuffer(size * this.numberOfChannels);
			for (let i = 0; i < this.numberOfChannels; i++) this.copyTo(new Uint8Array(data, i * size, size), {
				planeIndex: i,
				format: this.format
			});
			return new AudioData({
				format: this.format,
				sampleRate: this.sampleRate,
				numberOfFrames: this.numberOfFrames,
				numberOfChannels: this.numberOfChannels,
				timestamp: this.microsecondTimestamp,
				data
			});
		} else {
			const data = new ArrayBuffer(this.allocationSize({
				planeIndex: 0,
				format: this.format
			}));
			this.copyTo(data, {
				planeIndex: 0,
				format: this.format
			});
			return new AudioData({
				format: this.format,
				sampleRate: this.sampleRate,
				numberOfFrames: this.numberOfFrames,
				numberOfChannels: this.numberOfChannels,
				timestamp: this.microsecondTimestamp,
				data
			});
		}
	}
	/** Convert this audio sample to an AudioBuffer for use with the Web Audio API. */
	toAudioBuffer() {
		if (this._closed) throw new Error("AudioSample is closed.");
		const audioBuffer = new AudioBuffer({
			numberOfChannels: this.numberOfChannels,
			length: this.numberOfFrames,
			sampleRate: this.sampleRate
		});
		const dataBytes = new Float32Array(this.allocationSize({
			planeIndex: 0,
			format: "f32-planar"
		}) / 4);
		for (let i = 0; i < this.numberOfChannels; i++) {
			this.copyTo(dataBytes, {
				planeIndex: i,
				format: "f32-planar"
			});
			audioBuffer.copyToChannel(dataBytes, i);
		}
		return audioBuffer;
	}
	/** Sets the presentation timestamp of this audio sample, in seconds. */
	setTimestamp(newTimestamp) {
		if (!Number.isFinite(newTimestamp)) throw new TypeError("newTimestamp must be a number.");
		this.timestamp = newTimestamp;
	}
	/** Calls `.close()`. */
	[Symbol.dispose]() {
		this.close();
	}
	/** @internal */
	static *_fromAudioBuffer(audioBuffer, timestamp) {
		if (!(audioBuffer instanceof AudioBuffer)) throw new TypeError("audioBuffer must be an AudioBuffer.");
		const MAX_FLOAT_COUNT = 24e4;
		const numberOfChannels = audioBuffer.numberOfChannels;
		const sampleRate = audioBuffer.sampleRate;
		const totalFrames = audioBuffer.length;
		const maxFramesPerChunk = Math.floor(MAX_FLOAT_COUNT / numberOfChannels);
		let currentRelativeFrame = 0;
		let remainingFrames = totalFrames;
		while (remainingFrames > 0) {
			const framesToCopy = Math.min(maxFramesPerChunk, remainingFrames);
			const chunkData = new Float32Array(numberOfChannels * framesToCopy);
			for (let channel = 0; channel < numberOfChannels; channel++) audioBuffer.copyFromChannel(chunkData.subarray(channel * framesToCopy, (channel + 1) * framesToCopy), channel, currentRelativeFrame);
			yield new AudioSample({
				format: "f32-planar",
				sampleRate,
				numberOfFrames: framesToCopy,
				numberOfChannels,
				timestamp: timestamp + currentRelativeFrame / sampleRate,
				data: chunkData
			});
			currentRelativeFrame += framesToCopy;
			remainingFrames -= framesToCopy;
		}
	}
	/**
	* Creates AudioSamples from an AudioBuffer, starting at the given timestamp in seconds. Typically creates exactly
	* one sample, but may create multiple if the AudioBuffer is exceedingly large.
	*/
	static fromAudioBuffer(audioBuffer, timestamp) {
		if (!(audioBuffer instanceof AudioBuffer)) throw new TypeError("audioBuffer must be an AudioBuffer.");
		const MAX_FLOAT_COUNT = 24e4;
		const numberOfChannels = audioBuffer.numberOfChannels;
		const sampleRate = audioBuffer.sampleRate;
		const totalFrames = audioBuffer.length;
		const maxFramesPerChunk = Math.floor(MAX_FLOAT_COUNT / numberOfChannels);
		let currentRelativeFrame = 0;
		let remainingFrames = totalFrames;
		const result = [];
		while (remainingFrames > 0) {
			const framesToCopy = Math.min(maxFramesPerChunk, remainingFrames);
			const chunkData = new Float32Array(numberOfChannels * framesToCopy);
			for (let channel = 0; channel < numberOfChannels; channel++) audioBuffer.copyFromChannel(chunkData.subarray(channel * framesToCopy, (channel + 1) * framesToCopy), channel, currentRelativeFrame);
			const audioSample = new AudioSample({
				format: "f32-planar",
				sampleRate,
				numberOfFrames: framesToCopy,
				numberOfChannels,
				timestamp: timestamp + currentRelativeFrame / sampleRate,
				data: chunkData
			});
			result.push(audioSample);
			currentRelativeFrame += framesToCopy;
			remainingFrames -= framesToCopy;
		}
		return result;
	}
};
var getBytesPerSample = (format) => {
	switch (format) {
		case "u8":
		case "u8-planar": return 1;
		case "s16":
		case "s16-planar": return 2;
		case "s32":
		case "s32-planar": return 4;
		case "f32":
		case "f32-planar": return 4;
		default: throw new Error("Unknown AudioSampleFormat");
	}
};
var formatIsPlanar = (format) => {
	switch (format) {
		case "u8-planar":
		case "s16-planar":
		case "s32-planar":
		case "f32-planar": return true;
		default: return false;
	}
};
var getReadFunction = (format) => {
	switch (format) {
		case "u8":
		case "u8-planar": return (view, offset) => (view.getUint8(offset) - 128) / 128;
		case "s16":
		case "s16-planar": return (view, offset) => view.getInt16(offset, true) / 32768;
		case "s32":
		case "s32-planar": return (view, offset) => view.getInt32(offset, true) / 2147483648;
		case "f32":
		case "f32-planar": return (view, offset) => view.getFloat32(offset, true);
	}
};
var getWriteFunction = (format) => {
	switch (format) {
		case "u8":
		case "u8-planar": return (view, offset, value) => view.setUint8(offset, clamp(Math.round(value * 128) + 128, 0, 255));
		case "s16":
		case "s16-planar": return (view, offset, value) => view.setInt16(offset, clamp(Math.round(value * 32768), -32768, 32767), true);
		case "s32":
		case "s32-planar": return (view, offset, value) => view.setInt32(offset, clamp(Math.round(value * 2147483648), -2147483648, 2147483647), true);
		case "f32":
		case "f32-planar": return (view, offset, value) => view.setFloat32(offset, value, true);
	}
};
var isAudioData = (x) => {
	return typeof AudioData !== "undefined" && x instanceof AudioData;
};
var toInterleavedAudioFormat = (format) => {
	switch (format) {
		case "u8-planar": return "u8";
		case "s16-planar": return "s16";
		case "s32-planar": return "s32";
		case "f32-planar": return "f32";
		default: return format;
	}
};
/**
* WebKit has a bug where calling AudioData.copyTo with a format different from the source format crashes the tab when
* there are more than 2 channels. This function works around that by always copying with the source format and then
* manually converting to the destination format.
*
* See https://bugs.webkit.org/show_bug.cgi?id=302521.
*/
var doAudioDataCopyToWebKitWorkaround = (audioData, destView, srcFormat, destFormat, numChannels, planeIndex, frameOffset, copyFrameCount) => {
	const readFn = getReadFunction(srcFormat);
	const writeFn = getWriteFunction(destFormat);
	const srcBytesPerSample = getBytesPerSample(srcFormat);
	const destBytesPerSample = getBytesPerSample(destFormat);
	const srcIsPlanar = formatIsPlanar(srcFormat);
	if (formatIsPlanar(destFormat)) {
		if (srcIsPlanar) {
			const data = new ArrayBuffer(copyFrameCount * srcBytesPerSample);
			const dataView = toDataView(data);
			audioData.copyTo(data, {
				planeIndex,
				frameOffset,
				frameCount: copyFrameCount,
				format: srcFormat
			});
			for (let i = 0; i < copyFrameCount; i++) {
				const srcOffset = i * srcBytesPerSample;
				writeFn(destView, i * destBytesPerSample, readFn(dataView, srcOffset));
			}
		} else {
			const data = new ArrayBuffer(copyFrameCount * numChannels * srcBytesPerSample);
			const dataView = toDataView(data);
			audioData.copyTo(data, {
				planeIndex: 0,
				frameOffset,
				frameCount: copyFrameCount,
				format: srcFormat
			});
			for (let i = 0; i < copyFrameCount; i++) {
				const srcOffset = (i * numChannels + planeIndex) * srcBytesPerSample;
				writeFn(destView, i * destBytesPerSample, readFn(dataView, srcOffset));
			}
		}
	} else if (srcIsPlanar) {
		const planeSize = copyFrameCount * srcBytesPerSample;
		const data = new ArrayBuffer(planeSize);
		const dataView = toDataView(data);
		for (let ch = 0; ch < numChannels; ch++) {
			audioData.copyTo(data, {
				planeIndex: ch,
				frameOffset,
				frameCount: copyFrameCount,
				format: srcFormat
			});
			for (let i = 0; i < copyFrameCount; i++) {
				const srcOffset = i * srcBytesPerSample;
				writeFn(destView, (i * numChannels + ch) * destBytesPerSample, readFn(dataView, srcOffset));
			}
		}
	} else {
		const data = new ArrayBuffer(copyFrameCount * numChannels * srcBytesPerSample);
		const dataView = toDataView(data);
		audioData.copyTo(data, {
			planeIndex: 0,
			frameOffset,
			frameCount: copyFrameCount,
			format: srcFormat
		});
		for (let i = 0; i < copyFrameCount; i++) for (let ch = 0; ch < numChannels; ch++) {
			const idx = i * numChannels + ch;
			const srcOffset = idx * srcBytesPerSample;
			writeFn(destView, idx * destBytesPerSample, readFn(dataView, srcOffset));
		}
	}
};
var audioSampleToInterleavedFormat = (sample, format) => {
	const size = sample.allocationSize({
		format,
		planeIndex: 0
	});
	const buffer = new ArrayBuffer(size);
	sample.copyTo(buffer, {
		format,
		planeIndex: 0
	});
	return new AudioSample({
		data: buffer,
		format,
		numberOfChannels: sample.numberOfChannels,
		sampleRate: sample.sampleRate,
		timestamp: sample.timestamp,
		duration: sample.duration
	});
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/encode.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var canEncodeVideoMemo = /* @__PURE__ */ new Map();
var canEncodeAudioMemo = /* @__PURE__ */ new Map();
var validateVideoEncodingConfig = (config) => {
	if (!config || typeof config !== "object") throw new TypeError("Encoding config must be an object.");
	if (!VIDEO_CODECS.includes(config.codec)) throw new TypeError(`Invalid video codec '${config.codec}'. Must be one of: ${VIDEO_CODECS.join(", ")}.`);
	const bitrate = config.bitrate;
	if (config.quality === void 0 && bitrate === void 0) throw new TypeError("config.quality must be provided.");
	if (config.quality !== void 0 && bitrate !== void 0) throw new TypeError("config.quality and config.bitrate cannot both be provided.");
	if (config.quality !== void 0 && !(config.quality instanceof Quality)) throw new TypeError("config.quality, when provided, must be a Quality.");
	if (bitrate !== void 0 && !(bitrate instanceof Quality) && (!Number.isInteger(bitrate) || bitrate <= 0)) throw new TypeError("config.bitrate, when provided, must be a positive integer or a quality.");
	if (config.keyFrameInterval !== void 0 && (!Number.isFinite(config.keyFrameInterval) || config.keyFrameInterval < 0)) throw new TypeError("config.keyFrameInterval, when provided, must be a non-negative number.");
	if (config.sizeChangeBehavior !== void 0 && ![
		"deny",
		"passThrough",
		"fill",
		"contain",
		"cover"
	].includes(config.sizeChangeBehavior)) throw new TypeError("config.sizeChangeBehavior, when provided, must be 'deny', 'passThrough', 'fill', 'contain' or 'cover'.");
	if (config.transform !== void 0) {
		if (typeof config.transform !== "object" || !config.transform) throw new TypeError("config.transform, when provided, must be an object.");
		if (config.transform.width !== void 0 && (!Number.isInteger(config.transform.width) || config.transform.width <= 0)) throw new TypeError("config.transform.width, when provided, must be a positive integer.");
		if (config.transform.height !== void 0 && (!Number.isInteger(config.transform.height) || config.transform.height <= 0)) throw new TypeError("config.transform.height, when provided, must be a positive integer.");
		if (config.transform.fit !== void 0 && ![
			"fill",
			"contain",
			"cover"
		].includes(config.transform.fit)) throw new TypeError("config.transform.fit, when provided, must be one of \"fill\", \"contain\", or \"cover\".");
		if (config.transform.width !== void 0 && config.transform.height !== void 0 && config.transform.fit === void 0 && ![
			"fill",
			"contain",
			"cover"
		].includes(config.sizeChangeBehavior)) throw new TypeError("When both config.transform.width and config.transform.height are provided, config.transform.fit must also be provided.");
		if (config.transform.fit !== void 0 && [
			"fill",
			"contain",
			"cover"
		].includes(config.sizeChangeBehavior) && config.transform.fit !== config.sizeChangeBehavior) throw new TypeError("config.transform.fit, when provided, cannot differ from config.sizeChangeBehavior when config.sizeChangeBehavior is 'fill', 'contain' or 'cover', as sizeChangeBehavior already determines the fitting algorithm.");
		if (config.transform.rotate !== void 0 && ![
			0,
			90,
			180,
			270
		].includes(config.transform.rotate)) throw new TypeError("config.transform.rotate, when provided, must be 0, 90, 180 or 270.");
		if (config.transform.flip !== void 0 && typeof config.transform.flip !== "boolean") throw new TypeError("config.transform.flip, when provided, must be a boolean.");
		if (config.transform.crop !== void 0) validateCropRectangle(config.transform.crop, "config.transform.");
		if (config.transform.process !== void 0 && typeof config.transform.process !== "function") throw new TypeError("config.transform.process, when provided, must be a function.");
		if (config.transform.frameRate !== void 0 && (!Number.isFinite(config.transform.frameRate) || config.transform.frameRate <= 0)) throw new TypeError("config.transform.frameRate, when provided, must be a finite positive number.");
		if (config.transform.force !== void 0 && typeof config.transform.force !== "boolean") throw new TypeError("config.transform.force, when provided, must be a boolean.");
	}
	if (config.onEncodedPacket !== void 0 && typeof config.onEncodedPacket !== "function") throw new TypeError("config.onEncodedPacket, when provided, must be a function.");
	if (config.onEncoderConfig !== void 0 && typeof config.onEncoderConfig !== "function") throw new TypeError("config.onEncoderConfig, when provided, must be a function.");
	if (config.onEncodedSample !== void 0 && typeof config.onEncodedSample !== "function") throw new TypeError("config.onEncodedSample, when provided, must be a function.");
	validateVideoEncodingAdditionalOptions(config.codec, config);
};
var validateVideoEncodingAdditionalOptions = (codec, options) => {
	if (!options || typeof options !== "object") throw new TypeError("Encoding options must be an object.");
	if (options.alpha !== void 0 && !["discard", "keep"].includes(options.alpha)) throw new TypeError("options.alpha, when provided, must be 'discard' or 'keep'.");
	const bitrateMode = options.bitrateMode;
	if (bitrateMode !== void 0 && !["constant", "variable"].includes(bitrateMode)) throw new TypeError("bitrateMode, when provided, must be 'constant' or 'variable'.");
	if (options.latencyMode !== void 0 && !["quality", "realtime"].includes(options.latencyMode)) throw new TypeError("latencyMode, when provided, must be 'quality' or 'realtime'.");
	if (options.fullCodecString !== void 0 && typeof options.fullCodecString !== "string") throw new TypeError("fullCodecString, when provided, must be a string.");
	if (options.fullCodecString !== void 0 && inferCodecFromCodecString(options.fullCodecString) !== codec) throw new TypeError(`fullCodecString, when provided, must be a string that matches the specified codec (${codec}).`);
	if (options.hardwareAcceleration !== void 0 && ![
		"no-preference",
		"prefer-hardware",
		"prefer-software"
	].includes(options.hardwareAcceleration)) throw new TypeError("hardwareAcceleration, when provided, must be 'no-preference', 'prefer-hardware' or 'prefer-software'.");
	if (options.scalabilityMode !== void 0 && typeof options.scalabilityMode !== "string") throw new TypeError("scalabilityMode, when provided, must be a string.");
	if (options.contentHint !== void 0 && typeof options.contentHint !== "string") throw new TypeError("contentHint, when provided, must be a string.");
};
/**
* Builds the encoder configs to attempt, in order of preference. Multiple configs are returned when a Quality can be
* satisfied by multiple rate control methods (quantizer-based encoding with a bitrate-based fallback).
*/
var buildVideoEncoderConfigs = (options) => {
	const fallbackBitrateMode = options.bitrateMode;
	const rateControl = options.quality._toVideoRateControl(options.codec, options.width, options.height, fallbackBitrateMode);
	const buildConfig = (bitrate, bitrateMode, bitrateEstimate) => ({
		codec: options.fullCodecString ?? buildVideoCodecString(options.codec, options.width, options.height, bitrateEstimate, options.alpha === "keep"),
		width: options.width,
		height: options.height,
		displayWidth: options.squarePixelWidth,
		displayHeight: options.squarePixelHeight,
		bitrate,
		bitrateMode,
		alpha: options.alpha ?? "discard",
		framerate: options.framerate,
		latencyMode: options.latencyMode,
		hardwareAcceleration: options.hardwareAcceleration,
		scalabilityMode: options.scalabilityMode,
		contentHint: options.contentHint,
		...getVideoEncoderConfigExtension(options.codec)
	});
	const candidates = [];
	if (rateControl.quantizer !== null) candidates.push({
		config: buildConfig(void 0, "quantizer", rateControl.bitrate),
		quantizer: rateControl.quantizer
	});
	if (rateControl.bitrateMode !== "quantizer") candidates.push({
		config: buildConfig(rateControl.bitrate, rateControl.bitrateMode, rateControl.bitrate),
		quantizer: null
	});
	assert(candidates.length > 0);
	return candidates;
};
var validateAudioEncodingConfig = (config) => {
	if (!config || typeof config !== "object") throw new TypeError("Encoding config must be an object.");
	if (!AUDIO_CODECS.includes(config.codec)) throw new TypeError(`Invalid audio codec '${config.codec}'. Must be one of: ${AUDIO_CODECS.join(", ")}.`);
	const bitrate = config.bitrate;
	if (config.quality === void 0 && bitrate === void 0 && !(PCM_AUDIO_CODECS.includes(config.codec) || config.codec === "flac")) throw new TypeError("config.quality must be provided for compressed audio codecs.");
	if (config.quality !== void 0 && bitrate !== void 0) throw new TypeError("config.quality and config.bitrate cannot both be provided.");
	if (config.quality !== void 0 && !(config.quality instanceof Quality)) throw new TypeError("config.quality, when provided, must be a Quality.");
	if (bitrate !== void 0 && !(bitrate instanceof Quality) && (!Number.isInteger(bitrate) || bitrate <= 0)) throw new TypeError("config.bitrate, when provided, must be a positive integer or a quality.");
	if (config.transform !== void 0) {
		if (typeof config.transform !== "object" || !config.transform) throw new TypeError("config.transform, when provided, must be an object.");
		if (config.transform.numberOfChannels !== void 0 && (!Number.isInteger(config.transform.numberOfChannels) || config.transform.numberOfChannels <= 0)) throw new TypeError("config.transform.numberOfChannels, when provided, must be a positive integer.");
		if (config.transform.sampleRate !== void 0 && (!Number.isInteger(config.transform.sampleRate) || config.transform.sampleRate <= 0)) throw new TypeError("config.transform.sampleRate, when provided, must be a positive integer.");
		if (config.transform.sampleFormat !== void 0 && ![
			"u8",
			"s16",
			"s32",
			"f32"
		].includes(config.transform.sampleFormat)) throw new TypeError("config.transform.sampleFormat, when provided, must be one of: u8, s16, s32, f32.");
		if (config.transform.process !== void 0 && typeof config.transform.process !== "function") throw new TypeError("config.transform.process, when provided, must be a function.");
	}
	if (config.onEncodedPacket !== void 0 && typeof config.onEncodedPacket !== "function") throw new TypeError("config.onEncodedPacket, when provided, must be a function.");
	if (config.onEncoderConfig !== void 0 && typeof config.onEncoderConfig !== "function") throw new TypeError("config.onEncoderConfig, when provided, must be a function.");
	if (config.onEncodedSample !== void 0 && typeof config.onEncodedSample !== "function") throw new TypeError("config.onEncodedSample, when provided, must be a function.");
	validateAudioEncodingAdditionalOptions(config.codec, config);
};
var validateAudioEncodingAdditionalOptions = (codec, options) => {
	if (!options || typeof options !== "object") throw new TypeError("Encoding options must be an object.");
	const bitrateMode = options.bitrateMode;
	if (bitrateMode !== void 0 && !["constant", "variable"].includes(bitrateMode)) throw new TypeError("bitrateMode, when provided, must be 'constant' or 'variable'.");
	if (options.fullCodecString !== void 0 && typeof options.fullCodecString !== "string") throw new TypeError("fullCodecString, when provided, must be a string.");
	if (options.fullCodecString !== void 0 && inferCodecFromCodecString(options.fullCodecString) !== codec) throw new TypeError(`fullCodecString, when provided, must be a string that matches the specified codec (${codec}).`);
};
var buildAudioEncoderConfig = (options) => {
	const fallbackBitrateMode = options.bitrateMode;
	return {
		codec: options.fullCodecString ?? buildAudioCodecString(options.codec, options.numberOfChannels, options.sampleRate),
		numberOfChannels: options.numberOfChannels,
		sampleRate: options.sampleRate,
		bitrate: options.quality?._toAudioBitrate(options.codec),
		bitrateMode: options.quality?._bitrateMode ?? fallbackBitrateMode,
		...getAudioEncoderConfigExtension(options.codec)
	};
};
/**
* Represents a desired encoding quality. Can express a qualitative quality level, an explicit bitrate, an explicit
* quantizer value, or a combination thereof.
* @group Encoding
* @public
*/
var Quality = class {
	constructor(options) {
		if (typeof options === "number" || typeof options === "string") options = { quality: options };
		if (!options || typeof options !== "object") throw new TypeError("options must be an object.");
		if (options.bitrateMode !== void 0 && !["constant", "variable"].includes(options.bitrateMode)) throw new TypeError("options.bitrateMode, when provided, must be 'constant' or 'variable'.");
		if ("quality" in options) {
			if (typeof options.quality === "string" ? !(options.quality in QUALITY_LEVELS) : typeof options.quality !== "number" || Number.isNaN(options.quality)) throw new TypeError("options.quality must be a number, or one of 'very-low', 'low', 'medium', 'high' or 'very-high'.");
			if (options.preferBitrate !== void 0 && typeof options.preferBitrate !== "boolean") throw new TypeError("options.preferBitrate, when provided, must be a boolean.");
			if ("bitrate" in options || "quantizer" in options) throw new TypeError("options.quality cannot be combined with options.bitrate or options.quantizer.");
			this._quality = typeof options.quality === "string" ? QUALITY_LEVELS[options.quality] : options.quality;
			this._preferBitrate = options.preferBitrate ?? false;
			this._bitrate = void 0;
			this._quantizer = void 0;
		} else {
			if (options.bitrate !== void 0 && (!Number.isInteger(options.bitrate) || options.bitrate <= 0)) throw new TypeError("options.bitrate, when provided, must be a positive integer.");
			if (options.quantizer !== void 0 && (!Number.isInteger(options.quantizer) || options.quantizer < 0)) throw new TypeError("options.quantizer, when provided, must be a non-negative integer.");
			if (options.bitrate === void 0 && options.quantizer === void 0) throw new TypeError("At least one of options.bitrate or options.quantizer must be set.");
			if ("preferBitrate" in options) throw new TypeError("options.preferBitrate can only be combined with options.quality.");
			this._quality = void 0;
			this._preferBitrate = false;
			this._bitrate = options.bitrate;
			this._quantizer = options.quantizer;
		}
		this._bitrateMode = options.bitrateMode;
	}
	/**
	* Determines the rate control methods usable for the given codec.
	* @internal
	*/
	_toVideoRateControl(codec, width, height, fallbackBitrateMode) {
		const quantizerSupport = VIDEO_CODEC_QUANTIZER_SUPPORT[codec];
		let quantizer = null;
		let bitrateMode = this._bitrateMode ?? fallbackBitrateMode ?? "variable";
		if (this._quantizer !== void 0) {
			if (!quantizerSupport) {
				if (this._bitrate === void 0) throw new Error(`Codec '${codec}' does not support quantizer-based encoding. Provide a bitrate in the Quality to define a fallback.`);
			} else if (this._quantizer < quantizerSupport.min || this._quantizer > quantizerSupport.max) {
				if (this._bitrate === void 0) throw new Error(`Quantizer ${this._quantizer} is out of range for codec '${codec}'; must be between ${quantizerSupport.min} and ${quantizerSupport.max}.`);
			} else {
				quantizer = this._quantizer;
				if (this._bitrate === void 0) bitrateMode = "quantizer";
			}
		} else if (this._bitrate === void 0 && quantizerSupport && !this._preferBitrate) {
			assert(this._quality !== void 0);
			quantizer = clamp(Math.round(lerp(quantizerSupport.worst, quantizerSupport.best, this._quality)), quantizerSupport.min, quantizerSupport.max);
		}
		let bitrate;
		if (this._bitrate !== void 0) bitrate = this._bitrate;
		else {
			let quality = this._quality;
			if (quality === void 0) {
				assert(quantizer !== null && quantizerSupport);
				quality = clamp((quantizer - quantizerSupport.worst) / (quantizerSupport.best - quantizerSupport.worst), 0, 1);
			}
			bitrate = computeVideoBitrate(codec, width, height, qualityToBitrateFactor(quality));
		}
		return {
			quantizer,
			bitrate,
			bitrateMode
		};
	}
	/** @internal */
	_toVideoBitrate(codec, width, height) {
		if (this._bitrate !== void 0) return this._bitrate;
		assert(this._quality !== void 0);
		return computeVideoBitrate(codec, width, height, qualityToBitrateFactor(this._quality));
	}
	/** @internal */
	_toAudioBitrate(codec) {
		if (PCM_AUDIO_CODECS.includes(codec) || codec === "flac") return;
		if (this._bitrate !== void 0) return this._bitrate;
		if (this._quality === void 0) throw new Error("This Quality defines neither a quality level nor a bitrate and therefore cannot be used for audio encoding.");
		const factor = qualityToBitrateFactor(this._quality);
		const baseBitrate = {
			aac: 128e3,
			opus: 64e3,
			mp3: 16e4,
			vorbis: 64e3,
			ac3: 384e3,
			eac3: 192e3,
			dts: 768e3
		}[codec];
		if (!baseBitrate) throw new Error(`Unhandled codec: ${codec}`);
		let finalBitrate = baseBitrate * factor;
		if (codec === "aac") finalBitrate = [
			96e3,
			128e3,
			16e4,
			192e3
		].reduce((prev, curr) => Math.abs(curr - finalBitrate) < Math.abs(prev - finalBitrate) ? curr : prev);
		else if (codec === "opus" || codec === "vorbis") finalBitrate = Math.max(6e3, finalBitrate);
		else if (codec === "mp3") finalBitrate = [
			8e3,
			16e3,
			24e3,
			32e3,
			4e4,
			48e3,
			64e3,
			8e4,
			96e3,
			112e3,
			128e3,
			16e4,
			192e3,
			224e3,
			256e3,
			32e4
		].reduce((prev, curr) => Math.abs(curr - finalBitrate) < Math.abs(prev - finalBitrate) ? curr : prev);
		return Math.round(finalBitrate / 1e3) * 1e3;
	}
};
var QUALITY_LEVELS = {
	"very-low": 0,
	"low": .25,
	"medium": .5,
	"high": .75,
	"very-high": 1
};
var VIDEO_CODEC_QUANTIZER_SUPPORT = {
	avc: {
		min: 0,
		max: 51,
		worst: 41,
		best: 16
	},
	hevc: {
		min: 0,
		max: 51,
		worst: 41,
		best: 16
	},
	vp9: {
		min: 0,
		max: 63,
		worst: 52,
		best: 20
	},
	av1: {
		min: 0,
		max: 255,
		worst: 208,
		best: 80
	}
};
/**
* Maps the qualitative 0-1 quality scale to a bitrate multiplier. The curve is a least-squares exponential fit through
* the multipliers historically used by the predefined quality levels (0.3, 0.6, 1, 2, 4).
*/
var qualityToBitrateFactor = (quality) => .3 * Math.exp(2.5538 * quality);
var computeVideoBitrate = (codec, width, height, factor) => {
	const pixels = width * height;
	const referencePixels = 2073600;
	const referenceBitrate = 3e6;
	const finalBitrate = referenceBitrate * Math.pow(pixels / referencePixels, .95) * {
		avc: 1,
		hevc: .6,
		vp9: .6,
		av1: .4,
		vp8: 1.2,
		prores: 22e7 / referenceBitrate
	}[codec] * factor;
	return Math.ceil(finalBitrate / 1e3) * 1e3;
};
/** Builds the per-frame encode options that carry the quantizer value for the given codec. */
var buildQuantizerEncodeOptions = (codec, quantizer) => {
	if (codec === "avc") return { avc: { quantizer } };
	else if (codec === "hevc") return { hevc: { quantizer } };
	else if (codec === "vp9") return { vp9: { quantizer } };
	else if (codec === "av1") return { av1: { quantizer } };
	assert(false);
};
/**
* Checks if the browser is able to encode the given audio codec with the given parameters.
* @group Encoding
* @public
*/
var canEncodeAudio = async (codec, options = {}) => {
	const { numberOfChannels = 2, sampleRate = 48e3, quality, bitrate, ...restOptions } = options;
	if (!AUDIO_CODECS.includes(codec)) return false;
	if (!Number.isInteger(numberOfChannels) || numberOfChannels <= 0) throw new TypeError("numberOfChannels must be a positive integer.");
	if (!Number.isInteger(sampleRate) || sampleRate <= 0) throw new TypeError("sampleRate must be a positive integer.");
	if (quality !== void 0 && !(quality instanceof Quality)) throw new TypeError("quality, when provided, must be a Quality.");
	if (quality !== void 0 && bitrate !== void 0) throw new TypeError("quality and bitrate cannot both be provided.");
	if (bitrate !== void 0 && !(bitrate instanceof Quality) && (!Number.isInteger(bitrate) || bitrate <= 0)) throw new TypeError("bitrate must be a positive integer.");
	validateAudioEncodingAdditionalOptions(codec, restOptions);
	const encoderConfig = buildAudioEncoderConfig({
		codec,
		numberOfChannels,
		sampleRate,
		quality: resolveQuality(quality, bitrate) ?? new Quality("medium"),
		...restOptions
	});
	const key = JSON.stringify(encoderConfig);
	const memoized = canEncodeAudioMemo.get(key);
	if (memoized) return memoized;
	const promise = (async () => {
		if (customAudioEncoders.some((x) => x.supports(codec, encoderConfig))) return true;
		if (PCM_AUDIO_CODECS.includes(codec)) return true;
		if (typeof AudioEncoder === "undefined") return false;
		try {
			return (await AudioEncoder.isConfigSupported(encoderConfig)).supported === true;
		} catch {
			return false;
		}
	})();
	canEncodeAudioMemo.set(key, promise);
	return promise;
};
/**
* Resolves the `quality` and deprecated `bitrate` fields from the public API into a {@link Quality}, the norm used
* internally.
*/
var resolveQuality = (quality, bitrate) => {
	if (quality !== void 0) return quality;
	if (bitrate === void 0) return;
	return bitrate instanceof Quality ? bitrate : new Quality({ bitrate });
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/custom-coder.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
/**
* Base class for custom video encoders. To add your own custom video encoder, extend this class, implement the
* abstract methods and static `supports` method, and register the encoder using {@link registerEncoder}.
* @group Custom coders
* @public
*/
var CustomVideoEncoder = class {
	/** Returns true if and only if the encoder can encode the given codec configuration. */
	static supports(codec, config) {
		return false;
	}
};
/**
* Base class for custom audio encoders. To add your own custom audio encoder, extend this class, implement the
* abstract methods and static `supports` method, and register the encoder using {@link registerEncoder}.
* @group Custom coders
* @public
*/
var CustomAudioEncoder = class {
	/** Returns true if and only if the encoder can encode the given codec configuration. */
	static supports(codec, config) {
		return false;
	}
};
var customVideoDecoders = [];
var customAudioDecoders = [];
var customVideoEncoders = [];
var customAudioEncoders = [];
/**
* Registers a custom video or audio encoder. Registered encoders will automatically be used for encoding whenever
* possible.
* @group Custom coders
* @public
*/
var registerEncoder = (encoder) => {
	if (encoder.prototype instanceof CustomVideoEncoder) {
		const casted = encoder;
		if (customVideoEncoders.includes(casted)) {
			Logging._warn("Video encoder already registered.");
			return;
		}
		customVideoEncoders.push(casted);
		canEncodeVideoMemo.clear();
	} else if (encoder.prototype instanceof CustomAudioEncoder) {
		const casted = encoder;
		if (customAudioEncoders.includes(casted)) {
			Logging._warn("Audio encoder already registered.");
			return;
		}
		customAudioEncoders.push(casted);
		canEncodeAudioMemo.clear();
	} else throw new TypeError("Encoder must be a CustomVideoEncoder or CustomAudioEncoder.");
};
//#endregion
export { deserializeAvcDecoderConfigurationRecord as $, roundToDivisor as $n, TextDecoder as $t, extractAudioCodecString as A, isIso639Dash2LanguageCode as An, serializeHevcDecoderConfigurationRecord as At, AC3_ACMOD_CHANNEL_COUNTS as B, matrixIsFlipped as Bn, COLOR_PRIMARIES_MAP as Bt, DTS_FOURCCS as C, ilog as Cn, parseHevcSps as Ct, PRORES_FOURCCS as D, isCodecReclaimedError as Dn, readVorbisComments as Dt, PCM_AUDIO_CODECS as E, isChromium as En, parseOpusTocByte as Et, inferCodecFromCodecString as F, isWebKit as Fn, buildAacAudioSpecificConfig as Ft, EAC3_NUMBLKS_TABLE as G, normalizeRotation as Gn, EventEmitter as Gt, AC3_SAMPLES_PER_FRAME as H, missingWebCodecsClassMessage as Hn, CallSerializer as Ht, parsePcmCodec as I, joinPaths as In, parseAacAudioSpecificConfig as It, addAvcBitstreamRestriction as J, readExpGolomb as Jn, MATRIX_COEFFICIENTS_MAP as Jt, FlacBlockType as K, polyfillSymbolDispose as Kn, HEX_STRING_REGEX as Kt, validateAudioChunkMetadata as L, keyValueIterator as Ln, Bitstream as Lt, extractVideoCodecString as M, isRecordStringString as Mn, AC3_SAMPLE_RATES as Mt, generateAv1CodecConfigurationFromCodecString as N, isThenable as Nn, aacChannelMap as Nt, SUBTITLE_CODECS as O, isFirefox as On, sanitizeHevcPacketForChromium as Ot, generateVp9CodecConfigurationFromCodecString as P, isU32 as Pn, aacFrequencyTable as Pt, concatNalUnitsInLengthPrefixed as Q, roundIfAlmostInteger as Qn, TRANSFER_CHARACTERISTICS_MAP_INVERSE as Qt, validateSubtitleMetadata as R, last as Rn, Logging as Rt, AUDIO_CODECS as S, hexStringToBytes as Sn, parseEac3SyncFrame as St, OPUS_SAMPLE_RATE as T, insertSorted as Tn, parseOpusIdentificationHeader as Tt, AvcNalUnitType as U, multiplyMatrices as Un, DEG_TO_RAD as Ut, AC3_FRAME_SIZES as V, mergeRequestInit as Vn, COLOR_PRIMARIES_MAP_INVERSE as Vt, DTS_EXSS_MAX_HEADER_SIZE as W, normalizeHeaders as Wn, EMPTY_COLOR_SPACE as Wt, buildDtsSpecificBox as X, retriedFetch as Xn, RAD_TO_DEG as Xt, av1CodecInfoHasColorInfo as Y, removeItem as Yn, MATRIX_COEFFICIENTS_MAP_INVERSE as Yt, concatAvcNalUnits as Z, rotationMatrix as Zn, TRANSFER_CHARACTERISTICS_MAP as Zt, clampCropRectangle as _, findLastIndex as _n, parseDtsCoreFrameHeader as _t, customVideoEncoders as a, binarySearchExact as an, textEncoder as ar, extractHevcDecoderConfigurationRecord as at, EncodedPacket as b, getQueryParameter as bn, parseDtsSpecificBox as bt, buildQuantizerEncodeOptions as c, centeredTransformationMatrix as cn, toDataView as cr, extractProresCodecInfoFromPacket as ct, resolveQuality as d, coalesceIndex as dn, validateAnyIterable as dr, getEac3SampleRate as dt, arrayArgmin as en, scaleMatrix as er, deserializeHevcDecoderConfigurationRecord as et, validateAudioEncodingConfig as f, colorSpaceIsComplete as fn, wait as fr, iterateAvcNalUnits as ft, audioSampleToInterleavedFormat as g, findLast as gn, parseAvcSps as gt, VideoSample as h, extractRotationFromMatrix as hn, parseAc3SyncFrame as ht, customVideoDecoders as i, base64ToBytes as in, textDecoder as ir, extractDtsFourCcFromPacket as it, extractColorSpace as j, isNumber as jn, vp9CodecInfoHasColorInfo as jt, VIDEO_CODECS as k, isI32 as kn, serializeAvcDecoderConfigurationRecord as kt, buildVideoEncoderConfigs as l, clamp as ln, toUint8Array as lr, extractVp9CodecInfoFromPacket as lt, AudioSample as m, computeRationalApproximation as mn, iterateNalUnitsInAnnexB as mt, customAudioDecoders as n, assert as nn, setUint24 as nr, extractAv1CodecInfoFromPacket as nt, registerEncoder as o, binarySearchLessOrEqual as on, toArray as or, extractNalUnitTypeForAvc as ot, validateVideoEncodingConfig as p, colorSpaceIsEmpty as pn, writeBits as pr, iterateHevcNalUnits as pt, HevcNalUnitType as q, promiseWithResolvers as qn, IDENTITY_MATRIX as qt, customAudioEncoders as r, assertNever as rn, simplifyRational as rr, extractAvcDecoderConfigurationRecord as rt, buildAudioEncoderConfig as s, bytesToHexString as sn, toAsyncIterator as sr, extractNalUnitTypeForHevc as st, CustomAudioEncoder as t, arrayCount as tn, setInt24 as tr, determineVideoPacketType as tt, canEncodeAudio as u, closedIntervalsOverlap as un, uint8ArraysAreEqual as ur, getEac3ChannelCount as ut, toInterleavedAudioFormat as v, floorToDivisor as vn, parseDtsExssHeader as vt, NON_PCM_AUDIO_CODECS as w, imageMimeTypeToExtension as wn, parseModesFromVorbisSetupPacket as wt, PLACEHOLDER_DATA as x, getUint24 as xn, parseEac3Config as xt, validateCropRectangle as y, floorToMultiple as yn, parseDtsFrame as yt, validateVideoChunkMetadata as z, mapAsyncGenerator as zn, AsyncMutex as zt };
