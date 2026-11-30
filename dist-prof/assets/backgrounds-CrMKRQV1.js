import "./rolldown-runtime-B-lAHAz2.js";
import { $ as deserializeAvcDecoderConfigurationRecord, $n as roundToDivisor, $t as TextDecoder, A as extractAudioCodecString, An as isIso639Dash2LanguageCode, B as AC3_ACMOD_CHANNEL_COUNTS, Bn as matrixIsFlipped, C as DTS_FOURCCS, Cn as ilog, Ct as parseHevcSps, D as PRORES_FOURCCS, Dt as readVorbisComments, E as PCM_AUDIO_CODECS, En as isChromium, Et as parseOpusTocByte, F as inferCodecFromCodecString, Fn as isWebKit, G as EAC3_NUMBLKS_TABLE, Gn as normalizeRotation, Gt as EventEmitter, H as AC3_SAMPLES_PER_FRAME, Hn as missingWebCodecsClassMessage, Ht as CallSerializer, I as parsePcmCodec, In as joinPaths, It as parseAacAudioSpecificConfig, J as addAvcBitstreamRestriction, Jn as readExpGolomb, K as FlacBlockType, Kn as polyfillSymbolDispose, Kt as HEX_STRING_REGEX, Lt as Bitstream, M as extractVideoCodecString, Mn as isRecordStringString, Mt as AC3_SAMPLE_RATES, Nn as isThenable, Nt as aacChannelMap, On as isFirefox, Ot as sanitizeHevcPacketForChromium, Pt as aacFrequencyTable, Qn as roundIfAlmostInteger, Qt as TRANSFER_CHARACTERISTICS_MAP_INVERSE, Rn as last, Rt as Logging, S as AUDIO_CODECS, Sn as hexStringToBytes, St as parseEac3SyncFrame, T as OPUS_SAMPLE_RATE, Tn as insertSorted, Tt as parseOpusIdentificationHeader, U as AvcNalUnitType, Un as multiplyMatrices, Ut as DEG_TO_RAD, V as AC3_FRAME_SIZES, Vn as mergeRequestInit, Vt as COLOR_PRIMARIES_MAP_INVERSE, W as DTS_EXSS_MAX_HEADER_SIZE, Wn as normalizeHeaders, Wt as EMPTY_COLOR_SPACE, Xn as retriedFetch, Y as av1CodecInfoHasColorInfo, Yn as removeItem, Yt as MATRIX_COEFFICIENTS_MAP_INVERSE, Z as concatAvcNalUnits, Zn as rotationMatrix, _ as clampCropRectangle, _n as findLastIndex, _t as parseDtsCoreFrameHeader, an as binarySearchExact, ar as textEncoder, at as extractHevcDecoderConfigurationRecord, b as EncodedPacket, bn as getQueryParameter, bt as parseDtsSpecificBox, cn as centeredTransformationMatrix, cr as toDataView, ct as extractProresCodecInfoFromPacket, dn as coalesceIndex, dr as validateAnyIterable, dt as getEac3SampleRate, en as arrayArgmin, er as scaleMatrix, et as deserializeHevcDecoderConfigurationRecord, fn as colorSpaceIsComplete, fr as wait, ft as iterateAvcNalUnits, gn as findLast, gt as parseAvcSps, h as VideoSample, hn as extractRotationFromMatrix, ht as parseAc3SyncFrame, i as customVideoDecoders, in as base64ToBytes, ir as textDecoder, it as extractDtsFourCcFromPacket, j as extractColorSpace, jn as isNumber, jt as vp9CodecInfoHasColorInfo, k as VIDEO_CODECS, kt as serializeAvcDecoderConfigurationRecord, ln as clamp, lr as toUint8Array, lt as extractVp9CodecInfoFromPacket, n as customAudioDecoders, nn as assert, nt as extractAv1CodecInfoFromPacket, on as binarySearchLessOrEqual, ot as extractNalUnitTypeForAvc, pt as iterateHevcNalUnits, q as HevcNalUnitType, qn as promiseWithResolvers, qt as IDENTITY_MATRIX, rn as assertNever, rr as simplifyRational, rt as extractAvcDecoderConfigurationRecord, sn as bytesToHexString, sr as toAsyncIterator, st as extractNalUnitTypeForHevc, tn as arrayCount, tt as determineVideoPacketType, un as closedIntervalsOverlap, ur as uint8ArraysAreEqual, ut as getEac3ChannelCount, vt as parseDtsExssHeader, wt as parseModesFromVorbisSetupPacket, x as PLACEHOLDER_DATA, xn as getUint24, xt as parseEac3Config, y as validateCropRectangle, yn as floorToMultiple, yt as parseDtsFrame, zn as mapAsyncGenerator, zt as AsyncMutex } from "./custom-coder-DKG92Lwu.js";
import { t as require___vite_browser_external } from "./__vite-browser-external-CpiEYJs2.js";
//#region node_modules/mediabunny/dist/modules/src/metadata.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
/**
* Image data with additional metadata.
*
* @group Metadata tags
* @public
*/
var RichImageData = class {
	/** Creates a new {@link RichImageData}. */
	constructor(data, mimeType) {
		this.data = data;
		this.mimeType = mimeType;
		if (!(data instanceof Uint8Array)) throw new TypeError("data must be a Uint8Array.");
		if (typeof mimeType !== "string") throw new TypeError("mimeType must be a string.");
	}
};
/**
* A file attached to a media file.
*
* @group Metadata tags
* @public
*/
var AttachedFile = class {
	/** Creates a new {@link AttachedFile}. */
	constructor(data, mimeType, name, description) {
		this.data = data;
		this.mimeType = mimeType;
		this.name = name;
		this.description = description;
		if (!(data instanceof Uint8Array)) throw new TypeError("data must be a Uint8Array.");
		if (mimeType !== void 0 && typeof mimeType !== "string") throw new TypeError("mimeType, when provided, must be a string.");
		if (name !== void 0 && typeof name !== "string") throw new TypeError("name, when provided, must be a string.");
		if (description !== void 0 && typeof description !== "string") throw new TypeError("description, when provided, must be a string.");
	}
};
var validateMetadataTags = (tags) => {
	if (!tags || typeof tags !== "object") throw new TypeError("tags must be an object.");
	if (tags.title !== void 0 && typeof tags.title !== "string") throw new TypeError("tags.title, when provided, must be a string.");
	if (tags.description !== void 0 && typeof tags.description !== "string") throw new TypeError("tags.description, when provided, must be a string.");
	if (tags.artist !== void 0 && typeof tags.artist !== "string") throw new TypeError("tags.artist, when provided, must be a string.");
	if (tags.album !== void 0 && typeof tags.album !== "string") throw new TypeError("tags.album, when provided, must be a string.");
	if (tags.albumArtist !== void 0 && typeof tags.albumArtist !== "string") throw new TypeError("tags.albumArtist, when provided, must be a string.");
	if (tags.trackNumber !== void 0 && (!Number.isInteger(tags.trackNumber) || tags.trackNumber <= 0)) throw new TypeError("tags.trackNumber, when provided, must be a positive integer.");
	if (tags.tracksTotal !== void 0 && (!Number.isInteger(tags.tracksTotal) || tags.tracksTotal <= 0)) throw new TypeError("tags.tracksTotal, when provided, must be a positive integer.");
	if (tags.discNumber !== void 0 && (!Number.isInteger(tags.discNumber) || tags.discNumber <= 0)) throw new TypeError("tags.discNumber, when provided, must be a positive integer.");
	if (tags.discsTotal !== void 0 && (!Number.isInteger(tags.discsTotal) || tags.discsTotal <= 0)) throw new TypeError("tags.discsTotal, when provided, must be a positive integer.");
	if (tags.genre !== void 0 && typeof tags.genre !== "string") throw new TypeError("tags.genre, when provided, must be a string.");
	if (tags.date !== void 0 && (!(tags.date instanceof Date) || Number.isNaN(tags.date.getTime()))) throw new TypeError("tags.date, when provided, must be a valid Date.");
	if (tags.beatsPerMinute !== void 0 && (!Number.isInteger(tags.beatsPerMinute) || tags.beatsPerMinute <= 0)) throw new TypeError("tags.beatsPerMinute, when provided, must be a positive integer.");
	if (tags.lyrics !== void 0 && typeof tags.lyrics !== "string") throw new TypeError("tags.lyrics, when provided, must be a string.");
	if (tags.images !== void 0) {
		if (!Array.isArray(tags.images)) throw new TypeError("tags.images, when provided, must be an array.");
		for (const image of tags.images) {
			if (!image || typeof image !== "object") throw new TypeError("Each image in tags.images must be an object.");
			if (!(image.data instanceof Uint8Array)) throw new TypeError("Each image.data must be a Uint8Array.");
			if (typeof image.mimeType !== "string") throw new TypeError("Each image.mimeType must be a string.");
			if (![
				"coverFront",
				"coverBack",
				"unknown"
			].includes(image.kind)) throw new TypeError("Each image.kind must be 'coverFront', 'coverBack', or 'unknown'.");
		}
	}
	if (tags.comment !== void 0 && typeof tags.comment !== "string") throw new TypeError("tags.comment, when provided, must be a string.");
	if (tags.raw !== void 0) {
		if (!tags.raw || typeof tags.raw !== "object") throw new TypeError("tags.raw, when provided, must be an object.");
		for (const value of Object.values(tags.raw)) if (value !== null && typeof value !== "string" && !(Array.isArray(value) && value.every((x) => typeof x === "string")) && !(value instanceof Uint8Array) && !(value instanceof RichImageData) && !(value instanceof AttachedFile) && !isRecordStringString(value)) throw new TypeError("Each value in tags.raw must be a string, string array, Uint8Array, RichImageData, AttachedFile, Record<string, string>, or null.");
	}
};
var DEFAULT_TRACK_DISPOSITION = {
	default: true,
	primary: true,
	forced: false,
	original: false,
	commentary: false,
	hearingImpaired: false,
	visuallyImpaired: false
};
var validateTrackDisposition = (disposition) => {
	if (!disposition || typeof disposition !== "object") throw new TypeError("disposition must be an object.");
	if (disposition.default !== void 0 && typeof disposition.default !== "boolean") throw new TypeError("disposition.default must be a boolean.");
	if (disposition.primary !== void 0 && typeof disposition.primary !== "boolean") throw new TypeError("disposition.primary must be a boolean.");
	if (disposition.forced !== void 0 && typeof disposition.forced !== "boolean") throw new TypeError("disposition.forced must be a boolean.");
	if (disposition.original !== void 0 && typeof disposition.original !== "boolean") throw new TypeError("disposition.original must be a boolean.");
	if (disposition.commentary !== void 0 && typeof disposition.commentary !== "boolean") throw new TypeError("disposition.commentary must be a boolean.");
	if (disposition.hearingImpaired !== void 0 && typeof disposition.hearingImpaired !== "boolean") throw new TypeError("disposition.hearingImpaired must be a boolean.");
	if (disposition.visuallyImpaired !== void 0 && typeof disposition.visuallyImpaired !== "boolean") throw new TypeError("disposition.visuallyImpaired must be a boolean.");
};
//#endregion
//#region node_modules/mediabunny/dist/modules/shared/mp3-misc.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var SAMPLING_RATES = [
	44100,
	48e3,
	32e3
];
var KILOBIT_RATES = [
	-1,
	-1,
	-1,
	-1,
	-1,
	-1,
	-1,
	-1,
	-1,
	-1,
	-1,
	-1,
	-1,
	-1,
	-1,
	-1,
	-1,
	32,
	40,
	48,
	56,
	64,
	80,
	96,
	112,
	128,
	160,
	192,
	224,
	256,
	320,
	-1,
	-1,
	32,
	48,
	56,
	64,
	80,
	96,
	112,
	128,
	160,
	192,
	224,
	256,
	320,
	384,
	-1,
	-1,
	32,
	64,
	96,
	128,
	160,
	192,
	224,
	256,
	288,
	320,
	352,
	384,
	416,
	448,
	-1,
	-1,
	-1,
	-1,
	-1,
	-1,
	-1,
	-1,
	-1,
	-1,
	-1,
	-1,
	-1,
	-1,
	-1,
	-1,
	-1,
	-1,
	8,
	16,
	24,
	32,
	40,
	48,
	56,
	64,
	80,
	96,
	112,
	128,
	144,
	160,
	-1,
	-1,
	8,
	16,
	24,
	32,
	40,
	48,
	56,
	64,
	80,
	96,
	112,
	128,
	144,
	160,
	-1,
	-1,
	32,
	48,
	56,
	64,
	80,
	96,
	112,
	128,
	144,
	160,
	176,
	192,
	224,
	256,
	-1
];
var computeMp3FrameSize = (lowSamplingFrequency, layer, bitrate, sampleRate, padding) => {
	if (layer === 0) return 0;
	else if (layer === 1) return Math.floor(144 * bitrate / (sampleRate << lowSamplingFrequency)) + padding;
	else if (layer === 2) return Math.floor(144 * bitrate / sampleRate) + padding;
	else return (Math.floor(12 * bitrate / sampleRate) + padding) * 4;
};
var computeAverageMp3FrameSize = (lowSamplingFrequency, layer, bitrate, sampleRate) => {
	if (layer === 0) return 0;
	else if (layer === 1) return 144 * bitrate / (sampleRate << lowSamplingFrequency);
	else if (layer === 2) return 144 * bitrate / sampleRate;
	else return 12 * bitrate / sampleRate * 4;
};
var getXingOffset = (mpegVersionId, channel) => {
	return mpegVersionId === 3 ? channel === 3 ? 21 : 36 : channel === 3 ? 13 : 21;
};
var readMp3FrameHeader = (word, remainingBytes) => {
	const firstByte = word >>> 24;
	const secondByte = word >>> 16 & 255;
	const thirdByte = word >>> 8 & 255;
	const fourthByte = word & 255;
	if (firstByte !== 255 && secondByte !== 255 && thirdByte !== 255 && fourthByte !== 255) return {
		header: null,
		bytesAdvanced: 4
	};
	if (firstByte !== 255) return {
		header: null,
		bytesAdvanced: 1
	};
	if ((secondByte & 224) !== 224) return {
		header: null,
		bytesAdvanced: 1
	};
	let lowSamplingFrequency = 0;
	let mpeg25 = 0;
	if (secondByte & 16) lowSamplingFrequency = secondByte & 8 ? 0 : 1;
	else {
		lowSamplingFrequency = 1;
		mpeg25 = 1;
	}
	const mpegVersionId = secondByte >> 3 & 3;
	const layer = secondByte >> 1 & 3;
	const bitrateIndex = thirdByte >> 4 & 15;
	const frequencyIndex = (thirdByte >> 2 & 3) % 3;
	const padding = thirdByte >> 1 & 1;
	const channel = fourthByte >> 6 & 3;
	const modeExtension = fourthByte >> 4 & 3;
	const copyright = fourthByte >> 3 & 1;
	const original = fourthByte >> 2 & 1;
	const emphasis = fourthByte & 3;
	const kilobitRate = KILOBIT_RATES[lowSamplingFrequency * 16 * 4 + layer * 16 + bitrateIndex];
	if (kilobitRate === -1) return {
		header: null,
		bytesAdvanced: 1
	};
	const bitrate = kilobitRate * 1e3;
	const sampleRate = SAMPLING_RATES[frequencyIndex] >> lowSamplingFrequency + mpeg25;
	const frameLength = computeMp3FrameSize(lowSamplingFrequency, layer, bitrate, sampleRate, padding);
	if (remainingBytes !== null && remainingBytes < frameLength) return {
		header: null,
		bytesAdvanced: 1
	};
	let audioSamplesInFrame;
	if (mpegVersionId === 3) audioSamplesInFrame = layer === 3 ? 384 : 1152;
	else if (layer === 3) audioSamplesInFrame = 384;
	else if (layer === 2) audioSamplesInFrame = 1152;
	else audioSamplesInFrame = 576;
	return {
		header: {
			totalSize: frameLength,
			mpegVersionId,
			lowSamplingFrequency,
			layer,
			bitrate,
			frequencyIndex,
			sampleRate,
			channel,
			modeExtension,
			copyright,
			original,
			emphasis,
			audioSamplesInFrame
		},
		bytesAdvanced: 1
	};
};
var decodeSynchsafe = (synchsafed) => {
	let mask = 2130706432;
	let unsynchsafed = 0;
	while (mask !== 0) {
		unsynchsafed >>= 1;
		unsynchsafed |= synchsafed & mask;
		mask >>= 8;
	}
	return unsynchsafed;
};
var XingFlags;
(function(XingFlags) {
	XingFlags[XingFlags["FrameCount"] = 1] = "FrameCount";
	XingFlags[XingFlags["FileSize"] = 2] = "FileSize";
	XingFlags[XingFlags["Toc"] = 4] = "Toc";
})(XingFlags || (XingFlags = {}));
var getMp3ChannelCount = (channel) => {
	return channel === 3 ? 1 : 2;
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/demuxer.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var Demuxer = class {
	constructor(input) {
		this.input = input;
	}
	dispose() {}
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/isobmff/isobmff-misc.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var buildIsobmffMimeType = (info) => {
	let string = (info.hasVideo ? "video/" : info.hasAudio ? "audio/" : "application/") + (info.isQuickTime ? "quicktime" : "mp4");
	if (info.codecStrings.length > 0) {
		const uniqueCodecMimeTypes = [...new Set(info.codecStrings)];
		string += `; codecs="${uniqueCodecMimeTypes.join(", ")}"`;
	}
	return string;
};
var parsePsshBoxContents = (contents) => {
	const view = toDataView(contents);
	let pos = 0;
	const version = view.getUint8(pos);
	pos += 1;
	pos += 3;
	const systemId = bytesToHexString(contents.subarray(pos, pos + 16));
	pos += 16;
	let keyIds = null;
	if (version > 0) {
		const kidCount = view.getUint32(pos);
		pos += 4;
		if (kidCount > 0) {
			keyIds = [];
			for (let i = 0; i < kidCount; i++) {
				keyIds.push(bytesToHexString(contents.subarray(pos, pos + 16)));
				pos += 16;
			}
		}
	}
	const dataSize = view.getUint32(pos);
	pos += 4;
	return {
		systemId,
		keyIds,
		data: contents.slice(pos, pos + dataSize)
	};
};
var psshBoxesAreEqual = (a, b) => a.systemId === b.systemId && uint8ArraysAreEqual(a.data, b.data);
//#endregion
//#region node_modules/mediabunny/dist/modules/src/isobmff/isobmff-reader.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var readBoxHeader = (slice) => {
	let totalSize = readU32Be(slice);
	const name = readAscii(slice, 4);
	let headerSize = 8;
	if (totalSize === 1) {
		totalSize = readU64Be(slice);
		headerSize = 16;
	}
	const contentSize = totalSize - headerSize;
	if (contentSize < 0) return null;
	return {
		name,
		totalSize,
		headerSize,
		contentSize
	};
};
var readFixed_16_16 = (slice) => {
	return readI32Be(slice) / 65536;
};
var readFixed_2_30 = (slice) => {
	return readI32Be(slice) / 1073741824;
};
var readIsomVariableInteger = (slice) => {
	let result = 0;
	for (let i = 0; i < 4; i++) {
		result <<= 7;
		const nextByte = readU8(slice);
		result |= nextByte & 127;
		if ((nextByte & 128) === 0) break;
	}
	return result;
};
var readMetadataStringShort = (slice) => {
	let stringLength = readU16Be(slice);
	slice.skip(2);
	stringLength = Math.min(stringLength, slice.remainingLength);
	return textDecoder.decode(readBytes(slice, stringLength));
};
var readDataBox = (slice) => {
	const header = readBoxHeader(slice);
	if (!header || header.name !== "data") return null;
	if (slice.remainingLength < 8) return null;
	const typeIndicator = readU32Be(slice);
	slice.skip(4);
	const data = readBytes(slice, header.contentSize - 8);
	switch (typeIndicator) {
		case 1: return textDecoder.decode(data);
		case 2: return new TextDecoder("utf-16be").decode(data);
		case 13: return new RichImageData(data, "image/jpeg");
		case 14: return new RichImageData(data, "image/png");
		case 27: return new RichImageData(data, "image/bmp");
		default: return data;
	}
};
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var Te4 = /* @__PURE__ */ new Uint32Array(256);
var Td0 = /* @__PURE__ */ new Uint32Array(256);
var Td1 = /* @__PURE__ */ new Uint32Array(256);
var Td2 = /* @__PURE__ */ new Uint32Array(256);
var Td3 = /* @__PURE__ */ new Uint32Array(256);
var Td4 = /* @__PURE__ */ new Uint32Array(256);
var rcon = /* @__PURE__ */ new Uint32Array(10);
var tablesGenerated = false;
var generateAesTables = () => {
	const sbox = /* @__PURE__ */ new Uint8Array(256);
	const log = /* @__PURE__ */ new Uint8Array(256);
	const pow = /* @__PURE__ */ new Uint8Array(256);
	for (let i = 0, p = 1; i < 256; i++) {
		pow[i] = p;
		log[p] = i;
		p = p ^ p << 1 ^ (p & 128 ? 283 : 0);
	}
	const mul = (a, b) => a && b ? pow[(log[a] + log[b]) % 255] : 0;
	sbox[0] = 99;
	for (let i = 1; i < 256; i++) {
		const x = pow[255 - log[i]];
		let s = x ^ x << 1 ^ x << 2 ^ x << 3 ^ x << 4;
		s = s >>> 8 ^ s & 255 ^ 99;
		sbox[i] = s;
	}
	for (let i = 0; i < 256; i++) {
		const s = sbox[i];
		const is = sbox.indexOf(i);
		Te4[i] = s << 24 | s << 16 | s << 8 | s;
		Td4[i] = is << 24 | is << 16 | is << 8 | is;
		const b0 = mul(is, 14);
		const b1 = mul(is, 9);
		const b2 = mul(is, 13);
		const b3 = mul(is, 11);
		const w = b0 << 24 | b1 << 16 | b2 << 8 | b3;
		Td0[i] = w;
		Td1[i] = w >>> 8 | w << 24;
		Td2[i] = w >>> 16 | w << 16;
		Td3[i] = w >>> 24 | w << 8;
	}
	let r = 1;
	for (let i = 0; i < 10; i++) {
		rcon[i] = r << 24;
		r = r << 1 ^ (r & 128 ? 283 : 0);
	}
	tablesGenerated = true;
};
/** A context for doing AES-128-CBC operations. Better than the Web Crypto API since we can stream it. */
var Aes128CbcContext = class {
	constructor() {
		this.roundkey = /* @__PURE__ */ new Uint32Array(44);
		this.iv = new Uint32Array(16 / Uint32Array.BYTES_PER_ELEMENT);
		this.in = /* @__PURE__ */ new Uint8Array(16);
		this.out = /* @__PURE__ */ new Uint8Array(16);
		this.inView = new DataView(this.in.buffer);
		this.outView = new DataView(this.out.buffer);
	}
	init({ key, iv }) {
		assert(key.byteLength === 16);
		assert(iv.byteLength === 16);
		if (!tablesGenerated) generateAesTables();
		const keyView = new DataView(key.buffer, key.byteOffset, key.byteLength);
		const ivView = new DataView(iv.buffer, iv.byteOffset, iv.byteLength);
		this.roundkey[0] = keyView.getUint32(0, false);
		this.roundkey[1] = keyView.getUint32(4, false);
		this.roundkey[2] = keyView.getUint32(8, false);
		this.roundkey[3] = keyView.getUint32(12, false);
		this.iv[0] = ivView.getUint32(0, false);
		this.iv[1] = ivView.getUint32(4, false);
		this.iv[2] = ivView.getUint32(8, false);
		this.iv[3] = ivView.getUint32(12, false);
		for (let index = 4; index < 44; index += 4) {
			const temp = this.roundkey[index - 1];
			this.roundkey[index] = this.roundkey[index - 4] ^ Te4[temp >>> 16 & 255] & 4278190080 ^ Te4[temp >>> 8 & 255] & 16711680 ^ Te4[temp >>> 0 & 255] & 65280 ^ Te4[temp >>> 24 & 255] & 255 ^ rcon[index / 4 - 1];
			this.roundkey[index + 1] = this.roundkey[index - 3] ^ this.roundkey[index];
			this.roundkey[index + 2] = this.roundkey[index - 2] ^ this.roundkey[index + 1];
			this.roundkey[index + 3] = this.roundkey[index - 1] ^ this.roundkey[index + 2];
		}
		for (let i = 0, j = 40; i < j; i += 4, j -= 4) for (let k = 0; k < 4; k++) {
			const temp = this.roundkey[i + k];
			this.roundkey[i + k] = this.roundkey[j + k];
			this.roundkey[j + k] = temp;
		}
		for (let index = 4; index < 40; index += 4) for (let k = 0; k < 4; k++) {
			const rk = this.roundkey[index + k];
			this.roundkey[index + k] = Td0[Te4[rk >>> 24 & 255] & 255] ^ Td1[Te4[rk >>> 16 & 255] & 255] ^ Td2[Te4[rk >>> 8 & 255] & 255] ^ Td3[Te4[rk >>> 0 & 255] & 255];
		}
	}
	decrypt() {
		let s0 = this.inView.getUint32(0, false) ^ this.roundkey[0];
		let s1 = this.inView.getUint32(4, false) ^ this.roundkey[1];
		let s2 = this.inView.getUint32(8, false) ^ this.roundkey[2];
		let s3 = this.inView.getUint32(12, false) ^ this.roundkey[3];
		const temp0 = this.inView.getUint32(0, false);
		const temp1 = this.inView.getUint32(4, false);
		const temp2 = this.inView.getUint32(8, false);
		const temp3 = this.inView.getUint32(12, false);
		let t0, t1, t2, t3;
		for (let round = 1; round < 10; round++) {
			const offset = round * 4;
			t0 = Td0[s0 >>> 24] ^ Td1[s3 >>> 16 & 255] ^ Td2[s2 >>> 8 & 255] ^ Td3[s1 & 255] ^ this.roundkey[offset];
			t1 = Td0[s1 >>> 24] ^ Td1[s0 >>> 16 & 255] ^ Td2[s3 >>> 8 & 255] ^ Td3[s2 & 255] ^ this.roundkey[offset + 1];
			t2 = Td0[s2 >>> 24] ^ Td1[s1 >>> 16 & 255] ^ Td2[s0 >>> 8 & 255] ^ Td3[s3 & 255] ^ this.roundkey[offset + 2];
			t3 = Td0[s3 >>> 24] ^ Td1[s2 >>> 16 & 255] ^ Td2[s1 >>> 8 & 255] ^ Td3[s0 & 255] ^ this.roundkey[offset + 3];
			s0 = t0;
			s1 = t1;
			s2 = t2;
			s3 = t3;
		}
		const f0 = Td4[s0 >>> 24 & 255] & 4278190080 ^ Td4[s3 >>> 16 & 255] & 16711680 ^ Td4[s2 >>> 8 & 255] & 65280 ^ Td4[s1 >>> 0 & 255] & 255 ^ this.roundkey[40];
		const f1 = Td4[s1 >>> 24 & 255] & 4278190080 ^ Td4[s0 >>> 16 & 255] & 16711680 ^ Td4[s3 >>> 8 & 255] & 65280 ^ Td4[s2 >>> 0 & 255] & 255 ^ this.roundkey[41];
		const f2 = Td4[s2 >>> 24 & 255] & 4278190080 ^ Td4[s1 >>> 16 & 255] & 16711680 ^ Td4[s0 >>> 8 & 255] & 65280 ^ Td4[s3 >>> 0 & 255] & 255 ^ this.roundkey[42];
		const f3 = Td4[s3 >>> 24 & 255] & 4278190080 ^ Td4[s2 >>> 16 & 255] & 16711680 ^ Td4[s1 >>> 8 & 255] & 65280 ^ Td4[s0 >>> 0 & 255] & 255 ^ this.roundkey[43];
		this.outView.setUint32(0, f0 ^ this.iv[0], false);
		this.outView.setUint32(4, f1 ^ this.iv[1], false);
		this.outView.setUint32(8, f2 ^ this.iv[2], false);
		this.outView.setUint32(12, f3 ^ this.iv[3], false);
		this.iv[0] = temp0;
		this.iv[1] = temp1;
		this.iv[2] = temp2;
		this.iv[3] = temp3;
	}
};
var createAes128CbcDecryptStream = (reader, getInit, close) => {
	let initted = false;
	let pos = 0;
	const CHUNK_SIZE = 2 ** 16;
	const BLOCK_SIZE = 16;
	const aesContext = new Aes128CbcContext();
	return new ReadableStream({
		pull: async (controller) => {
			if (!initted) {
				aesContext.init(await getInit());
				initted = true;
			}
			const requestedLength = CHUNK_SIZE + BLOCK_SIZE;
			let nextSlice = reader.requestSliceRange(pos, 0, requestedLength);
			if (isThenable(nextSlice)) nextSlice = await nextSlice;
			if (!nextSlice || nextSlice.length === 0) throw new Error("Invalid ciphertext.");
			const sliceLength = nextSlice.length;
			if (sliceLength % 16 !== 0) throw new Error("Invalid ciphertext.");
			const bytesToRead = sliceLength === requestedLength ? sliceLength - BLOCK_SIZE : sliceLength;
			const input = readBytes(nextSlice, bytesToRead);
			const output = new Uint8Array(bytesToRead);
			for (let i = 0; i < bytesToRead; i += 16) {
				aesContext.in.set(input.subarray(i, i + 16));
				aesContext.decrypt();
				output.set(aesContext.out, i);
			}
			if (bytesToRead < sliceLength) {
				controller.enqueue(output);
				pos += bytesToRead;
			} else {
				const paddingLength = output[bytesToRead - 1];
				if (paddingLength === 0 || paddingLength > 16) throw new Error("Invalid PKCS#7 padding. Incorrect key or corrupted data.");
				const trimmedOutput = output.subarray(0, bytesToRead - paddingLength);
				controller.enqueue(trimmedOutput);
				controller.close();
				close();
			}
		},
		cancel: () => {
			close();
		}
	});
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/isobmff/isobmff-demuxer.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var IsobmffDemuxer = class IsobmffDemuxer extends Demuxer {
	constructor(input) {
		super(input);
		this.moovSlice = null;
		this.currentTrack = null;
		this.tracks = [];
		this.metadataPromise = null;
		this.movieTimescale = -1;
		this.movieDurationInTimescale = -1;
		this.movieMatrix = IDENTITY_MATRIX;
		this.isQuickTime = false;
		this.metadataTags = {};
		this.currentMetadataKeys = null;
		this.isFragmented = false;
		this.fragmentTrackDefaults = [];
		this.psshBoxes = [];
		this.currentFragment = null;
		/**
		* Caches the last fragment that was read. Based on the assumption that there will be multiple reads to the
		* same fragment in quick succession.
		*/
		this.lastReadFragment = null;
		this.decryptionKeyCache = /* @__PURE__ */ new Map();
		this.reader = input._reader;
	}
	async getTrackBackings() {
		await this.readMetadata();
		return this.tracks.map((track) => track.trackBacking);
	}
	async getMimeType() {
		await this.readMetadata();
		const backings = await this.getTrackBackings();
		const codecStrings = await Promise.all(backings.map((x) => x.getDecoderConfig().then((c) => c?.codec ?? null)));
		return buildIsobmffMimeType({
			isQuickTime: this.isQuickTime,
			hasVideo: this.tracks.some((x) => x.info?.type === "video"),
			hasAudio: this.tracks.some((x) => x.info?.type === "audio"),
			codecStrings: codecStrings.filter(Boolean)
		});
	}
	async getMetadataTags() {
		await this.readMetadata();
		return this.metadataTags;
	}
	readMetadata() {
		return this.metadataPromise ??= (async () => {
			let currentPos = 0;
			let lookForMfraBox = false;
			let foundMovieBoxes = false;
			while (true) {
				let slice = this.reader.requestSliceRange(currentPos, 8, 16);
				if (isThenable(slice)) slice = await slice;
				if (!slice) break;
				const startPos = currentPos;
				const boxInfo = readBoxHeader(slice);
				if (!boxInfo) break;
				if (boxInfo.name === "ftyp" || boxInfo.name === "styp") {
					const majorBrand = readAscii(slice, 4);
					this.isQuickTime = majorBrand === "qt  ";
				} else if (boxInfo.name === "moov") {
					let moovSlice = this.reader.requestSlice(slice.filePos, boxInfo.contentSize);
					if (isThenable(moovSlice)) moovSlice = await moovSlice;
					if (!moovSlice) break;
					this.moovSlice = moovSlice;
					this.readContiguousBoxes(this.moovSlice);
					for (const track of this.tracks) {
						const previousSegmentDurationsInSeconds = track.editListPreviousSegmentDurations / this.movieTimescale;
						track.editListOffset -= Math.round(previousSegmentDurationsInSeconds * track.timescale);
					}
					lookForMfraBox = this.isFragmented && this.reader.fileSize !== null && this.reader.fileSize > startPos + boxInfo.totalSize;
					foundMovieBoxes = true;
					break;
				} else if (boxInfo.name === "moof") {
					if (!this.input._initInput) throw new Error("\"moof\" box encountered with no \"moov\" box present; this file is likely a Segment as described in ISO/IEC 14496-12 Section 8.16. A separate init file that contains a \"moov\" box is required to read this file, please provide it using InputOptions.initInput.");
					await this.copyMetadataFromInitInput(this.input._initInput);
					lookForMfraBox = false;
					foundMovieBoxes = true;
					break;
				}
				currentPos = startPos + boxInfo.totalSize;
			}
			if (!foundMovieBoxes && this.input._initInput) await this.copyMetadataFromInitInput(this.input._initInput);
			if (lookForMfraBox) {
				assert(this.reader.fileSize !== null);
				let lastWordSlice = this.reader.requestSlice(this.reader.fileSize - 4, 4);
				if (isThenable(lastWordSlice)) lastWordSlice = await lastWordSlice;
				assert(lastWordSlice);
				const lastWord = readU32Be(lastWordSlice);
				const potentialMfraPos = this.reader.fileSize - lastWord;
				if (potentialMfraPos >= 0 && potentialMfraPos <= this.reader.fileSize - 16) {
					let mfraHeaderSlice = this.reader.requestSliceRange(potentialMfraPos, 8, 16);
					if (isThenable(mfraHeaderSlice)) mfraHeaderSlice = await mfraHeaderSlice;
					if (mfraHeaderSlice) {
						const boxInfo = readBoxHeader(mfraHeaderSlice);
						if (boxInfo && boxInfo.name === "mfra") {
							let mfraSlice = this.reader.requestSlice(mfraHeaderSlice.filePos, boxInfo.contentSize);
							if (isThenable(mfraSlice)) mfraSlice = await mfraSlice;
							if (mfraSlice) this.readContiguousBoxes(mfraSlice);
						}
					}
				}
			}
		})();
	}
	async copyMetadataFromInitInput(initInput) {
		const initDemuxer = await initInput._getDemuxer();
		if (initDemuxer.constructor !== IsobmffDemuxer) throw new Error("Init input must match the input's format.");
		await initDemuxer.readMetadata();
		this.movieTimescale = initDemuxer.movieTimescale;
		this.movieDurationInTimescale = initDemuxer.movieDurationInTimescale;
		this.movieMatrix = initDemuxer.movieMatrix;
		this.metadataTags = initDemuxer.metadataTags;
		this.isFragmented = true;
		this.fragmentTrackDefaults = initDemuxer.fragmentTrackDefaults;
		this.psshBoxes = initDemuxer.psshBoxes;
		for (const foreignTrack of initDemuxer.tracks) {
			const track = {
				id: foreignTrack.id,
				demuxer: this,
				trackBacking: null,
				disposition: foreignTrack.disposition,
				timescale: foreignTrack.timescale,
				durationInMediaTimescale: foreignTrack.durationInMediaTimescale,
				durationInMovieTimescale: foreignTrack.durationInMovieTimescale,
				matrix: foreignTrack.matrix,
				internalCodecId: foreignTrack.internalCodecId,
				name: foreignTrack.name,
				languageCode: foreignTrack.languageCode,
				sampleTableByteOffset: null,
				sampleTable: null,
				fragmentLookupTable: [],
				currentFragmentState: null,
				fragmentPositionCache: [],
				editListPreviousSegmentDurations: foreignTrack.editListPreviousSegmentDurations,
				editListOffset: foreignTrack.editListOffset,
				encryptionInfo: foreignTrack.encryptionInfo,
				encryptionAuxInfo: null,
				frmaCodecString: null,
				maxBitrate: foreignTrack.maxBitrate,
				avgBitrate: foreignTrack.avgBitrate,
				info: foreignTrack.info
			};
			if (foreignTrack.trackBacking) {
				assert(track.info);
				if (track.info.type === "video" && track.info.width !== -1) {
					track.trackBacking = new IsobmffVideoTrackBacking(track);
					this.tracks.push(track);
				} else if (track.info.type === "audio" && track.info.numberOfChannels !== -1) {
					track.trackBacking = new IsobmffAudioTrackBacking(track);
					this.tracks.push(track);
				}
			}
		}
	}
	getSampleTableForTrack(internalTrack) {
		if (internalTrack.sampleTable) return internalTrack.sampleTable;
		const sampleTable = {
			sampleTimingEntries: [],
			sampleCompositionTimeOffsets: [],
			sampleSizes: [],
			keySampleIndices: null,
			chunkOffsets: [],
			sampleToChunk: [],
			presentationTimestamps: null,
			presentationTimestampIndexMap: null
		};
		internalTrack.sampleTable = sampleTable;
		if (internalTrack.sampleTableByteOffset === null) return sampleTable;
		assert(this.moovSlice);
		const stblContainerSlice = this.moovSlice.slice(internalTrack.sampleTableByteOffset);
		this.currentTrack = internalTrack;
		this.traverseBox(stblContainerSlice);
		this.currentTrack = null;
		if (internalTrack.info?.type === "audio" && internalTrack.info.codec && PCM_AUDIO_CODECS.includes(internalTrack.info.codec) && sampleTable.sampleCompositionTimeOffsets.length === 0) {
			assert(internalTrack.info?.type === "audio");
			const pcmInfo = parsePcmCodec(internalTrack.info.codec);
			const newSampleTimingEntries = [];
			const newSampleSizes = [];
			for (let i = 0; i < sampleTable.sampleToChunk.length; i++) {
				const chunkEntry = sampleTable.sampleToChunk[i];
				const nextEntry = sampleTable.sampleToChunk[i + 1];
				const chunkCount = (nextEntry ? nextEntry.startChunkIndex : sampleTable.chunkOffsets.length) - chunkEntry.startChunkIndex;
				for (let j = 0; j < chunkCount; j++) {
					const startSampleIndex = chunkEntry.startSampleIndex + j * chunkEntry.samplesPerChunk;
					const endSampleIndex = startSampleIndex + chunkEntry.samplesPerChunk;
					const startTimingEntryIndex = binarySearchLessOrEqual(sampleTable.sampleTimingEntries, startSampleIndex, (x) => x.startIndex);
					const startTimingEntry = sampleTable.sampleTimingEntries[startTimingEntryIndex];
					const endTimingEntryIndex = binarySearchLessOrEqual(sampleTable.sampleTimingEntries, endSampleIndex, (x) => x.startIndex);
					const endTimingEntry = sampleTable.sampleTimingEntries[endTimingEntryIndex];
					const firstSampleTimestamp = startTimingEntry.startDecodeTimestamp + (startSampleIndex - startTimingEntry.startIndex) * startTimingEntry.delta;
					const delta = endTimingEntry.startDecodeTimestamp + (endSampleIndex - endTimingEntry.startIndex) * endTimingEntry.delta - firstSampleTimestamp;
					const lastSampleTimingEntry = last(newSampleTimingEntries);
					if (lastSampleTimingEntry && lastSampleTimingEntry.delta === delta) lastSampleTimingEntry.count++;
					else newSampleTimingEntries.push({
						startIndex: chunkEntry.startChunkIndex + j,
						startDecodeTimestamp: firstSampleTimestamp,
						count: 1,
						delta
					});
					const chunkSize = chunkEntry.samplesPerChunk * pcmInfo.sampleSize * internalTrack.info.numberOfChannels;
					newSampleSizes.push(chunkSize);
				}
				chunkEntry.startSampleIndex = chunkEntry.startChunkIndex;
				chunkEntry.samplesPerChunk = 1;
			}
			sampleTable.sampleTimingEntries = newSampleTimingEntries;
			sampleTable.sampleSizes = newSampleSizes;
		}
		if (sampleTable.sampleCompositionTimeOffsets.length > 0) {
			sampleTable.presentationTimestamps = [];
			for (const entry of sampleTable.sampleTimingEntries) for (let i = 0; i < entry.count; i++) sampleTable.presentationTimestamps.push({
				presentationTimestamp: entry.startDecodeTimestamp + i * entry.delta,
				sampleIndex: entry.startIndex + i
			});
			for (const entry of sampleTable.sampleCompositionTimeOffsets) for (let i = 0; i < entry.count; i++) {
				const sampleIndex = entry.startIndex + i;
				const sample = sampleTable.presentationTimestamps[sampleIndex];
				if (!sample) continue;
				sample.presentationTimestamp += entry.offset;
			}
			sampleTable.presentationTimestamps.sort((a, b) => a.presentationTimestamp - b.presentationTimestamp);
			sampleTable.presentationTimestampIndexMap = Array(sampleTable.presentationTimestamps.length).fill(-1);
			for (let i = 0; i < sampleTable.presentationTimestamps.length; i++) sampleTable.presentationTimestampIndexMap[sampleTable.presentationTimestamps[i].sampleIndex] = i;
		}
		return sampleTable;
	}
	async readFragment(startPos) {
		if (this.lastReadFragment?.moofOffset === startPos) return this.lastReadFragment;
		let headerSlice = this.reader.requestSliceRange(startPos, 8, 16);
		if (isThenable(headerSlice)) headerSlice = await headerSlice;
		assert(headerSlice);
		const moofBoxInfo = readBoxHeader(headerSlice);
		assert(moofBoxInfo?.name === "moof");
		let entireSlice = this.reader.requestSlice(startPos, moofBoxInfo.totalSize);
		if (isThenable(entireSlice)) entireSlice = await entireSlice;
		assert(entireSlice);
		this.traverseBox(entireSlice);
		const fragment = this.lastReadFragment;
		assert(fragment && fragment.moofOffset === startPos);
		for (const [, trackData] of fragment.trackData) {
			const track = trackData.track;
			const { fragmentPositionCache } = track;
			if (!trackData.startTimestampIsFinal) {
				const lookupEntry = track.fragmentLookupTable.find((x) => x.moofOffset === fragment.moofOffset);
				if (lookupEntry) offsetFragmentTrackDataByTimestamp(trackData, lookupEntry.timestamp);
				else {
					const lastCacheIndex = binarySearchLessOrEqual(fragmentPositionCache, fragment.moofOffset - 1, (x) => x.moofOffset);
					if (lastCacheIndex !== -1) {
						const lastCache = fragmentPositionCache[lastCacheIndex];
						offsetFragmentTrackDataByTimestamp(trackData, lastCache.endTimestamp);
					}
				}
				trackData.startTimestampIsFinal = true;
			}
			const insertionIndex = binarySearchLessOrEqual(fragmentPositionCache, trackData.startTimestamp, (x) => x.startTimestamp);
			if (insertionIndex === -1 || fragmentPositionCache[insertionIndex].moofOffset !== fragment.moofOffset) fragmentPositionCache.splice(insertionIndex + 1, 0, {
				moofOffset: fragment.moofOffset,
				startTimestamp: trackData.startTimestamp,
				endTimestamp: trackData.endTimestamp
			});
			if (trackData.encryptionAuxInfo && track.encryptionInfo) {
				const entries = await resolveEncryptionAuxInfo(this.reader, track.encryptionInfo, trackData.encryptionAuxInfo);
				for (let i = 0; i < Math.min(trackData.samples.length, entries.length); i++) {
					const entry = entries[i];
					trackData.samples[i].encryption = entry;
				}
			}
		}
		return fragment;
	}
	readContiguousBoxes(slice) {
		const startIndex = slice.filePos;
		while (slice.filePos - startIndex <= slice.length - 8) if (!this.traverseBox(slice)) break;
	}
	*iterateContiguousBoxes(slice) {
		const startIndex = slice.filePos;
		while (slice.filePos - startIndex <= slice.length - 8) {
			const startPos = slice.filePos;
			const boxInfo = readBoxHeader(slice);
			if (!boxInfo) break;
			yield {
				boxInfo,
				slice
			};
			slice.filePos = startPos + boxInfo.totalSize;
		}
	}
	traverseBox(slice) {
		const startPos = slice.filePos;
		const boxInfo = readBoxHeader(slice);
		if (!boxInfo) return false;
		const contentStartPos = slice.filePos;
		const boxEndPos = startPos + boxInfo.totalSize;
		switch (boxInfo.name) {
			case "mdia":
			case "minf":
			case "dinf":
			case "mfra":
			case "edts":
			case "sinf":
			case "schi":
				this.readContiguousBoxes(slice.slice(contentStartPos, boxInfo.contentSize));
				break;
			case "mvhd":
				{
					const version = readU8(slice);
					slice.skip(3);
					if (version === 1) {
						slice.skip(16);
						this.movieTimescale = readU32Be(slice);
						this.movieDurationInTimescale = readU64Be(slice);
					} else {
						slice.skip(8);
						this.movieTimescale = readU32Be(slice);
						this.movieDurationInTimescale = readU32Be(slice);
					}
					slice.skip(16);
					this.movieMatrix = readMatrix(slice);
				}
				break;
			case "trak":
				{
					const track = {
						id: -1,
						demuxer: this,
						trackBacking: null,
						disposition: {
							...DEFAULT_TRACK_DISPOSITION,
							primary: false
						},
						info: null,
						timescale: -1,
						durationInMovieTimescale: -1,
						durationInMediaTimescale: -1,
						matrix: IDENTITY_MATRIX,
						internalCodecId: null,
						name: null,
						languageCode: "und",
						sampleTableByteOffset: -1,
						sampleTable: null,
						fragmentLookupTable: [],
						currentFragmentState: null,
						fragmentPositionCache: [],
						editListPreviousSegmentDurations: 0,
						editListOffset: 0,
						encryptionInfo: null,
						encryptionAuxInfo: null,
						frmaCodecString: null,
						maxBitrate: null,
						avgBitrate: null
					};
					this.currentTrack = track;
					this.readContiguousBoxes(slice.slice(contentStartPos, boxInfo.contentSize));
					if (track.id !== -1 && track.timescale !== -1 && track.info !== null) {
						if (track.info.type === "video" && track.info.width !== -1) {
							track.trackBacking = new IsobmffVideoTrackBacking(track);
							this.tracks.push(track);
						} else if (track.info.type === "audio" && track.info.numberOfChannels !== -1) {
							track.trackBacking = new IsobmffAudioTrackBacking(track);
							this.tracks.push(track);
						}
					}
					this.currentTrack = null;
				}
				break;
			case "tkhd":
				{
					const track = this.currentTrack;
					if (!track) break;
					const version = readU8(slice);
					const trackEnabled = !!(readU24Be(slice) & 1);
					track.disposition.default = trackEnabled;
					if (version === 0) {
						slice.skip(8);
						track.id = readU32Be(slice);
						slice.skip(4);
						track.durationInMovieTimescale = readU32Be(slice);
					} else if (version === 1) {
						slice.skip(16);
						track.id = readU32Be(slice);
						slice.skip(4);
						track.durationInMovieTimescale = readU64Be(slice);
					} else throw new Error(`Incorrect track header version ${version}.`);
					slice.skip(16);
					const trackMatrix = readMatrix(slice);
					track.matrix = multiplyMatrices(trackMatrix, this.movieMatrix);
				}
				break;
			case "elst":
				{
					const track = this.currentTrack;
					if (!track) break;
					const version = readU8(slice);
					slice.skip(3);
					let relevantEntryFound = false;
					let previousSegmentDurations = 0;
					const entryCount = readU32Be(slice);
					for (let i = 0; i < entryCount; i++) {
						const segmentDuration = version === 1 ? readU64Be(slice) : readU32Be(slice);
						const mediaTime = version === 1 ? readI64Be(slice) : readI32Be(slice);
						const mediaRate = readFixed_16_16(slice);
						if (relevantEntryFound) {
							Logging._warn("Unsupported edit list: multiple edits are not currently supported. Only using first edit.");
							break;
						}
						if (mediaTime === -1) {
							previousSegmentDurations += segmentDuration;
							continue;
						}
						if (mediaRate !== 1) {
							Logging._warn("Unsupported edit list entry: media rate must be 1.");
							break;
						}
						track.editListPreviousSegmentDurations = previousSegmentDurations;
						track.editListOffset = mediaTime;
						relevantEntryFound = true;
					}
				}
				break;
			case "mdhd":
				{
					const track = this.currentTrack;
					if (!track) break;
					const version = readU8(slice);
					slice.skip(3);
					if (version === 0) {
						slice.skip(8);
						track.timescale = readU32Be(slice);
						track.durationInMediaTimescale = readU32Be(slice);
					} else if (version === 1) {
						slice.skip(16);
						track.timescale = readU32Be(slice);
						track.durationInMediaTimescale = readU64Be(slice);
					}
					let language = readU16Be(slice);
					if (language > 0) {
						track.languageCode = "";
						for (let i = 0; i < 3; i++) {
							track.languageCode = String.fromCharCode(96 + (language & 31)) + track.languageCode;
							language >>= 5;
						}
						if (!isIso639Dash2LanguageCode(track.languageCode)) track.languageCode = "und";
					}
				}
				break;
			case "hdlr":
				{
					const track = this.currentTrack;
					if (!track) break;
					slice.skip(8);
					const handlerType = readAscii(slice, 4);
					if (handlerType === "vide") track.info = {
						type: "video",
						width: -1,
						height: -1,
						squarePixelWidth: -1,
						squarePixelHeight: -1,
						codec: null,
						codecDescription: null,
						colorSpace: { ...EMPTY_COLOR_SPACE },
						avcType: null,
						avcCodecInfo: null,
						hevcCodecInfo: null,
						vp9CodecInfo: null,
						av1CodecInfo: null,
						proresCodecInfo: null,
						proresFormat: null
					};
					else if (handlerType === "soun") track.info = {
						type: "audio",
						numberOfChannels: -1,
						sampleRate: -1,
						codec: null,
						codecDescription: null,
						aacCodecInfo: null,
						dtsFormat: null,
						pcmLittleEndian: false,
						pcmSampleSize: null
					};
				}
				break;
			case "stbl":
				{
					const track = this.currentTrack;
					if (!track) break;
					track.sampleTableByteOffset = startPos;
					this.readContiguousBoxes(slice.slice(contentStartPos, boxInfo.contentSize));
				}
				break;
			case "stsd":
				{
					const track = this.currentTrack;
					if (!track) break;
					if (track.info === null || track.sampleTable) break;
					const stsdVersion = readU8(slice);
					slice.skip(3);
					const entries = readU32Be(slice);
					for (let i = 0; i < entries; i++) {
						const sampleBoxStartPos = slice.filePos;
						const sampleBoxInfo = readBoxHeader(slice);
						if (!sampleBoxInfo) break;
						track.internalCodecId = sampleBoxInfo.name;
						const lowercaseBoxName = sampleBoxInfo.name.toLowerCase();
						if (track.info.type === "video") {
							slice.skip(24);
							track.info.width = readU16Be(slice);
							track.info.height = readU16Be(slice);
							track.info.squarePixelWidth = track.info.width;
							track.info.squarePixelHeight = track.info.height;
							slice.skip(50);
							track.frmaCodecString = null;
							this.readContiguousBoxes(slice.slice(slice.filePos, sampleBoxStartPos + sampleBoxInfo.totalSize - slice.filePos));
							const codecName = lowercaseBoxName === "encv" ? track.frmaCodecString : lowercaseBoxName;
							track.frmaCodecString = null;
							if (codecName === "avc1" || codecName === "avc3") {
								track.info.codec = "avc";
								track.info.avcType = codecName === "avc1" ? 1 : 3;
							} else if (codecName === "hvc1" || codecName === "hev1") track.info.codec = "hevc";
							else if (codecName === "vp08") track.info.codec = "vp8";
							else if (codecName === "vp09") track.info.codec = "vp9";
							else if (codecName === "av01") track.info.codec = "av1";
							else if (PRORES_FOURCCS.includes(lowercaseBoxName)) {
								track.info.codec = "prores";
								track.info.proresFormat = lowercaseBoxName;
							} else if (codecName === null) Logging._warn(`Unknown encrypted video codec due to missing frma box.`);
							else Logging._warn(`Unsupported video codec (sample entry type '${sampleBoxInfo.name}').`);
						} else {
							slice.skip(8);
							const version = readU16Be(slice);
							slice.skip(6);
							let channelCount = readU16Be(slice);
							let sampleSize = readU16Be(slice);
							slice.skip(4);
							let sampleRate = readU32Be(slice) / 65536;
							let lpcmFlags = null;
							if (stsdVersion === 0 && version > 0) {
								if (version === 1) {
									slice.skip(4);
									sampleSize = 8 * readU32Be(slice);
									slice.skip(8);
								} else if (version === 2) {
									slice.skip(4);
									sampleRate = readF64Be(slice);
									channelCount = readU32Be(slice);
									slice.skip(4);
									sampleSize = readU32Be(slice);
									lpcmFlags = readU32Be(slice);
									slice.skip(8);
								}
							}
							track.info.numberOfChannels = channelCount;
							track.info.sampleRate = sampleRate;
							track.frmaCodecString = null;
							this.readContiguousBoxes(slice.slice(slice.filePos, sampleBoxStartPos + sampleBoxInfo.totalSize - slice.filePos));
							const codecName = lowercaseBoxName === "enca" ? track.frmaCodecString : lowercaseBoxName;
							track.frmaCodecString = null;
							if (codecName === "mp4a") {} else if (codecName === "opus") {
								track.info.codec = "opus";
								track.info.sampleRate = OPUS_SAMPLE_RATE;
							} else if (codecName === "flac") track.info.codec = "flac";
							else if (codecName === "ulaw") track.info.codec = "ulaw";
							else if (codecName === "alaw") track.info.codec = "alaw";
							else if (codecName === "ac-3") track.info.codec = "ac3";
							else if (codecName === "ec-3") track.info.codec = "eac3";
							else if (DTS_FOURCCS.includes(codecName)) {
								track.info.codec = "dts";
								track.info.dtsFormat = codecName;
							} else if (codecName === "twos") {
								if (sampleSize === 8) track.info.codec = "pcm-s8";
								else if (sampleSize === 16) track.info.codec = track.info.pcmLittleEndian ? "pcm-s16" : "pcm-s16be";
								else {
									Logging._warn(`Unsupported sample size ${sampleSize} for codec 'twos'.`);
									track.info.codec = null;
								}
							} else if (codecName === "sowt") {
								if (sampleSize === 8) track.info.codec = "pcm-s8";
								else if (sampleSize === 16) track.info.codec = "pcm-s16";
								else {
									Logging._warn(`Unsupported sample size ${sampleSize} for codec 'sowt'.`);
									track.info.codec = null;
								}
							} else if (codecName === "raw ") track.info.codec = "pcm-u8";
							else if (codecName === "in24") track.info.codec = track.info.pcmLittleEndian ? "pcm-s24" : "pcm-s24be";
							else if (codecName === "in32") track.info.codec = track.info.pcmLittleEndian ? "pcm-s32" : "pcm-s32be";
							else if (codecName === "fl32") track.info.codec = track.info.pcmLittleEndian ? "pcm-f32" : "pcm-f32be";
							else if (codecName === "fl64") track.info.codec = track.info.pcmLittleEndian ? "pcm-f64" : "pcm-f64be";
							else if (codecName === "ipcm") {
								const pcmSampleSize = track.info.pcmSampleSize;
								if (track.info.pcmLittleEndian) {
									if (pcmSampleSize === 16) track.info.codec = "pcm-s16";
									else if (pcmSampleSize === 24) track.info.codec = "pcm-s24";
									else if (pcmSampleSize === 32) track.info.codec = "pcm-s32";
									else {
										Logging._warn(`Invalid ipcm sample size ${pcmSampleSize}.`);
										track.info.codec = null;
									}
								} else if (pcmSampleSize === 16) track.info.codec = "pcm-s16be";
								else if (pcmSampleSize === 24) track.info.codec = "pcm-s24be";
								else if (pcmSampleSize === 32) track.info.codec = "pcm-s32be";
								else {
									Logging._warn(`Invalid ipcm sample size ${pcmSampleSize}.`);
									track.info.codec = null;
								}
							} else if (codecName === "fpcm") {
								const pcmSampleSize = track.info.pcmSampleSize;
								if (track.info.pcmLittleEndian) {
									if (pcmSampleSize === 32) track.info.codec = "pcm-f32";
									else if (pcmSampleSize === 64) track.info.codec = "pcm-f64";
									else {
										Logging._warn(`Invalid fpcm sample size ${pcmSampleSize}.`);
										track.info.codec = null;
									}
								} else if (pcmSampleSize === 32) track.info.codec = "pcm-f32be";
								else if (pcmSampleSize === 64) track.info.codec = "pcm-f64be";
								else {
									Logging._warn(`Invalid fpcm sample size ${pcmSampleSize}.`);
									track.info.codec = null;
								}
							} else if (codecName === "lpcm" && lpcmFlags !== null) {
								const bytesPerSample = sampleSize + 7 >> 3;
								const isFloat = Boolean(lpcmFlags & 1);
								const isBigEndian = Boolean(lpcmFlags & 2);
								const sFlags = lpcmFlags & 4 ? -1 : 0;
								if (sampleSize > 0 && sampleSize <= 64) {
									if (isFloat) {
										if (sampleSize === 32) track.info.codec = isBigEndian ? "pcm-f32be" : "pcm-f32";
									} else if (sFlags & 1 << bytesPerSample - 1) {
										if (bytesPerSample === 1) track.info.codec = "pcm-s8";
										else if (bytesPerSample === 2) track.info.codec = isBigEndian ? "pcm-s16be" : "pcm-s16";
										else if (bytesPerSample === 3) track.info.codec = isBigEndian ? "pcm-s24be" : "pcm-s24";
										else if (bytesPerSample === 4) track.info.codec = isBigEndian ? "pcm-s32be" : "pcm-s32";
									} else if (bytesPerSample === 1) track.info.codec = "pcm-u8";
								}
								if (track.info.codec === null) Logging._warn("Unsupported PCM format.");
							} else if (codecName === null) Logging._warn(`Unknown encrypted audio codec due to missing frma box.`);
							else Logging._warn(`Unsupported audio codec (sample entry type '${sampleBoxInfo.name}').`);
						}
						slice.filePos = sampleBoxStartPos + sampleBoxInfo.totalSize;
					}
				}
				break;
			case "frma":
				{
					const track = this.currentTrack;
					if (!track) break;
					track.frmaCodecString = readAscii(slice, 4).toLowerCase();
				}
				break;
			case "schm":
				{
					const track = this.currentTrack;
					if (!track) break;
					slice.skip(4);
					const schemeType = readAscii(slice, 4);
					if (schemeType === "cenc" || schemeType === "cens" || schemeType === "cbcs") track.encryptionInfo = {
						scheme: schemeType,
						defaultKid: null,
						defaultIsProtected: null,
						defaultPerSampleIvSize: null,
						defaultConstantIv: null,
						defaultCryptByteBlock: null,
						defaultSkipByteBlock: null
					};
					else Logging._warn(`Unsupported encryption scheme '${schemeType}'.`);
				}
				break;
			case "tenc":
				{
					const track = this.currentTrack;
					if (!track || !track.encryptionInfo) break;
					const version = readU8(slice);
					slice.skip(3);
					slice.skip(1);
					const patternByte = readU8(slice);
					if (version > 0) {
						track.encryptionInfo.defaultCryptByteBlock = patternByte >> 4;
						track.encryptionInfo.defaultSkipByteBlock = patternByte & 15;
					} else {
						track.encryptionInfo.defaultCryptByteBlock = 0;
						track.encryptionInfo.defaultSkipByteBlock = 0;
					}
					track.encryptionInfo.defaultIsProtected = readU8(slice) !== 0;
					track.encryptionInfo.defaultPerSampleIvSize = readU8(slice);
					track.encryptionInfo.defaultKid = bytesToHexString(readBytes(slice, 16));
					if (track.encryptionInfo.defaultIsProtected && track.encryptionInfo.defaultPerSampleIvSize === 0) {
						const constantIvSize = readU8(slice);
						const constantIv = /* @__PURE__ */ new Uint8Array(16);
						constantIv.set(readBytes(slice, constantIvSize), 0);
						track.encryptionInfo.defaultConstantIv = constantIv;
					}
				}
				break;
			case "avcC":
				{
					const track = this.currentTrack;
					if (!track) break;
					assert(track.info);
					if (boxInfo.contentSize === 0) break;
					track.info.codecDescription = readBytes(slice, boxInfo.contentSize);
					const sps = deserializeAvcDecoderConfigurationRecord(track.info.codecDescription)?.sequenceParameterSets[0];
					const spsInfo = sps && parseAvcSps(sps);
					if (spsInfo) applySpsPixelAspectRatio(track, spsInfo.pixelAspectRatio);
				}
				break;
			case "hvcC":
				{
					const track = this.currentTrack;
					if (!track) break;
					assert(track.info);
					if (boxInfo.contentSize === 0) break;
					track.info.codecDescription = readBytes(slice, boxInfo.contentSize);
					const sps = deserializeHevcDecoderConfigurationRecord(track.info.codecDescription)?.arrays.find((x) => x.nalUnitType === HevcNalUnitType.SPS_NUT)?.nalUnits[0];
					const spsInfo = sps && parseHevcSps(sps);
					if (spsInfo) applySpsPixelAspectRatio(track, spsInfo.pixelAspectRatio);
				}
				break;
			case "vpcC":
				{
					const track = this.currentTrack;
					if (!track) break;
					assert(track.info?.type === "video");
					slice.skip(4);
					const profile = readU8(slice);
					const level = readU8(slice);
					const thirdByte = readU8(slice);
					const bitDepth = thirdByte >> 4;
					const chromaSubsampling = thirdByte >> 1 & 7;
					const videoFullRangeFlag = thirdByte & 1;
					const colourPrimaries = readU8(slice);
					const transferCharacteristics = readU8(slice);
					const matrixCoefficients = readU8(slice);
					track.info.vp9CodecInfo = {
						profile,
						level,
						bitDepth,
						chromaSubsampling,
						videoFullRangeFlag,
						colourPrimaries,
						transferCharacteristics,
						matrixCoefficients
					};
				}
				break;
			case "av1C":
				{
					const track = this.currentTrack;
					if (!track) break;
					assert(track.info?.type === "video");
					slice.skip(1);
					const secondByte = readU8(slice);
					const profile = secondByte >> 5;
					const level = secondByte & 31;
					const thirdByte = readU8(slice);
					const tier = thirdByte >> 7;
					const highBitDepth = thirdByte >> 6 & 1;
					const twelveBit = thirdByte >> 5 & 1;
					const monochrome = thirdByte >> 4 & 1;
					const chromaSubsamplingX = thirdByte >> 3 & 1;
					const chromaSubsamplingY = thirdByte >> 2 & 1;
					const chromaSamplePosition = thirdByte & 3;
					const bitDepth = profile === 2 && highBitDepth ? twelveBit ? 12 : 10 : highBitDepth ? 10 : 8;
					slice.skip(1);
					const configObus = readBytes(slice, boxInfo.contentSize - 4);
					const configObuInfo = extractAv1CodecInfoFromPacket(configObus);
					track.info.av1CodecInfo = {
						profile,
						level,
						tier,
						bitDepth,
						monochrome,
						chromaSubsamplingX,
						chromaSubsamplingY,
						chromaSamplePosition,
						videoFullRangeFlag: configObuInfo?.videoFullRangeFlag ?? 0,
						colourPrimaries: configObuInfo?.colourPrimaries ?? 2,
						transferCharacteristics: configObuInfo?.transferCharacteristics ?? 2,
						matrixCoefficients: configObuInfo?.matrixCoefficients ?? 2
					};
				}
				break;
			case "colr":
				{
					const track = this.currentTrack;
					if (!track) break;
					assert(track.info?.type === "video");
					const colourType = readAscii(slice, 4);
					if (colourType !== "nclx" && colourType !== "nclc") break;
					const colourPrimaries = readU16Be(slice);
					const transferCharacteristics = readU16Be(slice);
					const matrixCoefficients = readU16Be(slice);
					let fullRange = void 0;
					if (colourType === "nclx") fullRange = Boolean(readU8(slice) & 128);
					track.info.colorSpace = {
						primaries: COLOR_PRIMARIES_MAP_INVERSE[colourPrimaries],
						transfer: TRANSFER_CHARACTERISTICS_MAP_INVERSE[transferCharacteristics],
						matrix: MATRIX_COEFFICIENTS_MAP_INVERSE[matrixCoefficients],
						fullRange
					};
				}
				break;
			case "pasp":
				{
					const track = this.currentTrack;
					if (!track) break;
					assert(track.info?.type === "video");
					const num = readU32Be(slice);
					const den = readU32Be(slice);
					if (num > 0 && den > 0) {
						track.info.squarePixelWidth = track.info.width;
						track.info.squarePixelHeight = track.info.height;
						if (num > den) track.info.squarePixelWidth = Math.round(track.info.width * num / den);
						else track.info.squarePixelHeight = Math.round(track.info.height * den / num);
					}
				}
				break;
			case "btrt":
				{
					const track = this.currentTrack;
					if (!track) break;
					slice.skip(4);
					const maxBitrate = readU32Be(slice);
					const avgBitrate = readU32Be(slice);
					track.maxBitrate = maxBitrate > 0 ? maxBitrate : null;
					track.avgBitrate = avgBitrate > 0 ? avgBitrate : null;
				}
				break;
			case "wave":
				this.readContiguousBoxes(slice.slice(contentStartPos, boxInfo.contentSize));
				break;
			case "esds":
				{
					const track = this.currentTrack;
					if (!track || track.info?.type !== "audio") break;
					slice.skip(4);
					const tag = readU8(slice);
					assert(tag === 3);
					readIsomVariableInteger(slice);
					slice.skip(2);
					const mixed = readU8(slice);
					const streamDependenceFlag = (mixed & 128) !== 0;
					const urlFlag = (mixed & 64) !== 0;
					const ocrStreamFlag = (mixed & 32) !== 0;
					if (streamDependenceFlag) slice.skip(2);
					if (urlFlag) {
						const urlLength = readU8(slice);
						slice.skip(urlLength);
					}
					if (ocrStreamFlag) slice.skip(2);
					const decoderConfigTag = readU8(slice);
					assert(decoderConfigTag === 4);
					const decoderConfigDescriptorLength = readIsomVariableInteger(slice);
					const payloadStart = slice.filePos;
					const objectTypeIndication = readU8(slice);
					if (objectTypeIndication === 64 || objectTypeIndication === 103) {
						track.info.codec = "aac";
						track.info.aacCodecInfo = {
							isMpeg2: objectTypeIndication === 103,
							objectType: null
						};
					} else if (objectTypeIndication === 105 || objectTypeIndication === 107) track.info.codec = "mp3";
					else if (objectTypeIndication === 221) track.info.codec = "vorbis";
					else if (objectTypeIndication === 169) track.info.codec = "dts";
					else Logging._warn(`Unsupported audio codec (objectTypeIndication ${objectTypeIndication}) - discarding track.`);
					slice.skip(12);
					if (decoderConfigDescriptorLength > slice.filePos - payloadStart) {
						const decoderSpecificInfoTag = readU8(slice);
						assert(decoderSpecificInfoTag === 5);
						const decoderSpecificInfoLength = readIsomVariableInteger(slice);
						track.info.codecDescription = readBytes(slice, decoderSpecificInfoLength);
						if (track.info.codec === "aac") {
							const audioSpecificConfig = parseAacAudioSpecificConfig(track.info.codecDescription);
							if (audioSpecificConfig.outputNumberOfChannels !== null) track.info.numberOfChannels = audioSpecificConfig.outputNumberOfChannels;
							if (audioSpecificConfig.outputSampleRate !== null) track.info.sampleRate = audioSpecificConfig.outputSampleRate;
						}
					}
				}
				break;
			case "enda":
				{
					const track = this.currentTrack;
					if (!track) break;
					assert(track.info?.type === "audio");
					track.info.pcmLittleEndian = !!(readU16Be(slice) & 255);
				}
				break;
			case "pcmC":
				{
					const track = this.currentTrack;
					if (!track) break;
					assert(track.info?.type === "audio");
					slice.skip(4);
					const formatFlags = readU8(slice);
					track.info.pcmLittleEndian = Boolean(formatFlags & 1);
					track.info.pcmSampleSize = readU8(slice);
				}
				break;
			case "dOps":
				{
					const track = this.currentTrack;
					if (!track) break;
					assert(track.info?.type === "audio");
					slice.skip(1);
					const outputChannelCount = readU8(slice);
					const preSkip = readU16Be(slice);
					const inputSampleRate = readU32Be(slice);
					const outputGain = readI16Be(slice);
					const channelMappingFamily = readU8(slice);
					let channelMappingTable;
					if (channelMappingFamily !== 0) channelMappingTable = readBytes(slice, 2 + outputChannelCount);
					else channelMappingTable = /* @__PURE__ */ new Uint8Array(0);
					const description = new Uint8Array(19 + channelMappingTable.byteLength);
					const view = new DataView(description.buffer);
					view.setUint32(0, 1332770163, false);
					view.setUint32(4, 1214603620, false);
					view.setUint8(8, 1);
					view.setUint8(9, outputChannelCount);
					view.setUint16(10, preSkip, true);
					view.setUint32(12, inputSampleRate, true);
					view.setInt16(16, outputGain, true);
					view.setUint8(18, channelMappingFamily);
					description.set(channelMappingTable, 19);
					track.info.codecDescription = description;
					track.info.numberOfChannels = outputChannelCount;
				}
				break;
			case "dfLa":
				{
					const track = this.currentTrack;
					if (!track) break;
					assert(track.info?.type === "audio");
					slice.skip(4);
					const BLOCK_TYPE_MASK = 127;
					const LAST_METADATA_BLOCK_FLAG_MASK = 128;
					const startPos = slice.filePos;
					while (slice.filePos < boxEndPos) {
						const flagAndType = readU8(slice);
						const metadataBlockLength = readU24Be(slice);
						if ((flagAndType & BLOCK_TYPE_MASK) === FlacBlockType.STREAMINFO) {
							slice.skip(10);
							const word = readU32Be(slice);
							const sampleRate = word >>> 12;
							const numberOfChannels = (word >> 9 & 7) + 1;
							track.info.sampleRate = sampleRate;
							track.info.numberOfChannels = numberOfChannels;
							slice.skip(20);
						} else slice.skip(metadataBlockLength);
						if (flagAndType & LAST_METADATA_BLOCK_FLAG_MASK) break;
					}
					const endPos = slice.filePos;
					slice.filePos = startPos;
					const bytes = readBytes(slice, endPos - startPos);
					const description = new Uint8Array(4 + bytes.byteLength);
					new DataView(description.buffer).setUint32(0, 1716281667, false);
					description.set(bytes, 4);
					track.info.codecDescription = description;
				}
				break;
			case "dac3":
				{
					const track = this.currentTrack;
					if (!track) break;
					assert(track.info?.type === "audio");
					const bytes = readBytes(slice, 3);
					const bitstream = new Bitstream(bytes);
					const fscod = bitstream.readBits(2);
					bitstream.skipBits(8);
					const acmod = bitstream.readBits(3);
					const lfeon = bitstream.readBits(1);
					if (fscod < 3) track.info.sampleRate = AC3_SAMPLE_RATES[fscod];
					track.info.numberOfChannels = AC3_ACMOD_CHANNEL_COUNTS[acmod] + lfeon;
				}
				break;
			case "dec3":
				{
					const track = this.currentTrack;
					if (!track) break;
					assert(track.info?.type === "audio");
					const bytes = readBytes(slice, boxInfo.contentSize);
					const config = parseEac3Config(bytes);
					if (!config) {
						Logging._warn("Invalid dec3 box contents, ignoring.");
						break;
					}
					const sampleRate = getEac3SampleRate(config);
					if (sampleRate !== null) track.info.sampleRate = sampleRate;
					track.info.numberOfChannels = getEac3ChannelCount(config);
				}
				break;
			case "ddts":
				{
					const track = this.currentTrack;
					if (!track) break;
					assert(track.info?.type === "audio");
					const bytes = readBytes(slice, Math.min(boxInfo.contentSize, 20));
					const config = parseDtsSpecificBox(bytes);
					if (!config) {
						Logging._warn("Invalid ddts box contents, ignoring.");
						break;
					}
					track.info.sampleRate = config.sampleRate;
					if (config.numberOfChannels !== null) track.info.numberOfChannels = config.numberOfChannels;
				}
				break;
			case "stts":
				{
					const track = this.currentTrack;
					if (!track) break;
					if (!track.sampleTable) break;
					slice.skip(4);
					const entryCount = readU32Be(slice);
					let currentIndex = 0;
					let currentTimestamp = 0;
					for (let i = 0; i < entryCount; i++) {
						const sampleCount = readU32Be(slice);
						const sampleDelta = readU32Be(slice);
						track.sampleTable.sampleTimingEntries.push({
							startIndex: currentIndex,
							startDecodeTimestamp: currentTimestamp,
							count: sampleCount,
							delta: sampleDelta
						});
						currentIndex += sampleCount;
						currentTimestamp += sampleCount * sampleDelta;
					}
				}
				break;
			case "ctts":
				{
					const track = this.currentTrack;
					if (!track) break;
					if (!track.sampleTable) break;
					slice.skip(4);
					const entryCount = readU32Be(slice);
					let sampleIndex = 0;
					for (let i = 0; i < entryCount; i++) {
						const sampleCount = readU32Be(slice);
						const sampleOffset = readI32Be(slice);
						track.sampleTable.sampleCompositionTimeOffsets.push({
							startIndex: sampleIndex,
							count: sampleCount,
							offset: sampleOffset
						});
						sampleIndex += sampleCount;
					}
				}
				break;
			case "stsz":
				{
					const track = this.currentTrack;
					if (!track) break;
					if (!track.sampleTable) break;
					slice.skip(4);
					const sampleSize = readU32Be(slice);
					const sampleCount = readU32Be(slice);
					if (sampleSize === 0) for (let i = 0; i < sampleCount; i++) {
						const sampleSize = readU32Be(slice);
						track.sampleTable.sampleSizes.push(sampleSize);
					}
					else track.sampleTable.sampleSizes.push(sampleSize);
				}
				break;
			case "stz2":
				{
					const track = this.currentTrack;
					if (!track) break;
					if (!track.sampleTable) break;
					slice.skip(4);
					slice.skip(3);
					const fieldSize = readU8(slice);
					const sampleCount = readU32Be(slice);
					const bytes = readBytes(slice, Math.ceil(sampleCount * fieldSize / 8));
					const bitstream = new Bitstream(bytes);
					for (let i = 0; i < sampleCount; i++) {
						const sampleSize = bitstream.readBits(fieldSize);
						track.sampleTable.sampleSizes.push(sampleSize);
					}
				}
				break;
			case "stss":
				{
					const track = this.currentTrack;
					if (!track) break;
					if (!track.sampleTable) break;
					slice.skip(4);
					track.sampleTable.keySampleIndices = [];
					const entryCount = readU32Be(slice);
					for (let i = 0; i < entryCount; i++) {
						const sampleIndex = readU32Be(slice) - 1;
						track.sampleTable.keySampleIndices.push(sampleIndex);
					}
					if (track.sampleTable.keySampleIndices[0] !== 0) track.sampleTable.keySampleIndices.unshift(0);
				}
				break;
			case "stsc":
				{
					const track = this.currentTrack;
					if (!track) break;
					if (!track.sampleTable) break;
					slice.skip(4);
					const entryCount = readU32Be(slice);
					for (let i = 0; i < entryCount; i++) {
						const startChunkIndex = readU32Be(slice) - 1;
						const samplesPerChunk = readU32Be(slice);
						const sampleDescriptionIndex = readU32Be(slice);
						track.sampleTable.sampleToChunk.push({
							startSampleIndex: -1,
							startChunkIndex,
							samplesPerChunk,
							sampleDescriptionIndex
						});
					}
					let startSampleIndex = 0;
					for (let i = 0; i < track.sampleTable.sampleToChunk.length; i++) {
						track.sampleTable.sampleToChunk[i].startSampleIndex = startSampleIndex;
						if (i < track.sampleTable.sampleToChunk.length - 1) {
							const chunkCount = track.sampleTable.sampleToChunk[i + 1].startChunkIndex - track.sampleTable.sampleToChunk[i].startChunkIndex;
							startSampleIndex += chunkCount * track.sampleTable.sampleToChunk[i].samplesPerChunk;
						}
					}
				}
				break;
			case "stco":
				{
					const track = this.currentTrack;
					if (!track) break;
					if (!track.sampleTable) break;
					slice.skip(4);
					const entryCount = readU32Be(slice);
					for (let i = 0; i < entryCount; i++) {
						const chunkOffset = readU32Be(slice);
						track.sampleTable.chunkOffsets.push(chunkOffset);
					}
				}
				break;
			case "co64":
				{
					const track = this.currentTrack;
					if (!track) break;
					if (!track.sampleTable) break;
					slice.skip(4);
					const entryCount = readU32Be(slice);
					for (let i = 0; i < entryCount; i++) {
						const chunkOffset = readU64Be(slice);
						track.sampleTable.chunkOffsets.push(chunkOffset);
					}
				}
				break;
			case "mvex":
				this.isFragmented = true;
				this.readContiguousBoxes(slice.slice(contentStartPos, boxInfo.contentSize));
				break;
			case "mehd":
				{
					const version = readU8(slice);
					slice.skip(3);
					const fragmentDuration = version === 1 ? readU64Be(slice) : readU32Be(slice);
					this.movieDurationInTimescale = fragmentDuration;
				}
				break;
			case "trex":
				{
					slice.skip(4);
					const trackId = readU32Be(slice);
					const defaultSampleDescriptionIndex = readU32Be(slice);
					const defaultSampleDuration = readU32Be(slice);
					const defaultSampleSize = readU32Be(slice);
					const defaultSampleFlags = readU32Be(slice);
					this.fragmentTrackDefaults.push({
						trackId,
						defaultSampleDescriptionIndex,
						defaultSampleDuration,
						defaultSampleSize,
						defaultSampleFlags
					});
				}
				break;
			case "tfra":
				{
					const version = readU8(slice);
					slice.skip(3);
					const trackId = readU32Be(slice);
					const track = this.tracks.find((x) => x.id === trackId);
					if (!track) break;
					const word = readU32Be(slice);
					const lengthSizeOfTrafNum = (word & 48) >> 4;
					const lengthSizeOfTrunNum = (word & 12) >> 2;
					const lengthSizeOfSampleNum = word & 3;
					const functions = [
						readU8,
						readU16Be,
						readU24Be,
						readU32Be
					];
					const readTrafNum = functions[lengthSizeOfTrafNum];
					const readTrunNum = functions[lengthSizeOfTrunNum];
					const readSampleNum = functions[lengthSizeOfSampleNum];
					const numberOfEntries = readU32Be(slice);
					for (let i = 0; i < numberOfEntries; i++) {
						const time = version === 1 ? readU64Be(slice) : readU32Be(slice);
						const moofOffset = version === 1 ? readU64Be(slice) : readU32Be(slice);
						readTrafNum(slice);
						readTrunNum(slice);
						readSampleNum(slice);
						track.fragmentLookupTable.push({
							timestamp: time,
							moofOffset
						});
					}
					track.fragmentLookupTable.sort((a, b) => a.timestamp - b.timestamp);
					for (let i = 0; i < track.fragmentLookupTable.length - 1; i++) {
						const entry1 = track.fragmentLookupTable[i];
						const entry2 = track.fragmentLookupTable[i + 1];
						if (entry1.timestamp === entry2.timestamp) {
							track.fragmentLookupTable.splice(i + 1, 1);
							i--;
						}
					}
				}
				break;
			case "moof":
				this.currentFragment = {
					moofOffset: startPos,
					moofSize: boxInfo.totalSize,
					implicitBaseDataOffset: startPos,
					trackData: /* @__PURE__ */ new Map(),
					psshBoxes: []
				};
				this.readContiguousBoxes(slice.slice(contentStartPos, boxInfo.contentSize));
				this.lastReadFragment = this.currentFragment;
				this.currentFragment = null;
				break;
			case "traf":
				assert(this.currentFragment);
				this.readContiguousBoxes(slice.slice(contentStartPos, boxInfo.contentSize));
				if (this.currentTrack) {
					const trackData = this.currentFragment.trackData.get(this.currentTrack.id);
					cond: if (trackData) {
						if (trackData.samples.length === 0) {
							this.currentFragment.trackData.delete(this.currentTrack.id);
							break cond;
						}
						trackData.presentationTimestamps = trackData.samples.map((x, i) => ({
							presentationTimestamp: x.presentationTimestamp,
							sampleIndex: i
						})).sort((a, b) => a.presentationTimestamp - b.presentationTimestamp);
						for (let i = 0; i < trackData.presentationTimestamps.length; i++) {
							const currentEntry = trackData.presentationTimestamps[i];
							const currentSample = trackData.samples[currentEntry.sampleIndex];
							if (trackData.firstKeyFrameTimestamp === null && currentSample.isKeyFrame) trackData.firstKeyFrameTimestamp = currentSample.presentationTimestamp;
							if (i < trackData.presentationTimestamps.length - 1) currentSample.duration = trackData.presentationTimestamps[i + 1].presentationTimestamp - currentEntry.presentationTimestamp;
						}
						const firstSample = trackData.samples[trackData.presentationTimestamps[0].sampleIndex];
						const lastSample = trackData.samples[last(trackData.presentationTimestamps).sampleIndex];
						trackData.startTimestamp = firstSample.presentationTimestamp;
						trackData.endTimestamp = lastSample.presentationTimestamp + lastSample.duration;
						const { currentFragmentState } = this.currentTrack;
						assert(currentFragmentState);
						if (currentFragmentState.startTimestamp !== null) {
							offsetFragmentTrackDataByTimestamp(trackData, currentFragmentState.startTimestamp);
							trackData.startTimestampIsFinal = true;
						}
						if (currentFragmentState.encryptionAuxInfo && !trackData.samples[0].encryption) trackData.encryptionAuxInfo = currentFragmentState.encryptionAuxInfo;
					}
					this.currentTrack.currentFragmentState = null;
					this.currentTrack = null;
				}
				break;
			case "pssh":
				{
					if (this.input._formatOptions.isobmff?._suppressPsshParsing) break;
					const psshBox = parsePsshBoxContents(readBytes(slice, boxInfo.contentSize));
					if (this.currentFragment) this.currentFragment.psshBoxes.push(psshBox);
					else if (!this.currentTrack) this.psshBoxes.push(psshBox);
				}
				break;
			case "tfhd":
				{
					assert(this.currentFragment);
					slice.skip(1);
					const flags = readU24Be(slice);
					const baseDataOffsetPresent = Boolean(flags & 1);
					const sampleDescriptionIndexPresent = Boolean(flags & 2);
					const defaultSampleDurationPresent = Boolean(flags & 8);
					const defaultSampleSizePresent = Boolean(flags & 16);
					const defaultSampleFlagsPresent = Boolean(flags & 32);
					const durationIsEmpty = Boolean(flags & 65536);
					const defaultBaseIsMoof = Boolean(flags & 131072);
					const trackId = readU32Be(slice);
					const track = this.tracks.find((x) => x.id === trackId);
					if (!track) break;
					const defaults = this.fragmentTrackDefaults.find((x) => x.trackId === trackId);
					this.currentTrack = track;
					track.currentFragmentState = {
						baseDataOffset: this.currentFragment.implicitBaseDataOffset,
						sampleDescriptionIndex: defaults?.defaultSampleDescriptionIndex ?? null,
						defaultSampleDuration: defaults?.defaultSampleDuration ?? null,
						defaultSampleSize: defaults?.defaultSampleSize ?? null,
						defaultSampleFlags: defaults?.defaultSampleFlags ?? null,
						startTimestamp: null,
						encryptionAuxInfo: null
					};
					if (baseDataOffsetPresent) track.currentFragmentState.baseDataOffset = readU64Be(slice);
					else if (defaultBaseIsMoof) track.currentFragmentState.baseDataOffset = this.currentFragment.moofOffset;
					if (sampleDescriptionIndexPresent) track.currentFragmentState.sampleDescriptionIndex = readU32Be(slice);
					if (defaultSampleDurationPresent) track.currentFragmentState.defaultSampleDuration = readU32Be(slice);
					if (defaultSampleSizePresent) track.currentFragmentState.defaultSampleSize = readU32Be(slice);
					if (defaultSampleFlagsPresent) track.currentFragmentState.defaultSampleFlags = readU32Be(slice);
					if (durationIsEmpty) track.currentFragmentState.defaultSampleDuration = 0;
				}
				break;
			case "tfdt":
				{
					const track = this.currentTrack;
					if (!track) break;
					assert(track.currentFragmentState);
					const version = readU8(slice);
					slice.skip(3);
					const baseMediaDecodeTime = version === 0 ? readU32Be(slice) : readU64Be(slice);
					track.currentFragmentState.startTimestamp = baseMediaDecodeTime;
				}
				break;
			case "trun":
				{
					const track = this.currentTrack;
					if (!track) break;
					assert(this.currentFragment);
					assert(track.currentFragmentState);
					slice.skip(1);
					const flags = readU24Be(slice);
					const dataOffsetPresent = Boolean(flags & 1);
					const firstSampleFlagsPresent = Boolean(flags & 4);
					const sampleDurationPresent = Boolean(flags & 256);
					const sampleSizePresent = Boolean(flags & 512);
					const sampleFlagsPresent = Boolean(flags & 1024);
					const sampleCompositionTimeOffsetsPresent = Boolean(flags & 2048);
					const sampleCount = readU32Be(slice);
					let dataOffset = null;
					if (dataOffsetPresent) dataOffset = readI32Be(slice);
					let firstSampleFlags = null;
					if (firstSampleFlagsPresent) firstSampleFlags = readU32Be(slice);
					let trackData;
					if (this.currentFragment.trackData.has(track.id)) {
						trackData = this.currentFragment.trackData.get(track.id);
						if (dataOffset !== null) trackData.currentOffset = track.currentFragmentState.baseDataOffset + dataOffset;
					} else {
						trackData = {
							track,
							currentTimestamp: 0,
							currentOffset: track.currentFragmentState.baseDataOffset + (dataOffset ?? 0),
							startTimestamp: 0,
							endTimestamp: 0,
							firstKeyFrameTimestamp: null,
							samples: [],
							presentationTimestamps: [],
							startTimestampIsFinal: false,
							encryptionAuxInfo: null
						};
						this.currentFragment.trackData.set(track.id, trackData);
					}
					for (let i = 0; i < sampleCount; i++) {
						let sampleDuration;
						if (sampleDurationPresent) sampleDuration = readU32Be(slice);
						else {
							assert(track.currentFragmentState.defaultSampleDuration !== null);
							sampleDuration = track.currentFragmentState.defaultSampleDuration;
						}
						let sampleSize;
						if (sampleSizePresent) sampleSize = readU32Be(slice);
						else {
							assert(track.currentFragmentState.defaultSampleSize !== null);
							sampleSize = track.currentFragmentState.defaultSampleSize;
						}
						let sampleFlags;
						if (sampleFlagsPresent) sampleFlags = readU32Be(slice);
						else {
							assert(track.currentFragmentState.defaultSampleFlags !== null);
							sampleFlags = track.currentFragmentState.defaultSampleFlags;
						}
						if (i === 0 && firstSampleFlags !== null) sampleFlags = firstSampleFlags;
						let sampleCompositionTimeOffset = 0;
						if (sampleCompositionTimeOffsetsPresent) sampleCompositionTimeOffset = readI32Be(slice);
						const isKeyFrame = !(sampleFlags & 65536);
						trackData.samples.push({
							presentationTimestamp: trackData.currentTimestamp + sampleCompositionTimeOffset,
							duration: sampleDuration,
							byteOffset: trackData.currentOffset,
							byteSize: sampleSize,
							isKeyFrame,
							encryption: null
						});
						trackData.currentOffset += sampleSize;
						trackData.currentTimestamp += sampleDuration;
					}
					this.currentFragment.implicitBaseDataOffset = trackData.currentOffset;
				}
				break;
			case "saiz":
				{
					const track = this.currentTrack;
					if (!track || !track.encryptionInfo) break;
					slice.skip(1);
					if (readU24Be(slice) & 1) {
						const auxInfoType = readAscii(slice, 4);
						const auxInfoTypeParam = readU32Be(slice);
						if (auxInfoType !== track.encryptionInfo.scheme || auxInfoTypeParam !== 0) break;
					}
					const defaultSampleInfoSize = readU8(slice);
					const sampleCount = readU32Be(slice);
					let sampleSizes = null;
					if (defaultSampleInfoSize === 0 && sampleCount > 0) sampleSizes = readBytes(slice, sampleCount);
					const aux = getOrCreateEncryptionAuxInfo(track);
					aux.defaultSampleInfoSize = defaultSampleInfoSize;
					aux.sampleSizes = sampleSizes;
					aux.sampleCount = sampleCount;
				}
				break;
			case "saio":
				{
					const track = this.currentTrack;
					if (!track || !track.encryptionInfo) break;
					const version = readU8(slice);
					if (readU24Be(slice) & 1) {
						const auxInfoType = readAscii(slice, 4);
						const auxInfoTypeParam = readU32Be(slice);
						if (auxInfoType !== track.encryptionInfo.scheme || auxInfoTypeParam !== 0) break;
					}
					const entryCount = readU32Be(slice);
					if (entryCount === 0) break;
					if (entryCount > 1) Logging._warn("Multiple saio entries are not supported; using the first offset only.");
					let offset = version === 0 ? readU32Be(slice) : Number(readU64Be(slice));
					if (this.currentFragment) offset += this.currentFragment.moofOffset;
					const aux = getOrCreateEncryptionAuxInfo(track);
					aux.offset = offset;
				}
				break;
			case "senc":
				{
					const track = this.currentTrack;
					if (!track || !track.encryptionInfo) break;
					assert(this.currentFragment);
					const trackData = this.currentFragment.trackData.get(track.id);
					if (!trackData) break;
					slice.skip(1);
					const flags = readU24Be(slice);
					const useSubsamples = Boolean(flags & 2);
					const sampleCount = readU32Be(slice);
					const ivSize = track.encryptionInfo.defaultPerSampleIvSize;
					assert(ivSize !== null);
					for (let i = 0; i < Math.min(sampleCount, trackData.samples.length); i++) {
						const iv = /* @__PURE__ */ new Uint8Array(16);
						if (ivSize > 0) iv.set(readBytes(slice, ivSize), 0);
						else iv.set(track.encryptionInfo.defaultConstantIv, 0);
						let subsamples = null;
						if (useSubsamples) {
							const subsampleCount = readU16Be(slice);
							subsamples = [];
							for (let j = 0; j < subsampleCount; j++) {
								const clearLen = readU16Be(slice);
								const protectedLen = readU32Be(slice);
								subsamples.push({
									clearLen,
									protectedLen
								});
							}
						}
						const sample = trackData.samples[i];
						sample.encryption = {
							iv,
							subsamples
						};
					}
				}
				break;
			case "udta":
				{
					const iterator = this.iterateContiguousBoxes(slice.slice(contentStartPos, boxInfo.contentSize));
					for (const { boxInfo, slice } of iterator) {
						if (boxInfo.name !== "meta" && !this.currentTrack) {
							const startPos = slice.filePos;
							this.metadataTags.raw ??= {};
							if (boxInfo.name[0] === "©") this.metadataTags.raw[boxInfo.name] ??= readMetadataStringShort(slice);
							else this.metadataTags.raw[boxInfo.name] ??= readBytes(slice, boxInfo.contentSize);
							slice.filePos = startPos;
						}
						switch (boxInfo.name) {
							case "meta":
								slice.skip(-boxInfo.headerSize);
								this.traverseBox(slice);
								break;
							case "©nam":
							case "name":
								if (this.currentTrack) this.currentTrack.name = textDecoder.decode(readBytes(slice, boxInfo.contentSize));
								else this.metadataTags.title ??= readMetadataStringShort(slice);
								break;
							case "©des":
								if (!this.currentTrack) this.metadataTags.description ??= readMetadataStringShort(slice);
								break;
							case "©ART":
								if (!this.currentTrack) this.metadataTags.artist ??= readMetadataStringShort(slice);
								break;
							case "©alb":
								if (!this.currentTrack) this.metadataTags.album ??= readMetadataStringShort(slice);
								break;
							case "albr":
								if (!this.currentTrack) this.metadataTags.albumArtist ??= readMetadataStringShort(slice);
								break;
							case "©gen":
								if (!this.currentTrack) this.metadataTags.genre ??= readMetadataStringShort(slice);
								break;
							case "©day":
								if (!this.currentTrack) {
									const date = new Date(readMetadataStringShort(slice));
									if (!Number.isNaN(date.getTime())) this.metadataTags.date ??= date;
								}
								break;
							case "©cmt":
								if (!this.currentTrack) this.metadataTags.comment ??= readMetadataStringShort(slice);
								break;
							case "©lyr": if (!this.currentTrack) this.metadataTags.lyrics ??= readMetadataStringShort(slice);
						}
					}
				}
				break;
			case "meta":
				{
					if (this.currentTrack) break;
					const isQuickTime = readU32Be(slice) !== 0;
					this.currentMetadataKeys = /* @__PURE__ */ new Map();
					if (isQuickTime) this.readContiguousBoxes(slice.slice(contentStartPos, boxInfo.contentSize));
					else this.readContiguousBoxes(slice.slice(contentStartPos + 4, boxInfo.contentSize - 4));
					this.currentMetadataKeys = null;
				}
				break;
			case "keys":
				{
					if (!this.currentMetadataKeys) break;
					slice.skip(4);
					const entryCount = readU32Be(slice);
					for (let i = 0; i < entryCount; i++) {
						const keySize = readU32Be(slice);
						slice.skip(4);
						const keyName = textDecoder.decode(readBytes(slice, keySize - 8));
						this.currentMetadataKeys.set(i + 1, keyName);
					}
				}
				break;
			case "ilst": {
				if (!this.currentMetadataKeys) break;
				const iterator = this.iterateContiguousBoxes(slice.slice(contentStartPos, boxInfo.contentSize));
				for (const { boxInfo, slice } of iterator) {
					let metadataKey = boxInfo.name;
					const nameAsNumber = (metadataKey.charCodeAt(0) << 24) + (metadataKey.charCodeAt(1) << 16) + (metadataKey.charCodeAt(2) << 8) + metadataKey.charCodeAt(3);
					if (this.currentMetadataKeys.has(nameAsNumber)) metadataKey = this.currentMetadataKeys.get(nameAsNumber);
					const data = readDataBox(slice);
					this.metadataTags.raw ??= {};
					this.metadataTags.raw[metadataKey] ??= data;
					switch (metadataKey) {
						case "©nam":
						case "titl":
						case "com.apple.quicktime.title":
						case "title":
							if (typeof data === "string") this.metadataTags.title ??= data;
							break;
						case "©des":
						case "desc":
						case "dscp":
						case "com.apple.quicktime.description":
						case "description":
							if (typeof data === "string") this.metadataTags.description ??= data;
							break;
						case "©ART":
						case "com.apple.quicktime.artist":
						case "artist":
							if (typeof data === "string") this.metadataTags.artist ??= data;
							break;
						case "©alb":
						case "albm":
						case "com.apple.quicktime.album":
						case "album":
							if (typeof data === "string") this.metadataTags.album ??= data;
							break;
						case "aART":
						case "album_artist":
							if (typeof data === "string") this.metadataTags.albumArtist ??= data;
							break;
						case "©cmt":
						case "com.apple.quicktime.comment":
						case "comment":
							if (typeof data === "string") this.metadataTags.comment ??= data;
							break;
						case "©gen":
						case "gnre":
						case "com.apple.quicktime.genre":
						case "genre":
							if (typeof data === "string") this.metadataTags.genre ??= data;
							break;
						case "©lyr":
						case "lyrics":
							if (typeof data === "string") this.metadataTags.lyrics ??= data;
							break;
						case "©day":
						case "rldt":
						case "com.apple.quicktime.creationdate":
						case "date":
							if (typeof data === "string") {
								const date = new Date(data);
								if (!Number.isNaN(date.getTime())) this.metadataTags.date ??= date;
							}
							break;
						case "tmpo":
							if (data instanceof Uint8Array && data.length >= 2) {
								const bpm = toDataView(data).getInt16(0, false);
								if (bpm > 0) this.metadataTags.beatsPerMinute ??= bpm;
							}
							break;
						case "covr":
						case "com.apple.quicktime.artwork":
							if (data instanceof RichImageData) {
								this.metadataTags.images ??= [];
								this.metadataTags.images.push({
									data: data.data,
									kind: "coverFront",
									mimeType: data.mimeType
								});
							} else if (data instanceof Uint8Array) {
								this.metadataTags.images ??= [];
								this.metadataTags.images.push({
									data,
									kind: "coverFront",
									mimeType: "image/*"
								});
							}
							break;
						case "track":
							if (typeof data === "string") {
								const parts = data.split("/");
								const trackNum = Number.parseInt(parts[0], 10);
								const tracksTotal = parts[1] && Number.parseInt(parts[1], 10);
								if (Number.isInteger(trackNum) && trackNum > 0) this.metadataTags.trackNumber ??= trackNum;
								if (tracksTotal && Number.isInteger(tracksTotal) && tracksTotal > 0) this.metadataTags.tracksTotal ??= tracksTotal;
							}
							break;
						case "trkn":
							if (data instanceof Uint8Array && data.length >= 6) {
								const view = toDataView(data);
								const trackNumber = view.getUint16(2, false);
								const tracksTotal = view.getUint16(4, false);
								if (trackNumber > 0) this.metadataTags.trackNumber ??= trackNumber;
								if (tracksTotal > 0) this.metadataTags.tracksTotal ??= tracksTotal;
							}
							break;
						case "disc":
						case "disk": if (data instanceof Uint8Array && data.length >= 6) {
							const view = toDataView(data);
							const discNumber = view.getUint16(2, false);
							const discNumberMax = view.getUint16(4, false);
							if (discNumber > 0) this.metadataTags.discNumber ??= discNumber;
							if (discNumberMax > 0) this.metadataTags.discsTotal ??= discNumberMax;
						}
					}
				}
			}
		}
		slice.filePos = boxEndPos;
		return true;
	}
};
var IsobmffTrackBacking = class {
	constructor(internalTrack) {
		this.internalTrack = internalTrack;
		this.packetToSampleIndex = /* @__PURE__ */ new WeakMap();
		this.packetToFragmentLocation = /* @__PURE__ */ new WeakMap();
	}
	getId() {
		return this.internalTrack.id;
	}
	getNumber() {
		const demuxer = this.internalTrack.demuxer;
		const trackType = this.internalTrack.trackBacking.getType();
		let number = 0;
		for (const track of demuxer.tracks) {
			if (track.trackBacking.getType() === trackType) number++;
			if (track === this.internalTrack) break;
		}
		return number;
	}
	getCodec() {
		throw new Error("Not implemented on base class.");
	}
	getInternalCodecId() {
		return this.internalTrack.internalCodecId;
	}
	getName() {
		return this.internalTrack.name;
	}
	getLanguageCode() {
		return this.internalTrack.languageCode;
	}
	getTimeResolution() {
		return this.internalTrack.timescale;
	}
	isRelativeToUnixEpoch() {
		return false;
	}
	getUnixTimeForTimestamp() {
		return null;
	}
	getDisposition() {
		return this.internalTrack.disposition;
	}
	getPairingMask() {
		return 1n;
	}
	getBitrate() {
		return this.internalTrack.maxBitrate;
	}
	getAverageBitrate() {
		return this.internalTrack.avgBitrate;
	}
	async getDurationFromMetadata() {
		const track = this.internalTrack;
		if (track.durationInMediaTimescale <= 0) return null;
		assert(track.trackBacking);
		return ((await track.trackBacking.getFirstPacket({ metadataOnly: true }))?.timestamp ?? 0) + track.durationInMediaTimescale / track.timescale;
	}
	async getLiveRefreshInterval() {
		return null;
	}
	async getFirstPacket(options) {
		const regularPacket = await this.fetchPacketForSampleIndex(0, options);
		if (regularPacket || !this.internalTrack.demuxer.isFragmented) return regularPacket;
		return this.performFragmentedLookup(null, (fragment) => {
			if (fragment.trackData.get(this.internalTrack.id)) return {
				sampleIndex: 0,
				correctSampleFound: true
			};
			return {
				sampleIndex: -1,
				correctSampleFound: false
			};
		}, -Infinity, Infinity, options);
	}
	mapTimestampIntoTimescale(timestamp) {
		return roundIfAlmostInteger(timestamp * this.internalTrack.timescale) + this.internalTrack.editListOffset;
	}
	async getPacket(timestamp, options) {
		const timestampInTimescale = this.mapTimestampIntoTimescale(timestamp);
		const sampleTable = this.internalTrack.demuxer.getSampleTableForTrack(this.internalTrack);
		const sampleIndex = getSampleIndexForTimestamp(sampleTable, timestampInTimescale);
		const regularPacket = await this.fetchPacketForSampleIndex(sampleIndex, options);
		if (!sampleTableIsEmpty(sampleTable) || !this.internalTrack.demuxer.isFragmented) return regularPacket;
		return this.performFragmentedLookup(null, (fragment) => {
			const trackData = fragment.trackData.get(this.internalTrack.id);
			if (!trackData) return {
				sampleIndex: -1,
				correctSampleFound: false
			};
			const index = binarySearchLessOrEqual(trackData.presentationTimestamps, timestampInTimescale, (x) => x.presentationTimestamp);
			return {
				sampleIndex: index !== -1 ? trackData.presentationTimestamps[index].sampleIndex : -1,
				correctSampleFound: index !== -1 && timestampInTimescale < trackData.endTimestamp
			};
		}, timestampInTimescale, timestampInTimescale, options);
	}
	async getNextPacket(packet, options) {
		const regularSampleIndex = this.packetToSampleIndex.get(packet);
		if (regularSampleIndex !== void 0) return this.fetchPacketForSampleIndex(regularSampleIndex + 1, options);
		const locationInFragment = this.packetToFragmentLocation.get(packet);
		if (locationInFragment === void 0) throw new Error("Packet was not created from this track.");
		return this.performFragmentedLookup(locationInFragment.fragment, (fragment) => {
			if (fragment === locationInFragment.fragment) {
				const trackData = fragment.trackData.get(this.internalTrack.id);
				if (locationInFragment.sampleIndex + 1 < trackData.samples.length) return {
					sampleIndex: locationInFragment.sampleIndex + 1,
					correctSampleFound: true
				};
			} else if (fragment.trackData.get(this.internalTrack.id)) return {
				sampleIndex: 0,
				correctSampleFound: true
			};
			return {
				sampleIndex: -1,
				correctSampleFound: false
			};
		}, -Infinity, Infinity, options);
	}
	async getKeyPacket(timestamp, options) {
		const timestampInTimescale = this.mapTimestampIntoTimescale(timestamp);
		const sampleTable = this.internalTrack.demuxer.getSampleTableForTrack(this.internalTrack);
		const sampleIndex = getKeyframeSampleIndexForTimestamp(sampleTable, timestampInTimescale);
		const regularPacket = await this.fetchPacketForSampleIndex(sampleIndex, options);
		if (!sampleTableIsEmpty(sampleTable) || !this.internalTrack.demuxer.isFragmented) return regularPacket;
		return this.performFragmentedLookup(null, (fragment) => {
			const trackData = fragment.trackData.get(this.internalTrack.id);
			if (!trackData) return {
				sampleIndex: -1,
				correctSampleFound: false
			};
			const index = findLastIndex(trackData.presentationTimestamps, (x) => {
				return trackData.samples[x.sampleIndex].isKeyFrame && x.presentationTimestamp <= timestampInTimescale;
			});
			return {
				sampleIndex: index !== -1 ? trackData.presentationTimestamps[index].sampleIndex : -1,
				correctSampleFound: index !== -1 && timestampInTimescale < trackData.endTimestamp
			};
		}, timestampInTimescale, timestampInTimescale, options);
	}
	async getNextKeyPacket(packet, options) {
		const regularSampleIndex = this.packetToSampleIndex.get(packet);
		if (regularSampleIndex !== void 0) {
			const nextKeyFrameSampleIndex = getNextKeyframeIndexForSample(this.internalTrack.demuxer.getSampleTableForTrack(this.internalTrack), regularSampleIndex);
			return this.fetchPacketForSampleIndex(nextKeyFrameSampleIndex, options);
		}
		const locationInFragment = this.packetToFragmentLocation.get(packet);
		if (locationInFragment === void 0) throw new Error("Packet was not created from this track.");
		return this.performFragmentedLookup(locationInFragment.fragment, (fragment) => {
			if (fragment === locationInFragment.fragment) {
				const nextKeyFrameIndex = fragment.trackData.get(this.internalTrack.id).samples.findIndex((x, i) => x.isKeyFrame && i > locationInFragment.sampleIndex);
				if (nextKeyFrameIndex !== -1) return {
					sampleIndex: nextKeyFrameIndex,
					correctSampleFound: true
				};
			} else {
				const trackData = fragment.trackData.get(this.internalTrack.id);
				if (trackData && trackData.firstKeyFrameTimestamp !== null) {
					const keyFrameIndex = trackData.samples.findIndex((x) => x.isKeyFrame);
					assert(keyFrameIndex !== -1);
					return {
						sampleIndex: keyFrameIndex,
						correctSampleFound: true
					};
				}
			}
			return {
				sampleIndex: -1,
				correctSampleFound: false
			};
		}, -Infinity, Infinity, options);
	}
	async fetchPacketForSampleIndex(sampleIndex, options) {
		if (sampleIndex === -1) return null;
		const sampleInfo = getSampleInfo(this.internalTrack.demuxer.getSampleTableForTrack(this.internalTrack), sampleIndex);
		if (!sampleInfo) return null;
		let data;
		if (options.metadataOnly) data = PLACEHOLDER_DATA;
		else {
			let slice = this.internalTrack.demuxer.reader.requestSlice(sampleInfo.sampleOffset, sampleInfo.sampleSize);
			if (isThenable(slice)) slice = await slice;
			if (!slice) return null;
			data = readBytes(slice, sampleInfo.sampleSize);
			if (this.internalTrack.encryptionInfo) {
				let sampleEncryption = null;
				if (this.internalTrack.encryptionAuxInfo) {
					const entries = await resolveEncryptionAuxInfo(this.internalTrack.demuxer.reader, this.internalTrack.encryptionInfo, this.internalTrack.encryptionAuxInfo);
					if (sampleIndex < entries.length) sampleEncryption = entries[sampleIndex];
				}
				sampleEncryption ??= getDefaultSampleEncryption(this.internalTrack.encryptionInfo);
				if (sampleEncryption) data = await decryptSample(this.internalTrack, sampleEncryption, data, null);
			}
		}
		const timestamp = (sampleInfo.presentationTimestamp - this.internalTrack.editListOffset) / this.internalTrack.timescale;
		const duration = sampleInfo.duration / this.internalTrack.timescale;
		const packet = new EncodedPacket(data, sampleInfo.isKeyFrame ? "key" : "delta", timestamp, duration, sampleIndex, sampleInfo.sampleSize);
		this.packetToSampleIndex.set(packet, sampleIndex);
		return packet;
	}
	async fetchPacketInFragment(fragment, sampleIndex, options) {
		if (sampleIndex === -1) return null;
		const fragmentSample = fragment.trackData.get(this.internalTrack.id).samples[sampleIndex];
		assert(fragmentSample);
		let data;
		if (options.metadataOnly) data = PLACEHOLDER_DATA;
		else {
			let slice = this.internalTrack.demuxer.reader.requestSlice(fragmentSample.byteOffset, fragmentSample.byteSize);
			if (isThenable(slice)) slice = await slice;
			if (!slice) return null;
			data = readBytes(slice, fragmentSample.byteSize);
			if (this.internalTrack.encryptionInfo) {
				const sampleEncryption = fragmentSample.encryption ?? getDefaultSampleEncryption(this.internalTrack.encryptionInfo);
				if (sampleEncryption) data = await decryptSample(this.internalTrack, sampleEncryption, data, fragment);
			}
		}
		const timestamp = (fragmentSample.presentationTimestamp - this.internalTrack.editListOffset) / this.internalTrack.timescale;
		const duration = fragmentSample.duration / this.internalTrack.timescale;
		const packet = new EncodedPacket(data, fragmentSample.isKeyFrame ? "key" : "delta", timestamp, duration, fragment.moofOffset + sampleIndex, fragmentSample.byteSize);
		this.packetToFragmentLocation.set(packet, {
			fragment,
			sampleIndex
		});
		return packet;
	}
	/** Looks for a packet in the fragments while trying to load as few fragments as possible to retrieve it. */
	async performFragmentedLookup(startFragment, getMatchInFragment, searchTimestamp, latestTimestamp, options) {
		const demuxer = this.internalTrack.demuxer;
		let currentFragment = null;
		let bestFragment = null;
		let bestSampleIndex = -1;
		if (startFragment) {
			const { sampleIndex, correctSampleFound } = getMatchInFragment(startFragment);
			if (correctSampleFound) return this.fetchPacketInFragment(startFragment, sampleIndex, options);
			if (sampleIndex !== -1) {
				bestFragment = startFragment;
				bestSampleIndex = sampleIndex;
			}
		}
		const lookupEntryIndex = binarySearchLessOrEqual(this.internalTrack.fragmentLookupTable, searchTimestamp, (x) => x.timestamp);
		const lookupEntry = lookupEntryIndex !== -1 ? this.internalTrack.fragmentLookupTable[lookupEntryIndex] : null;
		const positionCacheIndex = binarySearchLessOrEqual(this.internalTrack.fragmentPositionCache, searchTimestamp, (x) => x.startTimestamp);
		const positionCacheEntry = positionCacheIndex !== -1 ? this.internalTrack.fragmentPositionCache[positionCacheIndex] : null;
		const lookupEntryPosition = Math.max(lookupEntry?.moofOffset ?? 0, positionCacheEntry?.moofOffset ?? 0) || null;
		let currentPos;
		if (!startFragment) currentPos = lookupEntryPosition ?? 0;
		else if (lookupEntryPosition === null || startFragment.moofOffset >= lookupEntryPosition) {
			currentPos = startFragment.moofOffset + startFragment.moofSize;
			currentFragment = startFragment;
		} else currentPos = lookupEntryPosition;
		while (true) {
			if (currentFragment) {
				const trackData = currentFragment.trackData.get(this.internalTrack.id);
				if (trackData && trackData.startTimestamp > latestTimestamp) break;
			}
			let slice = demuxer.reader.requestSliceRange(currentPos, 8, 16);
			if (isThenable(slice)) slice = await slice;
			if (!slice) break;
			const boxStartPos = currentPos;
			const boxInfo = readBoxHeader(slice);
			if (!boxInfo) break;
			if (boxInfo.name === "moof") {
				currentFragment = await demuxer.readFragment(boxStartPos);
				const { sampleIndex, correctSampleFound } = getMatchInFragment(currentFragment);
				if (correctSampleFound) return this.fetchPacketInFragment(currentFragment, sampleIndex, options);
				if (sampleIndex !== -1) {
					bestFragment = currentFragment;
					bestSampleIndex = sampleIndex;
				}
			}
			currentPos = boxStartPos + boxInfo.totalSize;
		}
		if (lookupEntry && (!bestFragment || bestFragment.moofOffset < lookupEntry.moofOffset)) {
			const previousLookupEntry = this.internalTrack.fragmentLookupTable[lookupEntryIndex - 1];
			assert(!previousLookupEntry || previousLookupEntry.timestamp < lookupEntry.timestamp);
			const newSearchTimestamp = previousLookupEntry?.timestamp ?? -Infinity;
			return this.performFragmentedLookup(null, getMatchInFragment, newSearchTimestamp, latestTimestamp, options);
		}
		if (bestFragment) return this.fetchPacketInFragment(bestFragment, bestSampleIndex, options);
		return null;
	}
};
var IsobmffVideoTrackBacking = class extends IsobmffTrackBacking {
	constructor(internalTrack) {
		super(internalTrack);
		this.decoderConfigPromise = null;
	}
	getType() {
		return "video";
	}
	getCodec() {
		return this.internalTrack.info.codec;
	}
	getCodedWidth() {
		return this.internalTrack.info.width;
	}
	getCodedHeight() {
		return this.internalTrack.info.height;
	}
	getSquarePixelWidth() {
		return this.internalTrack.info.squarePixelWidth;
	}
	getSquarePixelHeight() {
		return this.internalTrack.info.squarePixelHeight;
	}
	getTransformationMatrix() {
		return [...this.internalTrack.matrix];
	}
	async getColorSpace() {
		const decoderConfig = await this.getDecoderConfig();
		if (!decoderConfig) return this.internalTrack.info.colorSpace;
		return {
			primaries: decoderConfig.colorSpace?.primaries,
			transfer: decoderConfig.colorSpace?.transfer,
			matrix: decoderConfig.colorSpace?.matrix,
			fullRange: decoderConfig.colorSpace?.fullRange
		};
	}
	async canBeTransparent() {
		return this.internalTrack.info.codec === "prores" && (this.internalTrack.info.proresFormat === "ap4h" || this.internalTrack.info.proresFormat === "ap4x");
	}
	async getDecoderConfig() {
		if (!this.internalTrack.info.codec) return null;
		return this.decoderConfigPromise ??= (async () => {
			if (this.internalTrack.info.codec === "avc" && !this.internalTrack.info.codecDescription) {
				const firstPacket = await this.getFirstPacket({});
				this.internalTrack.info.avcCodecInfo = firstPacket && extractAvcDecoderConfigurationRecord(firstPacket.data);
			} else if (this.internalTrack.info.codec === "hevc" && !this.internalTrack.info.codecDescription) {
				const firstPacket = await this.getFirstPacket({});
				this.internalTrack.info.hevcCodecInfo = firstPacket && extractHevcDecoderConfigurationRecord(firstPacket.data);
			} else if (this.internalTrack.info.codec === "vp9" && (!this.internalTrack.info.vp9CodecInfo || !vp9CodecInfoHasColorInfo(this.internalTrack.info.vp9CodecInfo))) {
				const firstPacket = await this.getFirstPacket({});
				const packetInfo = firstPacket && extractVp9CodecInfoFromPacket(firstPacket.data);
				if (packetInfo) this.internalTrack.info.vp9CodecInfo = {
					...this.internalTrack.info.vp9CodecInfo ?? packetInfo,
					videoFullRangeFlag: packetInfo.videoFullRangeFlag,
					colourPrimaries: packetInfo.colourPrimaries,
					transferCharacteristics: packetInfo.transferCharacteristics,
					matrixCoefficients: packetInfo.matrixCoefficients
				};
			} else if (this.internalTrack.info.codec === "av1" && (!this.internalTrack.info.av1CodecInfo || !av1CodecInfoHasColorInfo(this.internalTrack.info.av1CodecInfo))) {
				const firstPacket = await this.getFirstPacket({});
				const packetInfo = firstPacket && extractAv1CodecInfoFromPacket(firstPacket.data);
				if (packetInfo) this.internalTrack.info.av1CodecInfo = packetInfo;
			} else if (this.internalTrack.info.codec === "prores" && !this.internalTrack.info.proresCodecInfo) {
				const firstPacket = await this.getFirstPacket({});
				this.internalTrack.info.proresCodecInfo = firstPacket && extractProresCodecInfoFromPacket(firstPacket.data);
			}
			if (!colorSpaceIsComplete(this.internalTrack.info.colorSpace)) {
				const colorSpace = extractColorSpace(this.internalTrack.info);
				this.internalTrack.info.colorSpace.primaries ??= colorSpace.primaries;
				this.internalTrack.info.colorSpace.transfer ??= colorSpace.transfer;
				this.internalTrack.info.colorSpace.matrix ??= colorSpace.matrix;
				this.internalTrack.info.colorSpace.fullRange ??= colorSpace.fullRange;
			}
			const config = {
				codec: extractVideoCodecString(this.internalTrack.info),
				codedWidth: this.internalTrack.info.width,
				codedHeight: this.internalTrack.info.height,
				description: this.internalTrack.info.codecDescription ?? void 0,
				colorSpace: this.internalTrack.info.colorSpace
			};
			if (this.internalTrack.info.width !== this.internalTrack.info.squarePixelWidth || this.internalTrack.info.height !== this.internalTrack.info.squarePixelHeight) {
				config.displayAspectWidth = this.internalTrack.info.squarePixelWidth;
				config.displayAspectHeight = this.internalTrack.info.squarePixelHeight;
			}
			return config;
		})();
	}
};
var IsobmffAudioTrackBacking = class extends IsobmffTrackBacking {
	constructor(internalTrack) {
		super(internalTrack);
		this.decoderConfigPromise = null;
	}
	getType() {
		return "audio";
	}
	getCodec() {
		return this.internalTrack.info.codec;
	}
	getNumberOfChannels() {
		return this.internalTrack.info.numberOfChannels;
	}
	getSampleRate() {
		return this.internalTrack.info.sampleRate;
	}
	async getDecoderConfig() {
		if (!this.internalTrack.info.codec) return null;
		return this.decoderConfigPromise ??= (async () => {
			if (this.internalTrack.info.codec === "dts" && !this.internalTrack.info.dtsFormat) {
				const firstPacket = await this.getFirstPacket({});
				this.internalTrack.info.dtsFormat = firstPacket && extractDtsFourCcFromPacket(firstPacket.data);
			}
			return {
				codec: extractAudioCodecString(this.internalTrack.info),
				numberOfChannels: this.internalTrack.info.numberOfChannels,
				sampleRate: this.internalTrack.info.sampleRate,
				description: this.internalTrack.info.codecDescription ?? void 0
			};
		})();
	}
};
var getSampleIndexForTimestamp = (sampleTable, timescaleUnits) => {
	if (sampleTable.presentationTimestamps) {
		const index = binarySearchLessOrEqual(sampleTable.presentationTimestamps, timescaleUnits, (x) => x.presentationTimestamp);
		if (index === -1) return -1;
		return sampleTable.presentationTimestamps[index].sampleIndex;
	} else {
		const index = binarySearchLessOrEqual(sampleTable.sampleTimingEntries, timescaleUnits, (x) => x.startDecodeTimestamp);
		if (index === -1) return -1;
		const entry = sampleTable.sampleTimingEntries[index];
		return entry.startIndex + Math.min(Math.floor((timescaleUnits - entry.startDecodeTimestamp) / entry.delta), entry.count - 1);
	}
};
var getKeyframeSampleIndexForTimestamp = (sampleTable, timescaleUnits) => {
	if (!sampleTable.keySampleIndices) return getSampleIndexForTimestamp(sampleTable, timescaleUnits);
	if (sampleTable.presentationTimestamps) {
		const index = binarySearchLessOrEqual(sampleTable.presentationTimestamps, timescaleUnits, (x) => x.presentationTimestamp);
		if (index === -1) return -1;
		for (let i = index; i >= 0; i--) {
			const sampleIndex = sampleTable.presentationTimestamps[i].sampleIndex;
			if (binarySearchExact(sampleTable.keySampleIndices, sampleIndex, (x) => x) !== -1) return sampleIndex;
		}
		return -1;
	} else {
		const sampleIndex = getSampleIndexForTimestamp(sampleTable, timescaleUnits);
		const index = binarySearchLessOrEqual(sampleTable.keySampleIndices, sampleIndex, (x) => x);
		return sampleTable.keySampleIndices[index] ?? -1;
	}
};
var getSampleInfo = (sampleTable, sampleIndex) => {
	const timingEntryIndex = binarySearchLessOrEqual(sampleTable.sampleTimingEntries, sampleIndex, (x) => x.startIndex);
	const timingEntry = sampleTable.sampleTimingEntries[timingEntryIndex];
	if (!timingEntry || timingEntry.startIndex + timingEntry.count <= sampleIndex) return null;
	let presentationTimestamp = timingEntry.startDecodeTimestamp + (sampleIndex - timingEntry.startIndex) * timingEntry.delta;
	const offsetEntryIndex = binarySearchLessOrEqual(sampleTable.sampleCompositionTimeOffsets, sampleIndex, (x) => x.startIndex);
	const offsetEntry = sampleTable.sampleCompositionTimeOffsets[offsetEntryIndex];
	if (offsetEntry && sampleIndex - offsetEntry.startIndex < offsetEntry.count) presentationTimestamp += offsetEntry.offset;
	const sampleSize = sampleTable.sampleSizes[Math.min(sampleIndex, sampleTable.sampleSizes.length - 1)];
	const chunkEntryIndex = binarySearchLessOrEqual(sampleTable.sampleToChunk, sampleIndex, (x) => x.startSampleIndex);
	const chunkEntry = sampleTable.sampleToChunk[chunkEntryIndex];
	assert(chunkEntry);
	const chunkIndex = chunkEntry.startChunkIndex + Math.floor((sampleIndex - chunkEntry.startSampleIndex) / chunkEntry.samplesPerChunk);
	const chunkOffset = sampleTable.chunkOffsets[chunkIndex];
	const startSampleIndexOfChunk = chunkEntry.startSampleIndex + (chunkIndex - chunkEntry.startChunkIndex) * chunkEntry.samplesPerChunk;
	let chunkSize = 0;
	let sampleOffset = chunkOffset;
	if (sampleTable.sampleSizes.length === 1) {
		sampleOffset += sampleSize * (sampleIndex - startSampleIndexOfChunk);
		chunkSize += sampleSize * chunkEntry.samplesPerChunk;
	} else for (let i = startSampleIndexOfChunk; i < startSampleIndexOfChunk + chunkEntry.samplesPerChunk; i++) {
		const sampleSize = sampleTable.sampleSizes[i];
		if (i < sampleIndex) sampleOffset += sampleSize;
		chunkSize += sampleSize;
	}
	let duration = timingEntry.delta;
	if (sampleTable.presentationTimestamps) {
		const presentationIndex = sampleTable.presentationTimestampIndexMap[sampleIndex];
		assert(presentationIndex !== void 0);
		if (presentationIndex < sampleTable.presentationTimestamps.length - 1) duration = sampleTable.presentationTimestamps[presentationIndex + 1].presentationTimestamp - presentationTimestamp;
	}
	return {
		presentationTimestamp,
		duration,
		sampleOffset,
		sampleSize,
		chunkOffset,
		chunkSize,
		isKeyFrame: sampleTable.keySampleIndices ? binarySearchExact(sampleTable.keySampleIndices, sampleIndex, (x) => x) !== -1 : true
	};
};
var getNextKeyframeIndexForSample = (sampleTable, sampleIndex) => {
	if (!sampleTable.keySampleIndices) return sampleIndex + 1;
	const index = binarySearchLessOrEqual(sampleTable.keySampleIndices, sampleIndex, (x) => x);
	return sampleTable.keySampleIndices[index + 1] ?? -1;
};
var offsetFragmentTrackDataByTimestamp = (trackData, timestamp) => {
	trackData.startTimestamp += timestamp;
	trackData.endTimestamp += timestamp;
	for (const sample of trackData.samples) sample.presentationTimestamp += timestamp;
	for (const entry of trackData.presentationTimestamps) entry.presentationTimestamp += timestamp;
};
var readMatrix = (slice) => {
	return [
		readFixed_16_16(slice),
		readFixed_16_16(slice),
		readFixed_2_30(slice),
		readFixed_16_16(slice),
		readFixed_16_16(slice),
		readFixed_2_30(slice),
		readFixed_16_16(slice),
		readFixed_16_16(slice),
		readFixed_2_30(slice)
	];
};
var applySpsPixelAspectRatio = (track, pixelAspectRatio) => {
	const info = track.info;
	if (info.type !== "video") return;
	const { num, den } = pixelAspectRatio;
	if (!(num > 0 && den > 0) || num === den) return;
	if (num > den) {
		info.squarePixelWidth = Math.round(info.width * num / den);
		info.squarePixelHeight = info.height;
	} else {
		info.squarePixelWidth = info.width;
		info.squarePixelHeight = Math.round(info.height * den / num);
	}
};
var sampleTableIsEmpty = (sampleTable) => {
	return sampleTable.sampleSizes.length === 0;
};
var getOrCreateEncryptionAuxInfo = (track) => {
	if (track.currentFragmentState) return track.currentFragmentState.encryptionAuxInfo ??= {
		defaultSampleInfoSize: 0,
		sampleSizes: null,
		sampleCount: 0,
		offset: null,
		resolved: null
	};
	else return track.encryptionAuxInfo ??= {
		defaultSampleInfoSize: 0,
		sampleSizes: null,
		sampleCount: 0,
		offset: null,
		resolved: null
	};
};
var resolveEncryptionAuxInfo = async (reader, encryptionInfo, aux) => {
	if (aux.resolved) return aux.resolved;
	if (aux.offset === null || aux.sampleCount === 0) throw new Error("Incomplete saiz/saio info; cannot resolve encryption data.");
	let totalSize = 0;
	if (aux.defaultSampleInfoSize > 0) totalSize = aux.defaultSampleInfoSize * aux.sampleCount;
	else {
		assert(aux.sampleSizes);
		for (let i = 0; i < aux.sampleCount; i++) totalSize += aux.sampleSizes[i];
	}
	let slice = reader.requestSlice(aux.offset, totalSize);
	if (isThenable(slice)) slice = await slice;
	if (!slice) throw new Error("Failed to read auxiliary encryption info.");
	const ivSize = encryptionInfo.defaultPerSampleIvSize;
	assert(ivSize !== null);
	const entries = [];
	for (let i = 0; i < aux.sampleCount; i++) {
		const entrySize = aux.defaultSampleInfoSize > 0 ? aux.defaultSampleInfoSize : aux.sampleSizes[i];
		const iv = /* @__PURE__ */ new Uint8Array(16);
		if (ivSize > 0) iv.set(readBytes(slice, ivSize), 0);
		else iv.set(encryptionInfo.defaultConstantIv, 0);
		let subsamples = null;
		if (entrySize > ivSize) {
			const subsampleCount = readU16Be(slice);
			subsamples = [];
			for (let j = 0; j < subsampleCount; j++) {
				const clearLen = readU16Be(slice);
				const protectedLen = readU32Be(slice);
				subsamples.push({
					clearLen,
					protectedLen
				});
			}
		}
		entries.push({
			iv,
			subsamples
		});
	}
	aux.resolved = entries;
	return entries;
};
var getDefaultSampleEncryption = (encryptionInfo) => {
	if (!encryptionInfo.defaultConstantIv) return null;
	return {
		iv: encryptionInfo.defaultConstantIv,
		subsamples: null
	};
};
var decryptSample = async (track, sampleEncryption, data, fragment) => {
	assert(track.encryptionInfo);
	const encryptionInfo = track.encryptionInfo;
	assert(encryptionInfo.defaultKid !== null);
	const keyId = encryptionInfo.defaultKid;
	let keyBytes;
	const cacheEntry = track.demuxer.decryptionKeyCache.get(keyId);
	if (cacheEntry) keyBytes = await cacheEntry;
	else {
		if (!track.demuxer.input._formatOptions.isobmff?.resolveKeyId) throw new Error("Encrypted media samples encountered. To decrypt them, please provide a callback for InputOptions.formatOptions.isobmff.resolveKeyId.");
		const promise = (async () => {
			let psshBoxes = track.demuxer.psshBoxes;
			if (fragment) {
				psshBoxes = [...psshBoxes, ...fragment.psshBoxes].filter((x) => x.keyIds === null || x.keyIds.includes(keyId));
				for (let i = 0; i < psshBoxes.length - 1; i++) for (let j = i + 1; j < psshBoxes.length; j++) if (psshBoxesAreEqual(psshBoxes[i], psshBoxes[j])) {
					psshBoxes.splice(j, 1);
					j--;
				}
			}
			const keyResult = await track.demuxer.input._formatOptions.isobmff.resolveKeyId({
				keyId,
				psshBoxes
			});
			if (!(typeof keyResult === "string" && keyResult.length === 32 && HEX_STRING_REGEX.test(keyResult) || keyResult instanceof Uint8Array && keyResult.byteLength === 16)) throw new TypeError("resolveKeyId must return a 32-character hex string or a 16-byte Uint8Array containing the decryption key.");
			return keyResult instanceof Uint8Array ? keyResult : hexStringToBytes(keyResult);
		})();
		track.demuxer.decryptionKeyCache.set(keyId, promise);
		keyBytes = await promise;
	}
	if (encryptionInfo.scheme === "cenc" || encryptionInfo.scheme === "cens") return decryptCtr(keyBytes, encryptionInfo, sampleEncryption, data);
	else return decryptCbcs(keyBytes, encryptionInfo, sampleEncryption, data);
};
var decryptCtr = async (key, encryptionInfo, sampleEncryption, data) => {
	const counter = /* @__PURE__ */ new Uint8Array(16);
	counter.set(sampleEncryption.iv, 0);
	const cryptoKey = await crypto.subtle.importKey("raw", key, { name: "AES-CTR" }, false, ["decrypt"]);
	const cryptApply = async (input) => {
		const plaintext = await crypto.subtle.decrypt({
			name: "AES-CTR",
			counter,
			length: 64
		}, cryptoKey, input);
		return new Uint8Array(plaintext);
	};
	if (!sampleEncryption.subsamples) return cryptApply(data);
	assert(encryptionInfo.defaultCryptByteBlock !== null && encryptionInfo.defaultSkipByteBlock !== null);
	const cryptRanges = collectCryptRanges(sampleEncryption.subsamples, encryptionInfo.defaultCryptByteBlock, encryptionInfo.defaultSkipByteBlock);
	let totalCryptLen = 0;
	for (const range of cryptRanges) for (const seg of range.perSubsample) totalCryptLen += seg.length;
	const cryptBuffer = new Uint8Array(totalCryptLen);
	let writePos = 0;
	for (const range of cryptRanges) for (const seg of range.perSubsample) {
		cryptBuffer.set(data.subarray(seg.offset, seg.offset + seg.length), writePos);
		writePos += seg.length;
	}
	const plain = await cryptApply(cryptBuffer);
	const output = new Uint8Array(data);
	let readPos = 0;
	for (const range of cryptRanges) for (const seg of range.perSubsample) {
		output.set(plain.subarray(readPos, readPos + seg.length), seg.offset);
		readPos += seg.length;
	}
	return output;
};
var decryptCbcs = (key, encryptionInfo, sampleEncryption, data) => {
	const ctx = new Aes128CbcContext();
	ctx.init({
		key,
		iv: sampleEncryption.iv
	});
	const cryptByteBlock = encryptionInfo.defaultCryptByteBlock;
	const skipByteBlock = encryptionInfo.defaultSkipByteBlock;
	assert(cryptByteBlock !== null && skipByteBlock !== null);
	if (!sampleEncryption.subsamples) {
		const output = new Uint8Array(data);
		const numBlocks = Math.floor(data.length / 16);
		for (let b = 0; b < numBlocks; b++) {
			const off = b * 16;
			ctx.in.set(data.subarray(off, off + 16));
			ctx.decrypt();
			output.set(ctx.out, off);
		}
		return output;
	}
	if (cryptByteBlock === 0 && skipByteBlock === 0) throw new Error("cbcs with subsamples requires pattern encryption.");
	const output = new Uint8Array(data);
	const cryptRanges = collectCryptRanges(sampleEncryption.subsamples, cryptByteBlock, skipByteBlock);
	const ivView = new DataView(sampleEncryption.iv.buffer, sampleEncryption.iv.byteOffset, 16);
	for (const range of cryptRanges) {
		ctx.iv[0] = ivView.getUint32(0, false);
		ctx.iv[1] = ivView.getUint32(4, false);
		ctx.iv[2] = ivView.getUint32(8, false);
		ctx.iv[3] = ivView.getUint32(12, false);
		for (const seg of range.perSubsample) {
			const numBlocks = seg.length / 16;
			for (let b = 0; b < numBlocks; b++) {
				const offset = seg.offset + b * 16;
				ctx.in.set(data.subarray(offset, offset + 16));
				ctx.decrypt();
				output.set(ctx.out, offset);
			}
		}
	}
	return output;
};
var collectCryptRanges = (subsamples, cryptByteBlock, skipByteBlock) => {
	const ranges = [];
	const hasPattern = cryptByteBlock !== 0 || skipByteBlock !== 0;
	let cursor = 0;
	for (const subsample of subsamples) {
		cursor += subsample.clearLen;
		const perSubsample = [];
		if (!hasPattern) {
			if (subsample.protectedLen > 0) perSubsample.push({
				offset: cursor,
				length: subsample.protectedLen
			});
			cursor += subsample.protectedLen;
		} else {
			let remaining = subsample.protectedLen;
			let pos = cursor;
			while (remaining > 0) {
				if (remaining < 16 * cryptByteBlock) break;
				const cryptBytes = 16 * cryptByteBlock;
				perSubsample.push({
					offset: pos,
					length: cryptBytes
				});
				pos += cryptBytes;
				remaining -= cryptBytes;
				const skipBytes = Math.min(16 * skipByteBlock, remaining);
				pos += skipBytes;
				remaining -= skipBytes;
			}
			cursor += subsample.protectedLen;
		}
		ranges.push({ perSubsample });
	}
	return ranges;
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/matroska/ebml.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
/** Wrapper around a number to be able to differentiate it in the writer. */
var EBMLFloat32 = class {
	constructor(value) {
		this.value = value;
	}
};
/** Wrapper around a number to be able to differentiate it in the writer. */
var EBMLFloat64 = class {
	constructor(value) {
		this.value = value;
	}
};
/** Wrapper around a number to be able to differentiate it in the writer. */
var EBMLSignedInt = class {
	constructor(value) {
		this.value = value;
	}
};
var EBMLUnicodeString = class {
	constructor(value) {
		this.value = value;
	}
};
/** Defines some of the EBML IDs used by Matroska files. */
var EBMLId;
(function(EBMLId) {
	EBMLId[EBMLId["EBML"] = 440786851] = "EBML";
	EBMLId[EBMLId["EBMLVersion"] = 17030] = "EBMLVersion";
	EBMLId[EBMLId["EBMLReadVersion"] = 17143] = "EBMLReadVersion";
	EBMLId[EBMLId["EBMLMaxIDLength"] = 17138] = "EBMLMaxIDLength";
	EBMLId[EBMLId["EBMLMaxSizeLength"] = 17139] = "EBMLMaxSizeLength";
	EBMLId[EBMLId["DocType"] = 17026] = "DocType";
	EBMLId[EBMLId["DocTypeVersion"] = 17031] = "DocTypeVersion";
	EBMLId[EBMLId["DocTypeReadVersion"] = 17029] = "DocTypeReadVersion";
	EBMLId[EBMLId["Void"] = 236] = "Void";
	EBMLId[EBMLId["Segment"] = 408125543] = "Segment";
	EBMLId[EBMLId["SeekHead"] = 290298740] = "SeekHead";
	EBMLId[EBMLId["Seek"] = 19899] = "Seek";
	EBMLId[EBMLId["SeekID"] = 21419] = "SeekID";
	EBMLId[EBMLId["SeekPosition"] = 21420] = "SeekPosition";
	EBMLId[EBMLId["Duration"] = 17545] = "Duration";
	EBMLId[EBMLId["Info"] = 357149030] = "Info";
	EBMLId[EBMLId["TimestampScale"] = 2807729] = "TimestampScale";
	EBMLId[EBMLId["MuxingApp"] = 19840] = "MuxingApp";
	EBMLId[EBMLId["WritingApp"] = 22337] = "WritingApp";
	EBMLId[EBMLId["Tracks"] = 374648427] = "Tracks";
	EBMLId[EBMLId["TrackEntry"] = 174] = "TrackEntry";
	EBMLId[EBMLId["TrackNumber"] = 215] = "TrackNumber";
	EBMLId[EBMLId["TrackUID"] = 29637] = "TrackUID";
	EBMLId[EBMLId["TrackType"] = 131] = "TrackType";
	EBMLId[EBMLId["FlagEnabled"] = 185] = "FlagEnabled";
	EBMLId[EBMLId["FlagDefault"] = 136] = "FlagDefault";
	EBMLId[EBMLId["FlagForced"] = 21930] = "FlagForced";
	EBMLId[EBMLId["FlagOriginal"] = 21934] = "FlagOriginal";
	EBMLId[EBMLId["FlagHearingImpaired"] = 21931] = "FlagHearingImpaired";
	EBMLId[EBMLId["FlagVisualImpaired"] = 21932] = "FlagVisualImpaired";
	EBMLId[EBMLId["FlagCommentary"] = 21935] = "FlagCommentary";
	EBMLId[EBMLId["FlagLacing"] = 156] = "FlagLacing";
	EBMLId[EBMLId["Name"] = 21358] = "Name";
	EBMLId[EBMLId["Language"] = 2274716] = "Language";
	EBMLId[EBMLId["LanguageBCP47"] = 2274717] = "LanguageBCP47";
	EBMLId[EBMLId["CodecID"] = 134] = "CodecID";
	EBMLId[EBMLId["CodecPrivate"] = 25506] = "CodecPrivate";
	EBMLId[EBMLId["CodecDelay"] = 22186] = "CodecDelay";
	EBMLId[EBMLId["SeekPreRoll"] = 22203] = "SeekPreRoll";
	EBMLId[EBMLId["DefaultDuration"] = 2352003] = "DefaultDuration";
	EBMLId[EBMLId["Video"] = 224] = "Video";
	EBMLId[EBMLId["PixelWidth"] = 176] = "PixelWidth";
	EBMLId[EBMLId["PixelHeight"] = 186] = "PixelHeight";
	EBMLId[EBMLId["DisplayWidth"] = 21680] = "DisplayWidth";
	EBMLId[EBMLId["DisplayHeight"] = 21690] = "DisplayHeight";
	EBMLId[EBMLId["DisplayUnit"] = 21682] = "DisplayUnit";
	EBMLId[EBMLId["AlphaMode"] = 21440] = "AlphaMode";
	EBMLId[EBMLId["Audio"] = 225] = "Audio";
	EBMLId[EBMLId["SamplingFrequency"] = 181] = "SamplingFrequency";
	EBMLId[EBMLId["Channels"] = 159] = "Channels";
	EBMLId[EBMLId["BitDepth"] = 25188] = "BitDepth";
	EBMLId[EBMLId["SimpleBlock"] = 163] = "SimpleBlock";
	EBMLId[EBMLId["BlockGroup"] = 160] = "BlockGroup";
	EBMLId[EBMLId["Block"] = 161] = "Block";
	EBMLId[EBMLId["BlockAdditions"] = 30113] = "BlockAdditions";
	EBMLId[EBMLId["BlockMore"] = 166] = "BlockMore";
	EBMLId[EBMLId["BlockAdditional"] = 165] = "BlockAdditional";
	EBMLId[EBMLId["BlockAddID"] = 238] = "BlockAddID";
	EBMLId[EBMLId["BlockDuration"] = 155] = "BlockDuration";
	EBMLId[EBMLId["ReferenceBlock"] = 251] = "ReferenceBlock";
	EBMLId[EBMLId["Cluster"] = 524531317] = "Cluster";
	EBMLId[EBMLId["Timestamp"] = 231] = "Timestamp";
	EBMLId[EBMLId["Cues"] = 475249515] = "Cues";
	EBMLId[EBMLId["CuePoint"] = 187] = "CuePoint";
	EBMLId[EBMLId["CueTime"] = 179] = "CueTime";
	EBMLId[EBMLId["CueTrackPositions"] = 183] = "CueTrackPositions";
	EBMLId[EBMLId["CueTrack"] = 247] = "CueTrack";
	EBMLId[EBMLId["CueClusterPosition"] = 241] = "CueClusterPosition";
	EBMLId[EBMLId["Colour"] = 21936] = "Colour";
	EBMLId[EBMLId["MatrixCoefficients"] = 21937] = "MatrixCoefficients";
	EBMLId[EBMLId["TransferCharacteristics"] = 21946] = "TransferCharacteristics";
	EBMLId[EBMLId["Primaries"] = 21947] = "Primaries";
	EBMLId[EBMLId["Range"] = 21945] = "Range";
	EBMLId[EBMLId["Projection"] = 30320] = "Projection";
	EBMLId[EBMLId["ProjectionType"] = 30321] = "ProjectionType";
	EBMLId[EBMLId["ProjectionPoseYaw"] = 30323] = "ProjectionPoseYaw";
	EBMLId[EBMLId["ProjectionPosePitch"] = 30324] = "ProjectionPosePitch";
	EBMLId[EBMLId["ProjectionPoseRoll"] = 30325] = "ProjectionPoseRoll";
	EBMLId[EBMLId["Attachments"] = 423732329] = "Attachments";
	EBMLId[EBMLId["AttachedFile"] = 24999] = "AttachedFile";
	EBMLId[EBMLId["FileDescription"] = 18046] = "FileDescription";
	EBMLId[EBMLId["FileName"] = 18030] = "FileName";
	EBMLId[EBMLId["FileMediaType"] = 18016] = "FileMediaType";
	EBMLId[EBMLId["FileData"] = 18012] = "FileData";
	EBMLId[EBMLId["FileUID"] = 18094] = "FileUID";
	EBMLId[EBMLId["Chapters"] = 272869232] = "Chapters";
	EBMLId[EBMLId["Tags"] = 307544935] = "Tags";
	EBMLId[EBMLId["Tag"] = 29555] = "Tag";
	EBMLId[EBMLId["Targets"] = 25536] = "Targets";
	EBMLId[EBMLId["TargetTypeValue"] = 26826] = "TargetTypeValue";
	EBMLId[EBMLId["TargetType"] = 25546] = "TargetType";
	EBMLId[EBMLId["TagTrackUID"] = 25541] = "TagTrackUID";
	EBMLId[EBMLId["TagEditionUID"] = 25545] = "TagEditionUID";
	EBMLId[EBMLId["TagChapterUID"] = 25540] = "TagChapterUID";
	EBMLId[EBMLId["TagAttachmentUID"] = 25542] = "TagAttachmentUID";
	EBMLId[EBMLId["SimpleTag"] = 26568] = "SimpleTag";
	EBMLId[EBMLId["TagName"] = 17827] = "TagName";
	EBMLId[EBMLId["TagLanguage"] = 17530] = "TagLanguage";
	EBMLId[EBMLId["TagString"] = 17543] = "TagString";
	EBMLId[EBMLId["TagBinary"] = 17541] = "TagBinary";
	EBMLId[EBMLId["ContentEncodings"] = 28032] = "ContentEncodings";
	EBMLId[EBMLId["ContentEncoding"] = 25152] = "ContentEncoding";
	EBMLId[EBMLId["ContentEncodingOrder"] = 20529] = "ContentEncodingOrder";
	EBMLId[EBMLId["ContentEncodingScope"] = 20530] = "ContentEncodingScope";
	EBMLId[EBMLId["ContentCompression"] = 20532] = "ContentCompression";
	EBMLId[EBMLId["ContentCompAlgo"] = 16980] = "ContentCompAlgo";
	EBMLId[EBMLId["ContentCompSettings"] = 16981] = "ContentCompSettings";
	EBMLId[EBMLId["ContentEncryption"] = 20533] = "ContentEncryption";
})(EBMLId || (EBMLId = {}));
var LEVEL_0_EBML_IDS = [EBMLId.EBML, EBMLId.Segment];
var LEVEL_1_EBML_IDS = [
	EBMLId.SeekHead,
	EBMLId.Info,
	EBMLId.Cluster,
	EBMLId.Tracks,
	EBMLId.Cues,
	EBMLId.Attachments,
	EBMLId.Chapters,
	EBMLId.Tags
];
var LEVEL_0_AND_1_EBML_IDS = [...LEVEL_0_EBML_IDS, ...LEVEL_1_EBML_IDS];
var measureUnsignedInt = (value) => {
	if (value < 256) return 1;
	else if (value < 65536) return 2;
	else if (value < 1 << 24) return 3;
	else if (value < 2 ** 32) return 4;
	else if (value < 2 ** 40) return 5;
	else return 6;
};
var measureUnsignedBigInt = (value) => {
	if (value < 1n << 8n) return 1;
	else if (value < 1n << 16n) return 2;
	else if (value < 1n << 24n) return 3;
	else if (value < 1n << 32n) return 4;
	else if (value < 1n << 40n) return 5;
	else if (value < 1n << 48n) return 6;
	else if (value < 1n << 56n) return 7;
	else return 8;
};
var measureSignedInt = (value) => {
	if (value >= -64 && value < 64) return 1;
	else if (value >= -8192 && value < 8192) return 2;
	else if (value >= -1048576 && value < 1 << 20) return 3;
	else if (value >= -134217728 && value < 1 << 27) return 4;
	else if (value >= -(2 ** 34) && value < 2 ** 34) return 5;
	else return 6;
};
var measureVarInt = (value) => {
	if (value < 127)
 /** Top bit is set, leaving 7 bits to hold the integer, but we can't store
	* 127 because "all bits set to one" is a reserved value. Same thing for the
	* other cases below:
	*/
	return 1;
	else if (value < 16383) return 2;
	else if (value < (1 << 21) - 1) return 3;
	else if (value < (1 << 28) - 1) return 4;
	else if (value < 2 ** 35 - 1) return 5;
	else if (value < 2 ** 42 - 1) return 6;
	else throw new Error("EBML varint size not supported " + value);
};
var EBMLWriter = class {
	constructor(writer) {
		this.writer = writer;
		this.helper = /* @__PURE__ */ new Uint8Array(8);
		this.helperView = new DataView(this.helper.buffer);
		/**
		* Stores the position from the start of the file to where EBML elements have been written. This is used to
		* rewrite/edit elements that were already added before, and to measure sizes of things.
		*/
		this.offsets = /* @__PURE__ */ new WeakMap();
		/** Same as offsets, but stores position where the element's data starts (after ID and size fields). */
		this.dataOffsets = /* @__PURE__ */ new WeakMap();
	}
	writeByte(value) {
		this.helperView.setUint8(0, value);
		this.writer.write(this.helper.subarray(0, 1));
	}
	writeFloat32(value) {
		this.helperView.setFloat32(0, value, false);
		this.writer.write(this.helper.subarray(0, 4));
	}
	writeFloat64(value) {
		this.helperView.setFloat64(0, value, false);
		this.writer.write(this.helper);
	}
	writeUnsignedInt(value, width = measureUnsignedInt(value)) {
		let pos = 0;
		switch (width) {
			case 6: this.helperView.setUint8(pos++, value / 2 ** 40 | 0);
			case 5: this.helperView.setUint8(pos++, value / 2 ** 32 | 0);
			case 4: this.helperView.setUint8(pos++, value >> 24);
			case 3: this.helperView.setUint8(pos++, value >> 16);
			case 2: this.helperView.setUint8(pos++, value >> 8);
			case 1:
				this.helperView.setUint8(pos++, value);
				break;
			default: throw new Error("Bad unsigned int size " + width);
		}
		this.writer.write(this.helper.subarray(0, pos));
	}
	writeUnsignedBigInt(value, width = measureUnsignedBigInt(value)) {
		let pos = 0;
		for (let i = width - 1; i >= 0; i--) this.helperView.setUint8(pos++, Number(value >> BigInt(i * 8) & 255n));
		this.writer.write(this.helper.subarray(0, pos));
	}
	writeSignedInt(value, width = measureSignedInt(value)) {
		if (value < 0) value += 2 ** (width * 8);
		this.writeUnsignedInt(value, width);
	}
	writeVarInt(value, width = measureVarInt(value)) {
		let pos = 0;
		switch (width) {
			case 1:
				this.helperView.setUint8(pos++, 128 | value);
				break;
			case 2:
				this.helperView.setUint8(pos++, 64 | value >> 8);
				this.helperView.setUint8(pos++, value);
				break;
			case 3:
				this.helperView.setUint8(pos++, 32 | value >> 16);
				this.helperView.setUint8(pos++, value >> 8);
				this.helperView.setUint8(pos++, value);
				break;
			case 4:
				this.helperView.setUint8(pos++, 16 | value >> 24);
				this.helperView.setUint8(pos++, value >> 16);
				this.helperView.setUint8(pos++, value >> 8);
				this.helperView.setUint8(pos++, value);
				break;
			case 5:
				/**
				* JavaScript converts its doubles to 32-bit integers for bitwise
				* operations, so we need to do a division by 2^32 instead of a
				* right-shift of 32 to retain those top 3 bits
				*/
				this.helperView.setUint8(pos++, 8 | value / 2 ** 32 & 7);
				this.helperView.setUint8(pos++, value >> 24);
				this.helperView.setUint8(pos++, value >> 16);
				this.helperView.setUint8(pos++, value >> 8);
				this.helperView.setUint8(pos++, value);
				break;
			case 6:
				this.helperView.setUint8(pos++, 4 | value / 2 ** 40 & 3);
				this.helperView.setUint8(pos++, value / 2 ** 32 | 0);
				this.helperView.setUint8(pos++, value >> 24);
				this.helperView.setUint8(pos++, value >> 16);
				this.helperView.setUint8(pos++, value >> 8);
				this.helperView.setUint8(pos++, value);
				break;
			default: throw new Error("Bad EBML varint size " + width);
		}
		this.writer.write(this.helper.subarray(0, pos));
	}
	writeAsciiString(str) {
		this.writer.write(new Uint8Array(str.split("").map((x) => x.charCodeAt(0))));
	}
	writeEBML(data) {
		if (data === null) return;
		if (data instanceof Uint8Array) this.writer.write(data);
		else if (Array.isArray(data)) for (const elem of data) this.writeEBML(elem);
		else {
			this.offsets.set(data, this.writer.getPos());
			this.writeUnsignedInt(data.id);
			if (Array.isArray(data.data)) {
				const sizePos = this.writer.getPos();
				const sizeSize = data.size === -1 ? 1 : data.size ?? 4;
				if (data.size === -1) this.writeByte(255);
				else this.writer.seek(this.writer.getPos() + sizeSize);
				const startPos = this.writer.getPos();
				this.dataOffsets.set(data, startPos);
				this.writeEBML(data.data);
				if (data.size !== -1) {
					const size = this.writer.getPos() - startPos;
					const endPos = this.writer.getPos();
					this.writer.seek(sizePos);
					this.writeVarInt(size, sizeSize);
					this.writer.seek(endPos);
				}
			} else if (typeof data.data === "number") {
				const size = data.size ?? measureUnsignedInt(data.data);
				this.writeVarInt(size);
				this.writeUnsignedInt(data.data, size);
			} else if (typeof data.data === "bigint") {
				const size = data.size ?? measureUnsignedBigInt(data.data);
				this.writeVarInt(size);
				this.writeUnsignedBigInt(data.data, size);
			} else if (typeof data.data === "string") {
				this.writeVarInt(data.data.length);
				this.writeAsciiString(data.data);
			} else if (data.data instanceof Uint8Array) {
				this.writeVarInt(data.data.byteLength, data.size);
				this.writer.write(data.data);
			} else if (data.data instanceof EBMLFloat32) {
				this.writeVarInt(4);
				this.writeFloat32(data.data.value);
			} else if (data.data instanceof EBMLFloat64) {
				this.writeVarInt(8);
				this.writeFloat64(data.data.value);
			} else if (data.data instanceof EBMLSignedInt) {
				const size = data.size ?? measureSignedInt(data.data.value);
				this.writeVarInt(size);
				this.writeSignedInt(data.data.value, size);
			} else if (data.data instanceof EBMLUnicodeString) {
				const bytes = textEncoder.encode(data.data.value);
				this.writeVarInt(bytes.length);
				this.writer.write(bytes);
			} else assertNever(data.data);
		}
	}
};
var readVarIntSize = (slice) => {
	if (slice.remainingLength < 1) return null;
	const firstByte = readU8(slice);
	slice.skip(-1);
	if (firstByte === 0) return null;
	let width = 1;
	let mask = 128;
	while ((firstByte & mask) === 0) {
		width++;
		mask >>= 1;
	}
	if (slice.remainingLength < width) return null;
	return width;
};
var readVarInt = (slice) => {
	if (slice.remainingLength < 1) return null;
	const firstByte = readU8(slice);
	if (firstByte === 0) return null;
	let width = 1;
	let mask = 128;
	while ((firstByte & mask) === 0) {
		width++;
		mask >>= 1;
	}
	if (slice.remainingLength < width - 1) return null;
	let value = firstByte & mask - 1;
	for (let i = 1; i < width; i++) {
		value *= 256;
		value += readU8(slice);
	}
	return value;
};
var readUnsignedInt = (slice, width) => {
	if (width < 1 || width > 8) throw new Error("Bad unsigned int size " + width);
	let value = 0;
	for (let i = 0; i < width; i++) {
		value *= 256;
		value += readU8(slice);
	}
	return value;
};
var readUnsignedBigInt = (slice, width) => {
	if (width < 1) throw new Error("Bad unsigned int size " + width);
	let value = 0n;
	for (let i = 0; i < width; i++) {
		value <<= 8n;
		value += BigInt(readU8(slice));
	}
	return value;
};
var readElementId = (slice) => {
	const size = readVarIntSize(slice);
	if (size === null) return null;
	if (slice.remainingLength < size) return null;
	return readUnsignedInt(slice, size);
};
/** Returns `undefined` to indicate the EBML undefined size. Returns `null` if the size couldn't be read. */
var readElementSize = (slice) => {
	if (slice.remainingLength < 1) return null;
	if (readU8(slice) === 255) return;
	slice.skip(-1);
	const size = readVarInt(slice);
	if (size === null) return null;
	if (size === 72057594037927940) return;
	return size;
};
var readElementHeader = (slice) => {
	assert(slice.remainingLength >= 2);
	const id = readElementId(slice);
	if (id === null) return null;
	const size = readElementSize(slice);
	if (size === null) return null;
	return {
		id,
		size
	};
};
var readAsciiString = (slice, length) => {
	const bytes = readBytes(slice, length);
	let strLength = 0;
	while (strLength < length && bytes[strLength] !== 0) strLength += 1;
	return String.fromCharCode(...bytes.subarray(0, strLength));
};
var readUnicodeString = (slice, length) => {
	const bytes = readBytes(slice, length);
	let strLength = 0;
	while (strLength < length && bytes[strLength] !== 0) strLength += 1;
	return textDecoder.decode(bytes.subarray(0, strLength));
};
var readFloat = (slice, width) => {
	if (width === 0) return 0;
	if (width !== 4 && width !== 8) throw new Error("Bad float size " + width);
	return width === 4 ? readF32Be(slice) : readF64Be(slice);
};
/** Returns the byte offset in the file of the next element with a matching ID. */
var searchForNextElementId = async (reader, startPos, ids, until) => {
	const idsSet = new Set(ids);
	let currentPos = startPos;
	while (until === null || currentPos < until) {
		let slice = reader.requestSliceRange(currentPos, 2, 16);
		if (isThenable(slice)) slice = await slice;
		if (!slice) break;
		const elementHeader = readElementHeader(slice);
		if (!elementHeader) break;
		if (idsSet.has(elementHeader.id)) return {
			pos: currentPos,
			found: true
		};
		assertDefinedSize(elementHeader.size);
		currentPos = slice.filePos + elementHeader.size;
	}
	return {
		pos: until !== null && until > currentPos ? until : currentPos,
		found: false
	};
};
/** Searches for the next occurrence of an element ID using a naive byte-wise search. */
var resync = async (reader, startPos, ids, until) => {
	const CHUNK_SIZE = 2 ** 16;
	const idsSet = new Set(ids);
	let currentPos = startPos;
	while (currentPos < until) {
		let slice = reader.requestSliceRange(currentPos, 0, Math.min(CHUNK_SIZE, until - currentPos));
		if (isThenable(slice)) slice = await slice;
		if (!slice) break;
		if (slice.length < 8) break;
		for (let i = 0; i < slice.length - 8; i++) {
			slice.filePos = currentPos;
			const elementId = readElementId(slice);
			if (elementId !== null && idsSet.has(elementId)) return currentPos;
			currentPos++;
		}
	}
	return null;
};
var CODEC_STRING_MAP = {
	"avc": "V_MPEG4/ISO/AVC",
	"hevc": "V_MPEGH/ISO/HEVC",
	"vp8": "V_VP8",
	"vp9": "V_VP9",
	"av1": "V_AV1",
	"prores": "V_PRORES",
	"aac": "A_AAC",
	"mp3": "A_MPEG/L3",
	"opus": "A_OPUS",
	"vorbis": "A_VORBIS",
	"flac": "A_FLAC",
	"ac3": "A_AC3",
	"eac3": "A_EAC3",
	"dts": "A_DTS",
	"pcm-u8": "A_PCM/INT/LIT",
	"pcm-s16": "A_PCM/INT/LIT",
	"pcm-s16be": "A_PCM/INT/BIG",
	"pcm-s24": "A_PCM/INT/LIT",
	"pcm-s24be": "A_PCM/INT/BIG",
	"pcm-s32": "A_PCM/INT/LIT",
	"pcm-s32be": "A_PCM/INT/BIG",
	"pcm-f32": "A_PCM/FLOAT/IEEE",
	"pcm-f64": "A_PCM/FLOAT/IEEE",
	"webvtt": "S_TEXT/WEBVTT"
};
function assertDefinedSize(size) {
	if (size === void 0) throw new Error("Undefined element size is used in a place where it is not supported.");
}
//#endregion
//#region node_modules/mediabunny/dist/modules/src/matroska/matroska-misc.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var buildMatroskaMimeType = (info) => {
	let string = (info.hasVideo ? "video/" : info.hasAudio ? "audio/" : "application/") + (info.isWebM ? "webm" : "x-matroska");
	if (info.codecStrings.length > 0) {
		const uniqueCodecMimeTypes = [...new Set(info.codecStrings.filter(Boolean))];
		string += `; codecs="${uniqueCodecMimeTypes.join(", ")}"`;
	}
	return string;
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/matroska/matroska-demuxer.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var BlockLacing;
(function(BlockLacing) {
	BlockLacing[BlockLacing["None"] = 0] = "None";
	BlockLacing[BlockLacing["Xiph"] = 1] = "Xiph";
	BlockLacing[BlockLacing["FixedSize"] = 2] = "FixedSize";
	BlockLacing[BlockLacing["Ebml"] = 3] = "Ebml";
})(BlockLacing || (BlockLacing = {}));
var ContentEncodingScope;
(function(ContentEncodingScope) {
	ContentEncodingScope[ContentEncodingScope["Block"] = 1] = "Block";
	ContentEncodingScope[ContentEncodingScope["Private"] = 2] = "Private";
	ContentEncodingScope[ContentEncodingScope["Next"] = 4] = "Next";
})(ContentEncodingScope || (ContentEncodingScope = {}));
var ContentCompAlgo;
(function(ContentCompAlgo) {
	ContentCompAlgo[ContentCompAlgo["Zlib"] = 0] = "Zlib";
	ContentCompAlgo[ContentCompAlgo["Bzlib"] = 1] = "Bzlib";
	ContentCompAlgo[ContentCompAlgo["lzo1x"] = 2] = "lzo1x";
	ContentCompAlgo[ContentCompAlgo["HeaderStripping"] = 3] = "HeaderStripping";
})(ContentCompAlgo || (ContentCompAlgo = {}));
var METADATA_ELEMENTS = [
	{
		id: EBMLId.SeekHead,
		flag: "seekHeadSeen"
	},
	{
		id: EBMLId.Info,
		flag: "infoSeen"
	},
	{
		id: EBMLId.Tracks,
		flag: "tracksSeen"
	},
	{
		id: EBMLId.Cues,
		flag: "cuesSeen"
	}
];
var MAX_RESYNC_LENGTH = 10 * 2 ** 20;
var MatroskaDemuxer = class extends Demuxer {
	constructor(input) {
		super(input);
		this.readMetadataPromise = null;
		this.segments = [];
		this.currentSegment = null;
		this.currentTrack = null;
		this.currentCluster = null;
		this.currentBlock = null;
		this.currentBlockAdditional = null;
		this.currentCueTime = null;
		this.currentDecodingInstruction = null;
		this.currentTagTargetIsMovie = true;
		this.currentSimpleTagName = null;
		this.currentAttachedFile = null;
		this.isWebM = false;
		this.reader = input._reader;
	}
	async getTrackBackings() {
		await this.readMetadata();
		return this.segments.flatMap((segment) => segment.tracks.map((track) => track.trackBacking));
	}
	async getMimeType() {
		await this.readMetadata();
		const backings = await this.getTrackBackings();
		const codecStrings = await Promise.all(backings.map((x) => x.getDecoderConfig().then((c) => c?.codec ?? null)));
		return buildMatroskaMimeType({
			isWebM: this.isWebM,
			hasVideo: this.segments.some((segment) => segment.tracks.some((x) => x.info?.type === "video")),
			hasAudio: this.segments.some((segment) => segment.tracks.some((x) => x.info?.type === "audio")),
			codecStrings: codecStrings.filter(Boolean)
		});
	}
	async getMetadataTags() {
		await this.readMetadata();
		for (const segment of this.segments) if (!segment.metadataTagsCollected) {
			if (this.reader.fileSize !== null) await this.loadSegmentMetadata(segment);
			segment.metadataTagsCollected = true;
		}
		let metadataTags = {};
		for (const segment of this.segments) metadataTags = {
			...metadataTags,
			...segment.metadataTags
		};
		return metadataTags;
	}
	readMetadata() {
		return this.readMetadataPromise ??= (async () => {
			let currentPos = 0;
			while (true) {
				let slice = this.reader.requestSliceRange(currentPos, 2, 16);
				if (isThenable(slice)) slice = await slice;
				if (!slice) break;
				const header = readElementHeader(slice);
				if (!header) break;
				const id = header.id;
				let size = header.size;
				const dataStartPos = slice.filePos;
				if (id === EBMLId.EBML) {
					assertDefinedSize(size);
					let slice = this.reader.requestSlice(dataStartPos, size);
					if (isThenable(slice)) slice = await slice;
					if (!slice) break;
					this.readContiguousElements(slice);
				} else if (id === EBMLId.Segment) {
					await this.readSegment(dataStartPos, size);
					if (size === void 0) break;
					if (this.reader.fileSize === null) break;
				} else if (id === EBMLId.Cluster) {
					if (this.reader.fileSize === null) break;
					if (size === void 0) size = (await searchForNextElementId(this.reader, dataStartPos, LEVEL_0_AND_1_EBML_IDS, this.reader.fileSize)).pos - dataStartPos;
					const lastSegment = last(this.segments);
					if (lastSegment) lastSegment.elementEndPos = dataStartPos + size;
				}
				assertDefinedSize(size);
				currentPos = dataStartPos + size;
			}
		})();
	}
	async readSegment(segmentDataStart, dataSize) {
		this.currentSegment = {
			seekHeadSeen: false,
			infoSeen: false,
			tracksSeen: false,
			cuesSeen: false,
			tagsSeen: false,
			attachmentsSeen: false,
			timestampScale: -1,
			timestampFactor: -1,
			duration: -1,
			seekEntries: [],
			tracks: [],
			cuePoints: [],
			dataStartPos: segmentDataStart,
			elementEndPos: dataSize === void 0 ? null : segmentDataStart + dataSize,
			clusterSeekStartPos: segmentDataStart,
			lastReadCluster: null,
			metadataTags: {},
			metadataTagsCollected: false
		};
		this.segments.push(this.currentSegment);
		let currentPos = segmentDataStart;
		const visitedSeekHeadPositions = /* @__PURE__ */ new Set();
		while (this.currentSegment.elementEndPos === null || currentPos < this.currentSegment.elementEndPos) {
			let slice = this.reader.requestSliceRange(currentPos, 2, 16);
			if (isThenable(slice)) slice = await slice;
			if (!slice) break;
			const elementStartPos = currentPos;
			const header = readElementHeader(slice);
			if (!header || !LEVEL_1_EBML_IDS.includes(header.id) && header.id !== EBMLId.Void) {
				const nextPos = await resync(this.reader, elementStartPos, LEVEL_1_EBML_IDS, Math.min(this.currentSegment.elementEndPos ?? Infinity, elementStartPos + MAX_RESYNC_LENGTH));
				if (nextPos) {
					currentPos = nextPos;
					continue;
				} else break;
			}
			const { id, size } = header;
			const dataStartPos = slice.filePos;
			const metadataElementIndex = METADATA_ELEMENTS.findIndex((x) => x.id === id);
			if (metadataElementIndex !== -1) {
				const field = METADATA_ELEMENTS[metadataElementIndex].flag;
				this.currentSegment[field] = true;
				if (id === EBMLId.SeekHead) visitedSeekHeadPositions.add(elementStartPos - segmentDataStart);
				assertDefinedSize(size);
				let slice = this.reader.requestSlice(dataStartPos, size);
				if (isThenable(slice)) slice = await slice;
				if (slice) this.readContiguousElements(slice);
			} else if (id === EBMLId.Tags || id === EBMLId.Attachments) {
				if (id === EBMLId.Tags) this.currentSegment.tagsSeen = true;
				else this.currentSegment.attachmentsSeen = true;
				assertDefinedSize(size);
				let slice = this.reader.requestSlice(dataStartPos, size);
				if (isThenable(slice)) slice = await slice;
				if (slice) this.readContiguousElements(slice);
			} else if (id === EBMLId.Cluster) {
				this.currentSegment.clusterSeekStartPos = elementStartPos;
				break;
			}
			if (size === void 0) break;
			else currentPos = dataStartPos + size;
		}
		if (this.reader.fileSize !== null) while (true) {
			const seekEntry = this.currentSegment.seekEntries.find((x) => x.id === EBMLId.SeekHead && !visitedSeekHeadPositions.has(x.segmentPosition));
			if (!seekEntry) break;
			visitedSeekHeadPositions.add(seekEntry.segmentPosition);
			let slice = this.reader.requestSliceRange(segmentDataStart + seekEntry.segmentPosition, 2, 16);
			if (isThenable(slice)) slice = await slice;
			if (!slice) continue;
			const header = readElementHeader(slice);
			if (!header || header.id !== EBMLId.SeekHead) continue;
			const { size } = header;
			assertDefinedSize(size);
			let dataSlice = this.reader.requestSlice(slice.filePos, size);
			if (isThenable(dataSlice)) dataSlice = await dataSlice;
			if (!dataSlice) continue;
			this.readContiguousElements(dataSlice);
		}
		this.currentSegment.seekEntries.sort((a, b) => a.segmentPosition - b.segmentPosition);
		if (this.reader.fileSize !== null) for (const seekEntry of this.currentSegment.seekEntries) {
			const target = METADATA_ELEMENTS.find((x) => x.id === seekEntry.id);
			if (!target) continue;
			if (this.currentSegment[target.flag]) continue;
			let slice = this.reader.requestSliceRange(segmentDataStart + seekEntry.segmentPosition, 2, 16);
			if (isThenable(slice)) slice = await slice;
			if (!slice) continue;
			const header = readElementHeader(slice);
			if (!header) continue;
			const { id, size } = header;
			if (id !== target.id) continue;
			assertDefinedSize(size);
			this.currentSegment[target.flag] = true;
			let dataSlice = this.reader.requestSlice(slice.filePos, size);
			if (isThenable(dataSlice)) dataSlice = await dataSlice;
			if (!dataSlice) continue;
			this.readContiguousElements(dataSlice);
		}
		if (this.currentSegment.timestampScale === -1) {
			this.currentSegment.timestampScale = 1e6;
			this.currentSegment.timestampFactor = 1e3;
		}
		for (const track of this.currentSegment.tracks) if (track.defaultDurationNs !== null) track.defaultDuration = this.currentSegment.timestampFactor * track.defaultDurationNs / 1e9;
		const idToTrack = new Map(this.currentSegment.tracks.map((x) => [x.id, x]));
		for (const cuePoint of this.currentSegment.cuePoints) {
			const track = idToTrack.get(cuePoint.trackId);
			if (track) track.cuePoints.push(cuePoint);
		}
		for (const track of this.currentSegment.tracks) {
			track.cuePoints.sort((a, b) => a.time - b.time);
			for (let i = 0; i < track.cuePoints.length - 1; i++) {
				const cuePoint1 = track.cuePoints[i];
				const cuePoint2 = track.cuePoints[i + 1];
				if (cuePoint1.time === cuePoint2.time) {
					track.cuePoints.splice(i + 1, 1);
					i--;
				}
			}
		}
		let trackWithMostCuePoints = null;
		let maxCuePointCount = -Infinity;
		for (const track of this.currentSegment.tracks) if (track.cuePoints.length > maxCuePointCount) {
			maxCuePointCount = track.cuePoints.length;
			trackWithMostCuePoints = track;
		}
		for (const track of this.currentSegment.tracks) if (track.cuePoints.length === 0) track.cuePoints = trackWithMostCuePoints.cuePoints;
		this.currentSegment = null;
	}
	async readCluster(startPos, segment) {
		if (segment.lastReadCluster?.elementStartPos === startPos) return segment.lastReadCluster;
		let headerSlice = this.reader.requestSliceRange(startPos, 2, 16);
		if (isThenable(headerSlice)) headerSlice = await headerSlice;
		assert(headerSlice);
		const elementStartPos = startPos;
		const elementHeader = readElementHeader(headerSlice);
		assert(elementHeader);
		const id = elementHeader.id;
		assert(id === EBMLId.Cluster);
		let size = elementHeader.size;
		const dataStartPos = headerSlice.filePos;
		if (size === void 0) size = (await searchForNextElementId(this.reader, dataStartPos, LEVEL_0_AND_1_EBML_IDS, segment.elementEndPos)).pos - dataStartPos;
		let dataSlice = this.reader.requestSlice(dataStartPos, size);
		if (isThenable(dataSlice)) dataSlice = await dataSlice;
		const cluster = {
			segment,
			elementStartPos,
			elementEndPos: dataStartPos + size,
			dataStartPos,
			timestamp: -1,
			trackData: /* @__PURE__ */ new Map()
		};
		this.currentCluster = cluster;
		if (dataSlice) cluster.elementEndPos = this.readContiguousElements(dataSlice, LEVEL_0_AND_1_EBML_IDS);
		for (const [, trackData] of cluster.trackData) {
			const track = trackData.track;
			assert(trackData.blocks.length > 0);
			let hasLacedBlocks = false;
			for (let i = 0; i < trackData.blocks.length; i++) {
				const block = trackData.blocks[i];
				block.timestamp += cluster.timestamp;
				hasLacedBlocks ||= block.lacing !== BlockLacing.None;
			}
			trackData.presentationTimestamps = trackData.blocks.map((block, i) => ({
				timestamp: block.timestamp,
				blockIndex: i
			})).sort((a, b) => a.timestamp - b.timestamp);
			for (let i = 0; i < trackData.presentationTimestamps.length; i++) {
				const currentEntry = trackData.presentationTimestamps[i];
				const currentBlock = trackData.blocks[currentEntry.blockIndex];
				if (trackData.firstKeyFrameTimestamp === null && currentBlock.isKeyFrame) trackData.firstKeyFrameTimestamp = currentBlock.timestamp;
				if (i < trackData.presentationTimestamps.length - 1) currentBlock.duration = trackData.presentationTimestamps[i + 1].timestamp - currentBlock.timestamp;
				else if (currentBlock.duration === 0) {
					if (track.defaultDuration != null) {
						if (currentBlock.lacing === BlockLacing.None) currentBlock.duration = track.defaultDuration;
					}
				}
			}
			if (hasLacedBlocks) {
				this.expandLacedBlocks(trackData.blocks, track);
				trackData.presentationTimestamps = trackData.blocks.map((block, i) => ({
					timestamp: block.timestamp,
					blockIndex: i
				})).sort((a, b) => a.timestamp - b.timestamp);
			}
			const firstBlock = trackData.blocks[trackData.presentationTimestamps[0].blockIndex];
			const lastBlock = trackData.blocks[last(trackData.presentationTimestamps).blockIndex];
			trackData.startTimestamp = firstBlock.timestamp;
			trackData.endTimestamp = lastBlock.timestamp + lastBlock.duration;
			const insertionIndex = binarySearchLessOrEqual(track.clusterPositionCache, trackData.startTimestamp, (x) => x.startTimestamp);
			if (insertionIndex === -1 || track.clusterPositionCache[insertionIndex].elementStartPos !== elementStartPos) track.clusterPositionCache.splice(insertionIndex + 1, 0, {
				elementStartPos: cluster.elementStartPos,
				startTimestamp: trackData.startTimestamp
			});
		}
		segment.lastReadCluster = cluster;
		return cluster;
	}
	getTrackDataInCluster(cluster, trackNumber) {
		let trackData = cluster.trackData.get(trackNumber);
		if (!trackData) {
			const track = cluster.segment.tracks.find((x) => x.id === trackNumber);
			if (!track) return null;
			trackData = {
				track,
				startTimestamp: 0,
				endTimestamp: 0,
				firstKeyFrameTimestamp: null,
				blocks: [],
				presentationTimestamps: []
			};
			cluster.trackData.set(trackNumber, trackData);
		}
		return trackData;
	}
	expandLacedBlocks(blocks, track) {
		for (let blockIndex = 0; blockIndex < blocks.length; blockIndex++) {
			const originalBlock = blocks[blockIndex];
			if (originalBlock.lacing === BlockLacing.None) continue;
			if (!originalBlock.decoded) {
				originalBlock.data = this.decodeBlockData(track, originalBlock.data);
				originalBlock.decoded = true;
			}
			const slice = FileSlice.tempFromBytes(originalBlock.data);
			const frameSizes = [];
			const frameCount = readU8(slice) + 1;
			switch (originalBlock.lacing) {
				case BlockLacing.Xiph:
					{
						let totalUsedSize = 0;
						for (let i = 0; i < frameCount - 1; i++) {
							let frameSize = 0;
							while (slice.bufferPos < slice.length) {
								const value = readU8(slice);
								frameSize += value;
								if (value < 255) {
									frameSizes.push(frameSize);
									totalUsedSize += frameSize;
									break;
								}
							}
						}
						frameSizes.push(slice.length - (slice.bufferPos + totalUsedSize));
					}
					break;
				case BlockLacing.FixedSize:
					{
						const totalDataSize = slice.length - 1;
						const frameSize = Math.floor(totalDataSize / frameCount);
						for (let i = 0; i < frameCount; i++) frameSizes.push(frameSize);
					}
					break;
				case BlockLacing.Ebml:
					{
						const firstResult = readVarInt(slice);
						assert(firstResult !== null);
						let currentSize = firstResult;
						frameSizes.push(currentSize);
						let totalUsedSize = currentSize;
						for (let i = 1; i < frameCount - 1; i++) {
							const startPos = slice.bufferPos;
							const diffResult = readVarInt(slice);
							assert(diffResult !== null);
							const diff = diffResult - ((1 << (slice.bufferPos - startPos) * 7 - 1) - 1);
							currentSize += diff;
							frameSizes.push(currentSize);
							totalUsedSize += currentSize;
						}
						frameSizes.push(slice.length - (slice.bufferPos + totalUsedSize));
					}
					break;
				default: assert(false);
			}
			assert(frameSizes.length === frameCount);
			blocks.splice(blockIndex, 1);
			const blockDuration = originalBlock.duration || frameCount * (track.defaultDuration ?? 0);
			for (let i = 0; i < frameCount; i++) {
				const frameSize = frameSizes[i];
				const frameData = readBytes(slice, frameSize);
				const frameTimestamp = originalBlock.timestamp + blockDuration * i / frameCount;
				const frameDuration = blockDuration / frameCount;
				blocks.splice(blockIndex + i, 0, {
					timestamp: frameTimestamp,
					duration: frameDuration,
					isKeyFrame: originalBlock.isKeyFrame,
					data: frameData,
					lacing: BlockLacing.None,
					decoded: true,
					postProcessed: false,
					mainAdditional: originalBlock.mainAdditional
				});
			}
			blockIndex += frameCount;
			blockIndex--;
		}
	}
	async loadSegmentMetadata(segment) {
		for (const seekEntry of segment.seekEntries) {
			if (seekEntry.id === EBMLId.Tags && !segment.tagsSeen) {} else if (seekEntry.id === EBMLId.Attachments && !segment.attachmentsSeen) {} else continue;
			let slice = this.reader.requestSliceRange(segment.dataStartPos + seekEntry.segmentPosition, 2, 16);
			if (isThenable(slice)) slice = await slice;
			if (!slice) continue;
			const header = readElementHeader(slice);
			if (!header || header.id !== seekEntry.id) continue;
			const { size } = header;
			assertDefinedSize(size);
			assert(!this.currentSegment);
			this.currentSegment = segment;
			let dataSlice = this.reader.requestSlice(slice.filePos, size);
			if (isThenable(dataSlice)) dataSlice = await dataSlice;
			if (dataSlice) this.readContiguousElements(dataSlice);
			this.currentSegment = null;
			if (seekEntry.id === EBMLId.Tags) segment.tagsSeen = true;
			else if (seekEntry.id === EBMLId.Attachments) segment.attachmentsSeen = true;
		}
	}
	readContiguousElements(slice, stopIds) {
		while (slice.remainingLength >= 2) {
			const startPos = slice.filePos;
			if (!this.traverseElement(slice, stopIds)) return startPos;
		}
		return slice.filePos;
	}
	traverseElement(slice, stopIds) {
		const header = readElementHeader(slice);
		if (!header) return false;
		if (stopIds && stopIds.includes(header.id)) return false;
		const { id, size } = header;
		const dataStartPos = slice.filePos;
		assertDefinedSize(size);
		switch (id) {
			case EBMLId.DocType:
				this.isWebM = readAsciiString(slice, size) === "webm";
				break;
			case EBMLId.Seek:
				{
					if (!this.currentSegment) break;
					const seekEntry = {
						id: -1,
						segmentPosition: -1
					};
					this.currentSegment.seekEntries.push(seekEntry);
					this.readContiguousElements(slice.slice(dataStartPos, size));
					if (seekEntry.id === -1 || seekEntry.segmentPosition === -1) this.currentSegment.seekEntries.pop();
				}
				break;
			case EBMLId.SeekID:
				{
					const lastSeekEntry = this.currentSegment?.seekEntries[this.currentSegment.seekEntries.length - 1];
					if (!lastSeekEntry) break;
					lastSeekEntry.id = readUnsignedInt(slice, size);
				}
				break;
			case EBMLId.SeekPosition:
				{
					const lastSeekEntry = this.currentSegment?.seekEntries[this.currentSegment.seekEntries.length - 1];
					if (!lastSeekEntry) break;
					lastSeekEntry.segmentPosition = readUnsignedInt(slice, size);
				}
				break;
			case EBMLId.TimestampScale:
				if (!this.currentSegment) break;
				this.currentSegment.timestampScale = readUnsignedInt(slice, size);
				this.currentSegment.timestampFactor = 1e9 / this.currentSegment.timestampScale;
				break;
			case EBMLId.Duration:
				if (!this.currentSegment) break;
				this.currentSegment.duration = readFloat(slice, size);
				break;
			case EBMLId.TrackEntry:
				if (!this.currentSegment) break;
				this.currentTrack = {
					id: -1,
					segment: this.currentSegment,
					demuxer: this,
					clusterPositionCache: [],
					cuePoints: [],
					disposition: {
						...DEFAULT_TRACK_DISPOSITION,
						primary: false
					},
					trackBacking: null,
					codecId: null,
					codecPrivate: null,
					defaultDuration: null,
					defaultDurationNs: null,
					name: null,
					languageCode: "eng",
					hasLanguageBcp47: false,
					decodingInstructions: [],
					info: null
				};
				this.readContiguousElements(slice.slice(dataStartPos, size));
				if (!this.currentTrack) break;
				if (this.currentTrack.decodingInstructions.some((instruction) => {
					return instruction.data?.type !== "decompress" || instruction.scope !== ContentEncodingScope.Block || instruction.data.algorithm !== ContentCompAlgo.HeaderStripping;
				})) {
					Logging._warn(`Track #${this.currentTrack.id} has an unsupported content encoding; dropping.`);
					this.currentTrack = null;
				}
				if (this.currentTrack && this.currentTrack.id !== -1 && this.currentTrack.codecId && this.currentTrack.info) {
					const slashIndex = this.currentTrack.codecId.indexOf("/");
					const codecIdWithoutSuffix = slashIndex === -1 ? this.currentTrack.codecId : this.currentTrack.codecId.slice(0, slashIndex);
					if (this.currentTrack.info.type === "video" && this.currentTrack.info.width !== -1 && this.currentTrack.info.height !== -1) {
						this.currentTrack.info.squarePixelWidth = this.currentTrack.info.width;
						this.currentTrack.info.squarePixelHeight = this.currentTrack.info.height;
						if (this.currentTrack.info.displayWidth !== null && this.currentTrack.info.displayHeight !== null) {
							const num = this.currentTrack.info.displayWidth * this.currentTrack.info.height;
							const den = this.currentTrack.info.displayHeight * this.currentTrack.info.width;
							if (num > 0 && den > 0) {
								if (num > den) this.currentTrack.info.squarePixelWidth = Math.round(this.currentTrack.info.width * num / den);
								else this.currentTrack.info.squarePixelHeight = Math.round(this.currentTrack.info.height * den / num);
							}
						}
						if (this.currentTrack.codecId === CODEC_STRING_MAP.avc) {
							this.currentTrack.info.codec = "avc";
							this.currentTrack.info.codecDescription = this.currentTrack.codecPrivate;
						} else if (this.currentTrack.codecId === CODEC_STRING_MAP.hevc) {
							this.currentTrack.info.codec = "hevc";
							this.currentTrack.info.codecDescription = this.currentTrack.codecPrivate;
						} else if (codecIdWithoutSuffix === CODEC_STRING_MAP.vp8) this.currentTrack.info.codec = "vp8";
						else if (codecIdWithoutSuffix === CODEC_STRING_MAP.vp9) this.currentTrack.info.codec = "vp9";
						else if (codecIdWithoutSuffix === CODEC_STRING_MAP.av1) this.currentTrack.info.codec = "av1";
						else if (codecIdWithoutSuffix === CODEC_STRING_MAP.prores) {
							const format = this.currentTrack.codecPrivate ? textDecoder.decode(this.currentTrack.codecPrivate) : "";
							if (PRORES_FOURCCS.includes(format)) {
								this.currentTrack.info.codec = "prores";
								this.currentTrack.info.proresFormat = format;
							}
						}
						const videoTrack = this.currentTrack;
						this.currentTrack.trackBacking = new MatroskaVideoTrackBacking(videoTrack);
						this.currentSegment.tracks.push(this.currentTrack);
					} else if (this.currentTrack.info.type === "audio") {
						if (codecIdWithoutSuffix === CODEC_STRING_MAP.aac) {
							this.currentTrack.info.codec = "aac";
							this.currentTrack.info.aacCodecInfo = {
								isMpeg2: this.currentTrack.codecId.includes("MPEG2"),
								objectType: null
							};
							this.currentTrack.info.codecDescription = this.currentTrack.codecPrivate;
						} else if (this.currentTrack.codecId === CODEC_STRING_MAP.mp3) this.currentTrack.info.codec = "mp3";
						else if (codecIdWithoutSuffix === CODEC_STRING_MAP.opus) {
							this.currentTrack.info.codec = "opus";
							this.currentTrack.info.codecDescription = this.currentTrack.codecPrivate;
							this.currentTrack.info.sampleRate = OPUS_SAMPLE_RATE;
						} else if (codecIdWithoutSuffix === CODEC_STRING_MAP.vorbis) {
							this.currentTrack.info.codec = "vorbis";
							this.currentTrack.info.codecDescription = this.currentTrack.codecPrivate;
						} else if (codecIdWithoutSuffix === CODEC_STRING_MAP.flac) {
							this.currentTrack.info.codec = "flac";
							this.currentTrack.info.codecDescription = this.currentTrack.codecPrivate;
						} else if (codecIdWithoutSuffix === CODEC_STRING_MAP.ac3) {
							this.currentTrack.info.codec = "ac3";
							this.currentTrack.info.codecDescription = this.currentTrack.codecPrivate;
						} else if (codecIdWithoutSuffix === CODEC_STRING_MAP.eac3) {
							this.currentTrack.info.codec = "eac3";
							this.currentTrack.info.codecDescription = this.currentTrack.codecPrivate;
						} else if (codecIdWithoutSuffix === CODEC_STRING_MAP.dts) {
							this.currentTrack.info.codec = "dts";
							if (this.currentTrack.codecId === "A_DTS/EXPRESS") this.currentTrack.info.dtsFormat = "dtse";
							else if (this.currentTrack.codecId === "A_DTS/LOSSLESS") this.currentTrack.info.dtsFormat = "dtsl";
						} else if (this.currentTrack.codecId === "A_PCM/INT/LIT") {
							if (this.currentTrack.info.bitDepth === 8) this.currentTrack.info.codec = "pcm-u8";
							else if (this.currentTrack.info.bitDepth === 16) this.currentTrack.info.codec = "pcm-s16";
							else if (this.currentTrack.info.bitDepth === 24) this.currentTrack.info.codec = "pcm-s24";
							else if (this.currentTrack.info.bitDepth === 32) this.currentTrack.info.codec = "pcm-s32";
						} else if (this.currentTrack.codecId === "A_PCM/INT/BIG") {
							if (this.currentTrack.info.bitDepth === 8) this.currentTrack.info.codec = "pcm-u8";
							else if (this.currentTrack.info.bitDepth === 16) this.currentTrack.info.codec = "pcm-s16be";
							else if (this.currentTrack.info.bitDepth === 24) this.currentTrack.info.codec = "pcm-s24be";
							else if (this.currentTrack.info.bitDepth === 32) this.currentTrack.info.codec = "pcm-s32be";
						} else if (this.currentTrack.codecId === "A_PCM/FLOAT/IEEE") {
							if (this.currentTrack.info.bitDepth === 32) this.currentTrack.info.codec = "pcm-f32";
							else if (this.currentTrack.info.bitDepth === 64) this.currentTrack.info.codec = "pcm-f64";
						}
						const audioTrack = this.currentTrack;
						this.currentTrack.trackBacking = new MatroskaAudioTrackBacking(audioTrack);
						this.currentSegment.tracks.push(this.currentTrack);
					}
				}
				this.currentTrack = null;
				break;
			case EBMLId.TrackNumber:
				if (!this.currentTrack) break;
				this.currentTrack.id = readUnsignedInt(slice, size);
				break;
			case EBMLId.TrackType:
				{
					if (!this.currentTrack) break;
					const type = readUnsignedInt(slice, size);
					if (type === 1) this.currentTrack.info = {
						type: "video",
						width: -1,
						height: -1,
						displayWidth: null,
						displayHeight: null,
						displayUnit: null,
						squarePixelWidth: -1,
						squarePixelHeight: -1,
						horizontalScale: 1,
						verticalScale: 1,
						rotation: 0,
						codec: null,
						codecDescription: null,
						colorSpace: { ...EMPTY_COLOR_SPACE },
						alphaMode: false,
						proresFormat: null
					};
					else if (type === 2) this.currentTrack.info = {
						type: "audio",
						numberOfChannels: 1,
						sampleRate: 8e3,
						bitDepth: -1,
						codec: null,
						codecDescription: null,
						aacCodecInfo: null,
						dtsFormat: null
					};
				}
				break;
			case EBMLId.FlagEnabled:
				if (!this.currentTrack) break;
				if (!readUnsignedInt(slice, size)) this.currentTrack = null;
				break;
			case EBMLId.FlagDefault:
				if (!this.currentTrack) break;
				this.currentTrack.disposition.default = !!readUnsignedInt(slice, size);
				break;
			case EBMLId.FlagForced:
				if (!this.currentTrack) break;
				this.currentTrack.disposition.forced = !!readUnsignedInt(slice, size);
				break;
			case EBMLId.FlagOriginal:
				if (!this.currentTrack) break;
				this.currentTrack.disposition.original = !!readUnsignedInt(slice, size);
				break;
			case EBMLId.FlagHearingImpaired:
				if (!this.currentTrack) break;
				this.currentTrack.disposition.hearingImpaired = !!readUnsignedInt(slice, size);
				break;
			case EBMLId.FlagVisualImpaired:
				if (!this.currentTrack) break;
				this.currentTrack.disposition.visuallyImpaired = !!readUnsignedInt(slice, size);
				break;
			case EBMLId.FlagCommentary:
				if (!this.currentTrack) break;
				this.currentTrack.disposition.commentary = !!readUnsignedInt(slice, size);
				break;
			case EBMLId.CodecID:
				if (!this.currentTrack) break;
				this.currentTrack.codecId = readAsciiString(slice, size);
				break;
			case EBMLId.CodecPrivate:
				if (!this.currentTrack) break;
				this.currentTrack.codecPrivate = readBytes(slice, size);
				break;
			case EBMLId.DefaultDuration:
				if (!this.currentTrack) break;
				this.currentTrack.defaultDurationNs = readUnsignedInt(slice, size);
				break;
			case EBMLId.Name:
				if (!this.currentTrack) break;
				this.currentTrack.name = readUnicodeString(slice, size);
				break;
			case EBMLId.Language:
				if (!this.currentTrack) break;
				if (this.currentTrack.hasLanguageBcp47) break;
				this.currentTrack.languageCode = readAsciiString(slice, size);
				if (!isIso639Dash2LanguageCode(this.currentTrack.languageCode)) this.currentTrack.languageCode = "und";
				break;
			case EBMLId.LanguageBCP47:
				{
					if (!this.currentTrack) break;
					const languageSubtag = readAsciiString(slice, size).split("-")[0];
					if (languageSubtag) this.currentTrack.languageCode = languageSubtag;
					else this.currentTrack.languageCode = "und";
					this.currentTrack.hasLanguageBcp47 = true;
				}
				break;
			case EBMLId.Video:
				if (this.currentTrack?.info?.type !== "video") break;
				this.readContiguousElements(slice.slice(dataStartPos, size));
				break;
			case EBMLId.PixelWidth:
				if (this.currentTrack?.info?.type !== "video") break;
				this.currentTrack.info.width = readUnsignedInt(slice, size);
				break;
			case EBMLId.PixelHeight:
				if (this.currentTrack?.info?.type !== "video") break;
				this.currentTrack.info.height = readUnsignedInt(slice, size);
				break;
			case EBMLId.DisplayWidth:
				if (this.currentTrack?.info?.type !== "video") break;
				this.currentTrack.info.displayWidth = readUnsignedInt(slice, size);
				break;
			case EBMLId.DisplayHeight:
				if (this.currentTrack?.info?.type !== "video") break;
				this.currentTrack.info.displayHeight = readUnsignedInt(slice, size);
				break;
			case EBMLId.DisplayUnit:
				if (this.currentTrack?.info?.type !== "video") break;
				this.currentTrack.info.displayUnit = readUnsignedInt(slice, size);
				break;
			case EBMLId.AlphaMode:
				if (this.currentTrack?.info?.type !== "video") break;
				this.currentTrack.info.alphaMode = readUnsignedInt(slice, size) === 1;
				break;
			case EBMLId.Colour:
				if (this.currentTrack?.info?.type !== "video") break;
				this.readContiguousElements(slice.slice(dataStartPos, size));
				break;
			case EBMLId.MatrixCoefficients:
				{
					if (this.currentTrack?.info?.type !== "video") break;
					const matrixCoefficients = readUnsignedInt(slice, size);
					const mapped = MATRIX_COEFFICIENTS_MAP_INVERSE[matrixCoefficients];
					this.currentTrack.info.colorSpace.matrix = mapped;
				}
				break;
			case EBMLId.Range:
				{
					if (this.currentTrack?.info?.type !== "video") break;
					const range = readUnsignedInt(slice, size);
					this.currentTrack.info.colorSpace.fullRange = range === 1 || range === 2 ? range === 2 : void 0;
				}
				break;
			case EBMLId.TransferCharacteristics:
				{
					if (this.currentTrack?.info?.type !== "video") break;
					const transferCharacteristics = readUnsignedInt(slice, size);
					const mapped = TRANSFER_CHARACTERISTICS_MAP_INVERSE[transferCharacteristics];
					this.currentTrack.info.colorSpace.transfer = mapped;
				}
				break;
			case EBMLId.Primaries:
				{
					if (this.currentTrack?.info?.type !== "video") break;
					const primaries = readUnsignedInt(slice, size);
					const mapped = COLOR_PRIMARIES_MAP_INVERSE[primaries];
					this.currentTrack.info.colorSpace.primaries = mapped;
				}
				break;
			case EBMLId.Projection:
				if (this.currentTrack?.info?.type !== "video") break;
				this.readContiguousElements(slice.slice(dataStartPos, size));
				break;
			case EBMLId.ProjectionPoseYaw:
				{
					if (this.currentTrack?.info?.type !== "video") break;
					const yaw = readFloat(slice, size);
					try {
						const normalized = normalizeRotation(yaw);
						this.currentTrack.info.horizontalScale = Math.round(Math.cos(normalized * DEG_TO_RAD));
					} catch {}
				}
				break;
			case EBMLId.ProjectionPosePitch:
				{
					if (this.currentTrack?.info?.type !== "video") break;
					const pitch = readFloat(slice, size);
					try {
						const normalized = normalizeRotation(pitch);
						this.currentTrack.info.verticalScale = Math.round(Math.cos(normalized * DEG_TO_RAD));
					} catch {}
				}
				break;
			case EBMLId.ProjectionPoseRoll:
				{
					if (this.currentTrack?.info?.type !== "video") break;
					const flippedRotation = -readFloat(slice, size);
					try {
						this.currentTrack.info.rotation = normalizeRotation(flippedRotation);
					} catch {}
				}
				break;
			case EBMLId.Audio:
				if (this.currentTrack?.info?.type !== "audio") break;
				this.readContiguousElements(slice.slice(dataStartPos, size));
				break;
			case EBMLId.SamplingFrequency:
				if (this.currentTrack?.info?.type !== "audio") break;
				this.currentTrack.info.sampleRate = readFloat(slice, size);
				break;
			case EBMLId.Channels:
				if (this.currentTrack?.info?.type !== "audio") break;
				this.currentTrack.info.numberOfChannels = readUnsignedInt(slice, size);
				break;
			case EBMLId.BitDepth:
				if (this.currentTrack?.info?.type !== "audio") break;
				this.currentTrack.info.bitDepth = readUnsignedInt(slice, size);
				break;
			case EBMLId.CuePoint:
				if (!this.currentSegment) break;
				this.readContiguousElements(slice.slice(dataStartPos, size));
				this.currentCueTime = null;
				break;
			case EBMLId.CueTime:
				this.currentCueTime = readUnsignedInt(slice, size);
				break;
			case EBMLId.CueTrackPositions:
				{
					if (this.currentCueTime === null) break;
					assert(this.currentSegment);
					const cuePoint = {
						time: this.currentCueTime,
						trackId: -1,
						clusterPosition: -1
					};
					this.currentSegment.cuePoints.push(cuePoint);
					this.readContiguousElements(slice.slice(dataStartPos, size));
					if (cuePoint.trackId === -1 || cuePoint.clusterPosition === -1) this.currentSegment.cuePoints.pop();
				}
				break;
			case EBMLId.CueTrack:
				{
					const lastCuePoint = this.currentSegment?.cuePoints[this.currentSegment.cuePoints.length - 1];
					if (!lastCuePoint) break;
					lastCuePoint.trackId = readUnsignedInt(slice, size);
				}
				break;
			case EBMLId.CueClusterPosition:
				{
					const lastCuePoint = this.currentSegment?.cuePoints[this.currentSegment.cuePoints.length - 1];
					if (!lastCuePoint) break;
					assert(this.currentSegment);
					lastCuePoint.clusterPosition = this.currentSegment.dataStartPos + readUnsignedInt(slice, size);
				}
				break;
			case EBMLId.Timestamp:
				if (!this.currentCluster) break;
				this.currentCluster.timestamp = readUnsignedInt(slice, size);
				break;
			case EBMLId.SimpleBlock:
				{
					if (!this.currentCluster) break;
					const trackNumber = readVarInt(slice);
					if (trackNumber === null) break;
					const trackData = this.getTrackDataInCluster(this.currentCluster, trackNumber);
					if (!trackData) break;
					const relativeTimestamp = readI16Be(slice);
					const flags = readU8(slice);
					const lacing = flags >> 1 & 3;
					let isKeyFrame = !!(flags & 128);
					if (trackData.track.info?.type === "audio" && trackData.track.info.codec) isKeyFrame = true;
					const blockData = readBytes(slice, size - (slice.filePos - dataStartPos));
					const hasDecodingInstructions = trackData.track.decodingInstructions.length > 0;
					trackData.blocks.push({
						timestamp: relativeTimestamp,
						duration: 0,
						isKeyFrame,
						data: blockData,
						lacing,
						decoded: !hasDecodingInstructions,
						postProcessed: false,
						mainAdditional: null
					});
				}
				break;
			case EBMLId.BlockGroup:
				if (!this.currentCluster) break;
				this.readContiguousElements(slice.slice(dataStartPos, size));
				this.currentBlock = null;
				break;
			case EBMLId.Block:
				{
					if (!this.currentCluster) break;
					const trackNumber = readVarInt(slice);
					if (trackNumber === null) break;
					const trackData = this.getTrackDataInCluster(this.currentCluster, trackNumber);
					if (!trackData) break;
					const relativeTimestamp = readI16Be(slice);
					const lacing = readU8(slice) >> 1 & 3;
					const blockData = readBytes(slice, size - (slice.filePos - dataStartPos));
					const hasDecodingInstructions = trackData.track.decodingInstructions.length > 0;
					this.currentBlock = {
						timestamp: relativeTimestamp,
						duration: 0,
						isKeyFrame: true,
						data: blockData,
						lacing,
						decoded: !hasDecodingInstructions,
						postProcessed: false,
						mainAdditional: null
					};
					trackData.blocks.push(this.currentBlock);
				}
				break;
			case EBMLId.BlockAdditions:
				this.readContiguousElements(slice.slice(dataStartPos, size));
				break;
			case EBMLId.BlockMore:
				if (!this.currentBlock) break;
				this.currentBlockAdditional = {
					addId: 1,
					data: null
				};
				this.readContiguousElements(slice.slice(dataStartPos, size));
				if (this.currentBlockAdditional.data && this.currentBlockAdditional.addId === 1) this.currentBlock.mainAdditional = this.currentBlockAdditional.data;
				this.currentBlockAdditional = null;
				break;
			case EBMLId.BlockAdditional:
				if (!this.currentBlockAdditional) break;
				this.currentBlockAdditional.data = readBytes(slice, size);
				break;
			case EBMLId.BlockAddID:
				if (!this.currentBlockAdditional) break;
				this.currentBlockAdditional.addId = readUnsignedInt(slice, size);
				break;
			case EBMLId.BlockDuration:
				if (!this.currentBlock) break;
				this.currentBlock.duration = readUnsignedInt(slice, size);
				break;
			case EBMLId.ReferenceBlock:
				if (!this.currentBlock) break;
				this.currentBlock.isKeyFrame = false;
				break;
			case EBMLId.Tag:
				this.currentTagTargetIsMovie = true;
				this.readContiguousElements(slice.slice(dataStartPos, size));
				break;
			case EBMLId.Targets:
				this.readContiguousElements(slice.slice(dataStartPos, size));
				break;
			case EBMLId.TargetTypeValue:
				if (readUnsignedInt(slice, size) !== 50) this.currentTagTargetIsMovie = false;
				break;
			case EBMLId.TagTrackUID:
			case EBMLId.TagEditionUID:
			case EBMLId.TagChapterUID:
			case EBMLId.TagAttachmentUID:
				this.currentTagTargetIsMovie = false;
				break;
			case EBMLId.SimpleTag:
				if (!this.currentTagTargetIsMovie) break;
				this.currentSimpleTagName = null;
				this.readContiguousElements(slice.slice(dataStartPos, size));
				break;
			case EBMLId.TagName:
				this.currentSimpleTagName = readUnicodeString(slice, size);
				break;
			case EBMLId.TagString:
				{
					if (!this.currentSimpleTagName) break;
					const value = readUnicodeString(slice, size);
					this.processTagValue(this.currentSimpleTagName, value);
				}
				break;
			case EBMLId.TagBinary:
				{
					if (!this.currentSimpleTagName) break;
					const value = readBytes(slice, size);
					this.processTagValue(this.currentSimpleTagName, value);
				}
				break;
			case EBMLId.AttachedFile:
				{
					if (!this.currentSegment) break;
					this.currentAttachedFile = {
						fileUid: null,
						fileName: null,
						fileMediaType: null,
						fileData: null,
						fileDescription: null
					};
					this.readContiguousElements(slice.slice(dataStartPos, size));
					const tags = this.currentSegment.metadataTags;
					if (this.currentAttachedFile.fileUid && this.currentAttachedFile.fileData) {
						tags.raw ??= {};
						tags.raw[this.currentAttachedFile.fileUid.toString()] = new AttachedFile(this.currentAttachedFile.fileData, this.currentAttachedFile.fileMediaType ?? void 0, this.currentAttachedFile.fileName ?? void 0, this.currentAttachedFile.fileDescription ?? void 0);
					}
					if (this.currentAttachedFile.fileMediaType?.startsWith("image/") && this.currentAttachedFile.fileData) {
						const fileName = this.currentAttachedFile.fileName;
						let kind = "unknown";
						if (fileName) {
							const lowerName = fileName.toLowerCase();
							if (lowerName.startsWith("cover.")) kind = "coverFront";
							else if (lowerName.startsWith("back.")) kind = "coverBack";
						}
						tags.images ??= [];
						tags.images.push({
							data: this.currentAttachedFile.fileData,
							mimeType: this.currentAttachedFile.fileMediaType,
							kind,
							name: this.currentAttachedFile.fileName ?? void 0,
							description: this.currentAttachedFile.fileDescription ?? void 0
						});
					}
					this.currentAttachedFile = null;
				}
				break;
			case EBMLId.FileUID:
				if (!this.currentAttachedFile) break;
				this.currentAttachedFile.fileUid = readUnsignedBigInt(slice, size);
				break;
			case EBMLId.FileName:
				if (!this.currentAttachedFile) break;
				this.currentAttachedFile.fileName = readUnicodeString(slice, size);
				break;
			case EBMLId.FileMediaType:
				if (!this.currentAttachedFile) break;
				this.currentAttachedFile.fileMediaType = readAsciiString(slice, size);
				break;
			case EBMLId.FileData:
				if (!this.currentAttachedFile) break;
				this.currentAttachedFile.fileData = readBytes(slice, size);
				break;
			case EBMLId.FileDescription:
				if (!this.currentAttachedFile) break;
				this.currentAttachedFile.fileDescription = readUnicodeString(slice, size);
				break;
			case EBMLId.ContentEncodings:
				if (!this.currentTrack) break;
				this.readContiguousElements(slice.slice(dataStartPos, size));
				this.currentTrack.decodingInstructions.sort((a, b) => b.order - a.order);
				break;
			case EBMLId.ContentEncoding:
				this.currentDecodingInstruction = {
					order: 0,
					scope: ContentEncodingScope.Block,
					data: null
				};
				this.readContiguousElements(slice.slice(dataStartPos, size));
				if (this.currentDecodingInstruction.data) this.currentTrack.decodingInstructions.push(this.currentDecodingInstruction);
				this.currentDecodingInstruction = null;
				break;
			case EBMLId.ContentEncodingOrder:
				if (!this.currentDecodingInstruction) break;
				this.currentDecodingInstruction.order = readUnsignedInt(slice, size);
				break;
			case EBMLId.ContentEncodingScope:
				if (!this.currentDecodingInstruction) break;
				this.currentDecodingInstruction.scope = readUnsignedInt(slice, size);
				break;
			case EBMLId.ContentCompression:
				if (!this.currentDecodingInstruction) break;
				this.currentDecodingInstruction.data = {
					type: "decompress",
					algorithm: ContentCompAlgo.Zlib,
					settings: null
				};
				this.readContiguousElements(slice.slice(dataStartPos, size));
				break;
			case EBMLId.ContentCompAlgo:
				if (this.currentDecodingInstruction?.data?.type !== "decompress") break;
				this.currentDecodingInstruction.data.algorithm = readUnsignedInt(slice, size);
				break;
			case EBMLId.ContentCompSettings:
				if (this.currentDecodingInstruction?.data?.type !== "decompress") break;
				this.currentDecodingInstruction.data.settings = readBytes(slice, size);
				break;
			case EBMLId.ContentEncryption:
				if (!this.currentDecodingInstruction) break;
				this.currentDecodingInstruction.data = { type: "decrypt" };
		}
		slice.filePos = dataStartPos + size;
		return true;
	}
	decodeBlockData(track, rawData) {
		assert(track.decodingInstructions.length > 0);
		let currentData = rawData;
		for (const instruction of track.decodingInstructions) {
			assert(instruction.data);
			switch (instruction.data.type) {
				case "decompress": switch (instruction.data.algorithm) {
					case ContentCompAlgo.HeaderStripping: if (instruction.data.settings && instruction.data.settings.length > 0) {
						const prefix = instruction.data.settings;
						const newData = new Uint8Array(prefix.length + currentData.length);
						newData.set(prefix, 0);
						newData.set(currentData, prefix.length);
						currentData = newData;
					}
				}
			}
		}
		return currentData;
	}
	processTagValue(name, value) {
		if (!this.currentSegment?.metadataTags) return;
		const metadataTags = this.currentSegment.metadataTags;
		metadataTags.raw ??= {};
		metadataTags.raw[name] ??= value;
		if (typeof value === "string") switch (name.toLowerCase()) {
			case "title":
				metadataTags.title ??= value;
				break;
			case "description":
				metadataTags.description ??= value;
				break;
			case "artist":
				metadataTags.artist ??= value;
				break;
			case "album":
				metadataTags.album ??= value;
				break;
			case "album_artist":
				metadataTags.albumArtist ??= value;
				break;
			case "genre":
				metadataTags.genre ??= value;
				break;
			case "bpm":
				{
					const bpm = Number.parseInt(value, 10);
					if (Number.isInteger(bpm) && bpm > 0) metadataTags.beatsPerMinute ??= bpm;
				}
				break;
			case "comment":
				metadataTags.comment ??= value;
				break;
			case "lyrics":
				metadataTags.lyrics ??= value;
				break;
			case "date":
				{
					const date = new Date(value);
					if (!Number.isNaN(date.getTime())) metadataTags.date ??= date;
				}
				break;
			case "track_number":
			case "part_number":
				{
					const parts = value.split("/");
					const trackNum = Number.parseInt(parts[0], 10);
					const tracksTotal = parts[1] && Number.parseInt(parts[1], 10);
					if (Number.isInteger(trackNum) && trackNum > 0) metadataTags.trackNumber ??= trackNum;
					if (tracksTotal && Number.isInteger(tracksTotal) && tracksTotal > 0) metadataTags.tracksTotal ??= tracksTotal;
				}
				break;
			case "disc_number":
			case "disc": {
				const discParts = value.split("/");
				const discNum = Number.parseInt(discParts[0], 10);
				const discsTotal = discParts[1] && Number.parseInt(discParts[1], 10);
				if (Number.isInteger(discNum) && discNum > 0) metadataTags.discNumber ??= discNum;
				if (discsTotal && Number.isInteger(discsTotal) && discsTotal > 0) metadataTags.discsTotal ??= discsTotal;
			}
		}
	}
	getDurationFromMetadata(segment) {
		if (segment.duration <= 0) return null;
		return segment.duration / segment.timestampFactor;
	}
};
var MatroskaTrackBacking = class {
	constructor(internalTrack) {
		this.internalTrack = internalTrack;
		this.packetToClusterLocation = /* @__PURE__ */ new WeakMap();
	}
	getId() {
		return this.internalTrack.id;
	}
	getNumber() {
		const demuxer = this.internalTrack.demuxer;
		const trackType = this.internalTrack.trackBacking.getType();
		let number = 0;
		for (const segment of demuxer.segments) for (const track of segment.tracks) {
			if (track.trackBacking.getType() === trackType) number++;
			if (track === this.internalTrack) break;
		}
		return number;
	}
	getCodec() {
		throw new Error("Not implemented on base class.");
	}
	getInternalCodecId() {
		return this.internalTrack.codecId;
	}
	getName() {
		return this.internalTrack.name;
	}
	getLanguageCode() {
		return this.internalTrack.languageCode;
	}
	getTimeResolution() {
		return this.internalTrack.segment.timestampFactor;
	}
	isRelativeToUnixEpoch() {
		return false;
	}
	getUnixTimeForTimestamp() {
		return null;
	}
	getDisposition() {
		return this.internalTrack.disposition;
	}
	getPairingMask() {
		return 1n;
	}
	getBitrate() {
		return null;
	}
	getAverageBitrate() {
		return null;
	}
	async getDurationFromMetadata() {
		return this.internalTrack.demuxer.getDurationFromMetadata(this.internalTrack.segment);
	}
	async getLiveRefreshInterval() {
		return null;
	}
	async getFirstPacket(options) {
		return this.performClusterLookup(null, (cluster) => {
			if (cluster.trackData.get(this.internalTrack.id)) return {
				blockIndex: 0,
				correctBlockFound: true
			};
			return {
				blockIndex: -1,
				correctBlockFound: false
			};
		}, -Infinity, Infinity, options);
	}
	intoTimescale(timestamp) {
		return roundIfAlmostInteger(timestamp * this.internalTrack.segment.timestampFactor);
	}
	async getPacket(timestamp, options) {
		const timestampInTimescale = this.intoTimescale(timestamp);
		return this.performClusterLookup(null, (cluster) => {
			const trackData = cluster.trackData.get(this.internalTrack.id);
			if (!trackData) return {
				blockIndex: -1,
				correctBlockFound: false
			};
			const index = binarySearchLessOrEqual(trackData.presentationTimestamps, timestampInTimescale, (x) => x.timestamp);
			return {
				blockIndex: index !== -1 ? trackData.presentationTimestamps[index].blockIndex : -1,
				correctBlockFound: index !== -1 && timestampInTimescale < trackData.endTimestamp
			};
		}, timestampInTimescale, timestampInTimescale, options);
	}
	async getNextPacket(packet, options) {
		const locationInCluster = this.packetToClusterLocation.get(packet);
		if (locationInCluster === void 0) throw new Error("Packet was not created from this track.");
		return this.performClusterLookup(locationInCluster.cluster, (cluster) => {
			if (cluster === locationInCluster.cluster) {
				const trackData = cluster.trackData.get(this.internalTrack.id);
				if (locationInCluster.blockIndex + 1 < trackData.blocks.length) return {
					blockIndex: locationInCluster.blockIndex + 1,
					correctBlockFound: true
				};
			} else if (cluster.trackData.get(this.internalTrack.id)) return {
				blockIndex: 0,
				correctBlockFound: true
			};
			return {
				blockIndex: -1,
				correctBlockFound: false
			};
		}, -Infinity, Infinity, options);
	}
	async getKeyPacket(timestamp, options) {
		const timestampInTimescale = this.intoTimescale(timestamp);
		return this.performClusterLookup(null, (cluster) => {
			const trackData = cluster.trackData.get(this.internalTrack.id);
			if (!trackData) return {
				blockIndex: -1,
				correctBlockFound: false
			};
			const index = findLastIndex(trackData.presentationTimestamps, (x) => {
				return trackData.blocks[x.blockIndex].isKeyFrame && x.timestamp <= timestampInTimescale;
			});
			return {
				blockIndex: index !== -1 ? trackData.presentationTimestamps[index].blockIndex : -1,
				correctBlockFound: index !== -1 && timestampInTimescale < trackData.endTimestamp
			};
		}, timestampInTimescale, timestampInTimescale, options);
	}
	async getNextKeyPacket(packet, options) {
		const locationInCluster = this.packetToClusterLocation.get(packet);
		if (locationInCluster === void 0) throw new Error("Packet was not created from this track.");
		return this.performClusterLookup(locationInCluster.cluster, (cluster) => {
			if (cluster === locationInCluster.cluster) {
				const nextKeyFrameIndex = cluster.trackData.get(this.internalTrack.id).blocks.findIndex((x, i) => x.isKeyFrame && i > locationInCluster.blockIndex);
				if (nextKeyFrameIndex !== -1) return {
					blockIndex: nextKeyFrameIndex,
					correctBlockFound: true
				};
			} else {
				const trackData = cluster.trackData.get(this.internalTrack.id);
				if (trackData && trackData.firstKeyFrameTimestamp !== null) {
					const keyFrameIndex = trackData.blocks.findIndex((x) => x.isKeyFrame);
					assert(keyFrameIndex !== -1);
					return {
						blockIndex: keyFrameIndex,
						correctBlockFound: true
					};
				}
			}
			return {
				blockIndex: -1,
				correctBlockFound: false
			};
		}, -Infinity, Infinity, options);
	}
	async fetchPacketInCluster(cluster, blockIndex, options) {
		if (blockIndex === -1) return null;
		const block = cluster.trackData.get(this.internalTrack.id).blocks[blockIndex];
		assert(block);
		if (!block.decoded) {
			block.data = this.internalTrack.demuxer.decodeBlockData(this.internalTrack, block.data);
			block.decoded = true;
		}
		if (!block.postProcessed) {
			if (this.internalTrack.info?.codec === "prores") {
				if (!(block.data.length >= 8 && block.data[4] === 105 && block.data[5] === 99 && block.data[6] === 112 && block.data[7] === 102)) {
					const newData = new Uint8Array(block.data.length + 8);
					toDataView(newData).setUint32(0, newData.length, false);
					newData[4] = 105;
					newData[5] = 99;
					newData[6] = 112;
					newData[7] = 102;
					newData.set(block.data, 8);
					block.data = newData;
				}
			}
			block.postProcessed = true;
		}
		const data = options.metadataOnly ? PLACEHOLDER_DATA : block.data;
		const timestamp = block.timestamp / this.internalTrack.segment.timestampFactor;
		const duration = block.duration / this.internalTrack.segment.timestampFactor;
		const sideData = {};
		if (block.mainAdditional && this.internalTrack.info?.type === "video" && this.internalTrack.info.alphaMode) {
			sideData.alpha = options.metadataOnly ? PLACEHOLDER_DATA : block.mainAdditional;
			sideData.alphaByteLength = block.mainAdditional.byteLength;
		}
		const packet = new EncodedPacket(data, block.isKeyFrame ? "key" : "delta", timestamp, duration, cluster.dataStartPos + blockIndex, block.data.byteLength, sideData);
		this.packetToClusterLocation.set(packet, {
			cluster,
			blockIndex
		});
		return packet;
	}
	/** Looks for a packet in the clusters while trying to load as few clusters as possible to retrieve it. */
	async performClusterLookup(startCluster, getMatchInCluster, searchTimestamp, latestTimestamp, options) {
		const { demuxer, segment } = this.internalTrack;
		let currentCluster = null;
		let bestCluster = null;
		let bestBlockIndex = -1;
		if (startCluster) {
			const { blockIndex, correctBlockFound } = getMatchInCluster(startCluster);
			if (correctBlockFound) return this.fetchPacketInCluster(startCluster, blockIndex, options);
			if (blockIndex !== -1) {
				bestCluster = startCluster;
				bestBlockIndex = blockIndex;
			}
		}
		const cuePointIndex = binarySearchLessOrEqual(this.internalTrack.cuePoints, searchTimestamp, (x) => x.time);
		const cuePoint = cuePointIndex !== -1 ? this.internalTrack.cuePoints[cuePointIndex] : null;
		const positionCacheIndex = binarySearchLessOrEqual(this.internalTrack.clusterPositionCache, searchTimestamp, (x) => x.startTimestamp);
		const positionCacheEntry = positionCacheIndex !== -1 ? this.internalTrack.clusterPositionCache[positionCacheIndex] : null;
		const lookupEntryPosition = Math.max(cuePoint?.clusterPosition ?? 0, positionCacheEntry?.elementStartPos ?? 0) || null;
		let currentPos;
		if (!startCluster) currentPos = lookupEntryPosition ?? segment.clusterSeekStartPos;
		else if (lookupEntryPosition === null || startCluster.elementStartPos >= lookupEntryPosition) {
			currentPos = startCluster.elementEndPos;
			currentCluster = startCluster;
		} else currentPos = lookupEntryPosition;
		while (segment.elementEndPos === null || currentPos <= segment.elementEndPos - 2) {
			if (currentCluster) {
				const trackData = currentCluster.trackData.get(this.internalTrack.id);
				if (trackData && trackData.startTimestamp > latestTimestamp) break;
			}
			let slice = demuxer.reader.requestSliceRange(currentPos, 2, 16);
			if (isThenable(slice)) slice = await slice;
			if (!slice) break;
			const elementStartPos = currentPos;
			const elementHeader = readElementHeader(slice);
			if (!elementHeader || !LEVEL_1_EBML_IDS.includes(elementHeader.id) && elementHeader.id !== EBMLId.Void) {
				const nextPos = await resync(demuxer.reader, elementStartPos, LEVEL_1_EBML_IDS, Math.min(segment.elementEndPos ?? Infinity, elementStartPos + MAX_RESYNC_LENGTH));
				if (nextPos) {
					currentPos = nextPos;
					continue;
				} else break;
			}
			const id = elementHeader.id;
			let size = elementHeader.size;
			const dataStartPos = slice.filePos;
			if (id === EBMLId.Cluster) {
				currentCluster = await demuxer.readCluster(elementStartPos, segment);
				size = currentCluster.elementEndPos - dataStartPos;
				const { blockIndex, correctBlockFound } = getMatchInCluster(currentCluster);
				if (correctBlockFound) return this.fetchPacketInCluster(currentCluster, blockIndex, options);
				if (blockIndex !== -1) {
					bestCluster = currentCluster;
					bestBlockIndex = blockIndex;
				}
			}
			if (size === void 0) {
				assert(id !== EBMLId.Cluster);
				size = (await searchForNextElementId(demuxer.reader, dataStartPos, LEVEL_0_AND_1_EBML_IDS, segment.elementEndPos)).pos - dataStartPos;
			}
			const endPos = dataStartPos + size;
			if (segment.elementEndPos === null) {
				let slice = demuxer.reader.requestSliceRange(endPos, 2, 16);
				if (isThenable(slice)) slice = await slice;
				if (!slice) break;
				if (readElementId(slice) === EBMLId.Segment) {
					segment.elementEndPos = endPos;
					break;
				}
			}
			currentPos = endPos;
		}
		if (cuePoint && (!bestCluster || bestCluster.elementStartPos < cuePoint.clusterPosition)) {
			const previousCuePoint = this.internalTrack.cuePoints[cuePointIndex - 1];
			assert(!previousCuePoint || previousCuePoint.time < cuePoint.time);
			const newSearchTimestamp = previousCuePoint?.time ?? -Infinity;
			return this.performClusterLookup(null, getMatchInCluster, newSearchTimestamp, latestTimestamp, options);
		}
		if (bestCluster) return this.fetchPacketInCluster(bestCluster, bestBlockIndex, options);
		return null;
	}
};
var MatroskaVideoTrackBacking = class extends MatroskaTrackBacking {
	constructor(internalTrack) {
		super(internalTrack);
		this.decoderConfigPromise = null;
	}
	getType() {
		return "video";
	}
	getCodec() {
		return this.internalTrack.info.codec;
	}
	getCodedWidth() {
		return this.internalTrack.info.width;
	}
	getCodedHeight() {
		return this.internalTrack.info.height;
	}
	getSquarePixelWidth() {
		return this.internalTrack.info.squarePixelWidth;
	}
	getSquarePixelHeight() {
		return this.internalTrack.info.squarePixelHeight;
	}
	getTransformationMatrix() {
		const info = this.internalTrack.info;
		const linear = multiplyMatrices(scaleMatrix(info.horizontalScale, info.verticalScale), rotationMatrix(info.rotation));
		return centeredTransformationMatrix(linear, info.width, info.height);
	}
	async getColorSpace() {
		const decoderConfig = await this.getDecoderConfig();
		if (!decoderConfig) return this.internalTrack.info.colorSpace;
		return {
			primaries: decoderConfig.colorSpace?.primaries,
			transfer: decoderConfig.colorSpace?.transfer,
			matrix: decoderConfig.colorSpace?.matrix,
			fullRange: decoderConfig.colorSpace?.fullRange
		};
	}
	async canBeTransparent() {
		return this.internalTrack.info.alphaMode || this.internalTrack.info.codec === "prores" && (this.internalTrack.info.proresFormat === "ap4h" || this.internalTrack.info.proresFormat === "ap4x");
	}
	async getDecoderConfig() {
		if (!this.internalTrack.info.codec) return null;
		return this.decoderConfigPromise ??= (async () => {
			let firstPacket = null;
			if (this.internalTrack.info.codec === "vp9" || this.internalTrack.info.codec === "av1" || this.internalTrack.info.codec === "prores" || this.internalTrack.info.codec === "avc" && !this.internalTrack.info.codecDescription || this.internalTrack.info.codec === "hevc" && !this.internalTrack.info.codecDescription) firstPacket = await this.getFirstPacket({});
			const codecInfo = {
				width: this.internalTrack.info.width,
				height: this.internalTrack.info.height,
				codec: this.internalTrack.info.codec,
				codecDescription: this.internalTrack.info.codecDescription,
				colorSpace: this.internalTrack.info.colorSpace,
				avcType: 1,
				avcCodecInfo: this.internalTrack.info.codec === "avc" && firstPacket ? extractAvcDecoderConfigurationRecord(firstPacket.data) : null,
				hevcCodecInfo: this.internalTrack.info.codec === "hevc" && firstPacket ? extractHevcDecoderConfigurationRecord(firstPacket.data) : null,
				vp9CodecInfo: this.internalTrack.info.codec === "vp9" && firstPacket ? extractVp9CodecInfoFromPacket(firstPacket.data) : null,
				av1CodecInfo: this.internalTrack.info.codec === "av1" && firstPacket ? extractAv1CodecInfoFromPacket(firstPacket.data) : null,
				proresCodecInfo: this.internalTrack.info.codec === "prores" && firstPacket ? extractProresCodecInfoFromPacket(firstPacket.data) : null,
				proresFormat: this.internalTrack.info.proresFormat
			};
			if (!colorSpaceIsComplete(this.internalTrack.info.colorSpace)) {
				const colorSpace = extractColorSpace(codecInfo);
				this.internalTrack.info.colorSpace.primaries ??= colorSpace.primaries;
				this.internalTrack.info.colorSpace.transfer ??= colorSpace.transfer;
				this.internalTrack.info.colorSpace.matrix ??= colorSpace.matrix;
				this.internalTrack.info.colorSpace.fullRange ??= colorSpace.fullRange;
			}
			const config = {
				codec: extractVideoCodecString(codecInfo),
				codedWidth: this.internalTrack.info.width,
				codedHeight: this.internalTrack.info.height,
				description: this.internalTrack.info.codecDescription ?? void 0,
				colorSpace: this.internalTrack.info.colorSpace
			};
			if (this.internalTrack.info.width !== this.internalTrack.info.squarePixelWidth || this.internalTrack.info.height !== this.internalTrack.info.squarePixelHeight) {
				config.displayAspectWidth = this.internalTrack.info.squarePixelWidth;
				config.displayAspectHeight = this.internalTrack.info.squarePixelHeight;
			}
			return config;
		})();
	}
};
var MatroskaAudioTrackBacking = class extends MatroskaTrackBacking {
	constructor(internalTrack) {
		super(internalTrack);
		this.decoderConfigPromise = null;
	}
	getType() {
		return "audio";
	}
	getCodec() {
		return this.internalTrack.info.codec;
	}
	getNumberOfChannels() {
		return this.internalTrack.info.numberOfChannels;
	}
	getSampleRate() {
		return this.internalTrack.info.sampleRate;
	}
	async getDecoderConfig() {
		if (!this.internalTrack.info.codec) return null;
		return this.decoderConfigPromise ??= (async () => {
			if (this.internalTrack.info.codec === "dts" && !this.internalTrack.info.dtsFormat) {
				const firstPacket = await this.getFirstPacket({});
				this.internalTrack.info.dtsFormat = firstPacket && extractDtsFourCcFromPacket(firstPacket.data);
			}
			return {
				codec: extractAudioCodecString({
					codec: this.internalTrack.info.codec,
					codecDescription: this.internalTrack.info.codecDescription,
					aacCodecInfo: this.internalTrack.info.aacCodecInfo,
					dtsFormat: this.internalTrack.info.dtsFormat
				}),
				numberOfChannels: this.internalTrack.info.numberOfChannels,
				sampleRate: this.internalTrack.info.sampleRate,
				description: this.internalTrack.info.codecDescription ?? void 0
			};
		})();
	}
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/mp3/mp3-reader.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var readNextMp3FrameHeader = async (reader, startPos, until, ref = null) => {
	const CHUNK_SIZE = 2 ** 16;
	let currentPos = startPos;
	while (until === null || currentPos < until) {
		const maxLength = until !== null ? Math.min(CHUNK_SIZE, until - currentPos) : CHUNK_SIZE;
		let slice = reader.requestSliceRange(currentPos, 4, maxLength);
		if (isThenable(slice)) slice = await slice;
		if (!slice || slice.length < 4) break;
		while (slice.remainingLength >= 4) {
			const posBeforeRead = slice.filePos;
			const result = readMp3FrameHeader(readU32Be(slice), reader.fileSize !== null ? reader.fileSize - currentPos : null);
			if (result.header && (!ref || result.header.sampleRate === ref.sampleRate && result.header.mpegVersionId === ref.mpegVersionId && result.header.layer === ref.layer && getMp3ChannelCount(result.header.channel) === getMp3ChannelCount(ref.channel))) return {
				header: result.header,
				startPos: currentPos
			};
			slice.filePos = posBeforeRead + result.bytesAdvanced;
			currentPos = slice.filePos;
		}
	}
	return null;
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/mp3/mp3-demuxer.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var Mp3Demuxer = class extends Demuxer {
	constructor(input) {
		super(input);
		this.metadataPromise = null;
		this.firstFrameHeader = null;
		this.firstFrameHeaderPos = null;
		this.xingFrameHeader = null;
		this.xingFrameHeaderPos = null;
		this.loadedSamples = [];
		this.metadataTags = null;
		this.xingData = null;
		this.trackBackings = [];
		this.readingMutex = new AsyncMutex();
		this.lastSampleLoaded = false;
		this.lastLoadedPos = 0;
		this.nextTimestampInSamples = 0;
		this.reader = input._reader;
	}
	async readMetadata() {
		return this.metadataPromise ??= (async () => {
			while (!this.firstFrameHeader && !this.lastSampleLoaded) await this.advanceReader();
			if (!this.firstFrameHeader && this.xingFrameHeader) {
				this.firstFrameHeader = this.xingFrameHeader;
				this.firstFrameHeaderPos = this.xingFrameHeaderPos;
			}
			if (!this.firstFrameHeader) throw new Error("No valid MP3 frame found.");
			this.trackBackings = [new Mp3AudioTrackBacking(this)];
		})();
	}
	async advanceReader() {
		if (this.lastLoadedPos === 0) while (true) {
			let slice = this.reader.requestSlice(this.lastLoadedPos, 10);
			if (isThenable(slice)) slice = await slice;
			if (!slice) {
				this.lastSampleLoaded = true;
				return;
			}
			const id3V2Header = readId3V2Header(slice);
			if (!id3V2Header) break;
			this.lastLoadedPos = slice.filePos + id3V2Header.size;
		}
		const result = await readNextMp3FrameHeader(this.reader, this.lastLoadedPos, this.reader.fileSize, this.firstFrameHeader);
		if (!result) {
			this.lastSampleLoaded = true;
			return;
		}
		const header = result.header;
		this.lastLoadedPos = result.startPos + header.totalSize - 1;
		const xingOffset = getXingOffset(header.mpegVersionId, header.channel);
		let slice = this.reader.requestSlice(result.startPos + xingOffset, 4);
		if (isThenable(slice)) slice = await slice;
		if (slice) {
			const word = readU32Be(slice);
			if (word === 1483304551 || word === 1231971951) {
				if (!this.xingFrameHeader) {
					this.xingFrameHeader = header;
					this.xingFrameHeaderPos = result.startPos;
				}
				if (!this.xingData) {
					let xingDataSlice = this.reader.requestSlice(result.startPos + xingOffset + 4, 12);
					if (isThenable(xingDataSlice)) xingDataSlice = await xingDataSlice;
					if (xingDataSlice) {
						const xingData = readBytes(xingDataSlice, 12);
						const view = toDataView(xingData);
						const flags = view.getUint32(0, false);
						this.xingData = {
							frameCount: flags & XingFlags.FrameCount ? view.getUint32(4, false) : null,
							fileSize: flags & XingFlags.FileSize ? view.getUint32(8, false) : null
						};
					}
				}
				return;
			}
		}
		if (!this.firstFrameHeader) {
			this.firstFrameHeader = header;
			this.firstFrameHeaderPos = result.startPos;
		}
		const sampleDuration = header.audioSamplesInFrame / this.firstFrameHeader.sampleRate;
		const sample = {
			timestamp: this.nextTimestampInSamples / this.firstFrameHeader.sampleRate,
			duration: sampleDuration,
			dataStart: result.startPos,
			dataSize: header.totalSize
		};
		this.loadedSamples.push(sample);
		this.nextTimestampInSamples += header.audioSamplesInFrame;
	}
	async getMimeType() {
		return "audio/mpeg";
	}
	async getTrackBackings() {
		await this.readMetadata();
		return this.trackBackings;
	}
	async getMetadataTags() {
		const release = await this.readingMutex.acquire();
		try {
			await this.readMetadata();
			if (this.metadataTags) return this.metadataTags;
			this.metadataTags = {};
			let currentPos = 0;
			let id3V2HeaderFound = false;
			while (true) {
				let headerSlice = this.reader.requestSlice(currentPos, 10);
				if (isThenable(headerSlice)) headerSlice = await headerSlice;
				if (!headerSlice) break;
				const id3V2Header = readId3V2Header(headerSlice);
				if (!id3V2Header) break;
				id3V2HeaderFound = true;
				let contentSlice = this.reader.requestSlice(headerSlice.filePos, id3V2Header.size);
				if (isThenable(contentSlice)) contentSlice = await contentSlice;
				if (!contentSlice) break;
				parseId3V2Tag(contentSlice, id3V2Header, this.metadataTags);
				currentPos = headerSlice.filePos + id3V2Header.size;
			}
			if (!id3V2HeaderFound && this.reader.fileSize !== null && this.reader.fileSize >= 128) {
				let slice = this.reader.requestSlice(this.reader.fileSize - 128, 128);
				if (isThenable(slice)) slice = await slice;
				assert(slice);
				if (readAscii(slice, 3) === "TAG") parseId3V1Tag(slice, this.metadataTags);
			}
			return this.metadataTags;
		} finally {
			release();
		}
	}
};
var Mp3AudioTrackBacking = class {
	constructor(demuxer) {
		this.demuxer = demuxer;
	}
	getType() {
		return "audio";
	}
	getId() {
		return 1;
	}
	getNumber() {
		return 1;
	}
	getTimeResolution() {
		assert(this.demuxer.firstFrameHeader);
		return this.demuxer.firstFrameHeader.sampleRate / this.demuxer.firstFrameHeader.audioSamplesInFrame;
	}
	isRelativeToUnixEpoch() {
		return false;
	}
	getUnixTimeForTimestamp() {
		return null;
	}
	getPairingMask() {
		return 1n;
	}
	getBitrate() {
		return null;
	}
	getAverageBitrate() {
		return null;
	}
	async getDurationFromMetadata() {
		const demuxer = this.demuxer;
		assert(demuxer.firstFrameHeader !== null);
		assert(demuxer.firstFrameHeaderPos !== null);
		if (demuxer.xingData) {
			if (demuxer.xingData.frameCount !== null) return demuxer.xingData.frameCount * demuxer.firstFrameHeader.audioSamplesInFrame / demuxer.firstFrameHeader.sampleRate;
		} else if (demuxer.reader.fileSize !== null) {
			const averageFrameSize = computeAverageMp3FrameSize(demuxer.firstFrameHeader.lowSamplingFrequency, demuxer.firstFrameHeader.layer, demuxer.firstFrameHeader.bitrate, demuxer.firstFrameHeader.sampleRate);
			const frameCount = (demuxer.reader.fileSize - demuxer.firstFrameHeaderPos) / averageFrameSize;
			return Math.round(frameCount) * demuxer.firstFrameHeader.audioSamplesInFrame / demuxer.firstFrameHeader.sampleRate;
		}
		return null;
	}
	async getLiveRefreshInterval() {
		return null;
	}
	getName() {
		return null;
	}
	getLanguageCode() {
		return "und";
	}
	getCodec() {
		return "mp3";
	}
	getInternalCodecId() {
		return null;
	}
	getNumberOfChannels() {
		assert(this.demuxer.firstFrameHeader);
		return getMp3ChannelCount(this.demuxer.firstFrameHeader.channel);
	}
	getSampleRate() {
		assert(this.demuxer.firstFrameHeader);
		return this.demuxer.firstFrameHeader.sampleRate;
	}
	getDisposition() {
		return { ...DEFAULT_TRACK_DISPOSITION };
	}
	async getDecoderConfig() {
		assert(this.demuxer.firstFrameHeader);
		return {
			codec: "mp3",
			numberOfChannels: getMp3ChannelCount(this.demuxer.firstFrameHeader.channel),
			sampleRate: this.demuxer.firstFrameHeader.sampleRate
		};
	}
	async getPacketAtIndex(sampleIndex, options) {
		if (sampleIndex === -1) return null;
		const rawSample = this.demuxer.loadedSamples[sampleIndex];
		if (!rawSample) return null;
		let data;
		if (options.metadataOnly) data = PLACEHOLDER_DATA;
		else {
			let slice = this.demuxer.reader.requestSlice(rawSample.dataStart, rawSample.dataSize);
			if (isThenable(slice)) slice = await slice;
			if (!slice) return null;
			data = readBytes(slice, rawSample.dataSize);
		}
		return new EncodedPacket(data, "key", rawSample.timestamp, rawSample.duration, sampleIndex, rawSample.dataSize);
	}
	getFirstPacket(options) {
		return this.getPacketAtIndex(0, options);
	}
	async getNextPacket(packet, options) {
		const release = await this.demuxer.readingMutex.acquire();
		try {
			const sampleIndex = binarySearchExact(this.demuxer.loadedSamples, packet.timestamp, (x) => x.timestamp);
			if (sampleIndex === -1) throw new Error("Packet was not created from this track.");
			const nextIndex = sampleIndex + 1;
			while (nextIndex >= this.demuxer.loadedSamples.length && !this.demuxer.lastSampleLoaded) await this.demuxer.advanceReader();
			return this.getPacketAtIndex(nextIndex, options);
		} finally {
			release();
		}
	}
	async getPacket(timestamp, options) {
		const release = await this.demuxer.readingMutex.acquire();
		try {
			while (true) {
				const index = binarySearchLessOrEqual(this.demuxer.loadedSamples, timestamp, (x) => x.timestamp);
				if (index === -1 && this.demuxer.loadedSamples.length > 0) return null;
				if (this.demuxer.lastSampleLoaded) return this.getPacketAtIndex(index, options);
				if (index >= 0 && index + 1 < this.demuxer.loadedSamples.length) return this.getPacketAtIndex(index, options);
				await this.demuxer.advanceReader();
			}
		} finally {
			release();
		}
	}
	getKeyPacket(timestamp, options) {
		return this.getPacket(timestamp, options);
	}
	getNextKeyPacket(packet, options) {
		return this.getNextPacket(packet, options);
	}
};
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var OGG_CRC_POLYNOMIAL = 79764919;
var OGG_CRC_TABLE = /* @__PURE__ */ new Uint32Array(256);
for (let n = 0; n < 256; n++) {
	let crc = n << 24;
	for (let k = 0; k < 8; k++) crc = crc & 2147483648 ? crc << 1 ^ OGG_CRC_POLYNOMIAL : crc << 1;
	OGG_CRC_TABLE[n] = crc >>> 0 & 4294967295;
}
var computeOggPageCrc = (bytes) => {
	const view = toDataView(bytes);
	const originalChecksum = view.getUint32(22, true);
	view.setUint32(22, 0, true);
	let crc = 0;
	for (let i = 0; i < bytes.length; i++) {
		const byte = bytes[i];
		crc = (crc << 8 ^ OGG_CRC_TABLE[crc >>> 24 ^ byte]) >>> 0;
	}
	view.setUint32(22, originalChecksum, true);
	return crc;
};
var extractSampleMetadata = (data, codecInfo, vorbisLastBlocksize) => {
	let durationInSamples = 0;
	let currentBlocksize = null;
	if (data.length > 0) {
		if (codecInfo.codec === "vorbis") {
			assert(codecInfo.vorbisInfo);
			const vorbisModeCount = codecInfo.vorbisInfo.modeBlockflags.length;
			const modeMask = (1 << ilog(vorbisModeCount - 1)) - 1 << 1;
			const modeNumber = (data[0] & modeMask) >> 1;
			if (modeNumber >= codecInfo.vorbisInfo.modeBlockflags.length) throw new Error("Invalid mode number.");
			let prevBlocksize = vorbisLastBlocksize;
			const blockflag = codecInfo.vorbisInfo.modeBlockflags[modeNumber];
			currentBlocksize = codecInfo.vorbisInfo.blocksizes[blockflag];
			if (blockflag === 1) {
				const prevMask = (modeMask | 1) + 1;
				const flag = data[0] & prevMask ? 1 : 0;
				prevBlocksize = codecInfo.vorbisInfo.blocksizes[flag];
			}
			durationInSamples = prevBlocksize !== null ? prevBlocksize + currentBlocksize >> 2 : 0;
		} else if (codecInfo.codec === "opus") durationInSamples = parseOpusTocByte(data).durationInSamples;
	}
	return {
		durationInSamples,
		vorbisBlockSize: currentBlocksize
	};
};
var buildOggMimeType = (info) => {
	let string = "audio/ogg";
	if (info.codecStrings) {
		const uniqueCodecMimeTypes = [...new Set(info.codecStrings)];
		string += `; codecs="${uniqueCodecMimeTypes.join(", ")}"`;
	}
	return string;
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/ogg/ogg-reader.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var MAX_PAGE_SIZE = 65307;
var readPageHeader = (slice) => {
	const startPos = slice.filePos;
	if (readU32Le(slice) !== 1399285583) return null;
	slice.skip(1);
	const headerType = readU8(slice);
	const granulePosition = readI64Le(slice);
	const serialNumber = readU32Le(slice);
	const sequenceNumber = readU32Le(slice);
	const checksum = readU32Le(slice);
	const numberPageSegments = readU8(slice);
	const lacingValues = new Uint8Array(numberPageSegments);
	for (let i = 0; i < numberPageSegments; i++) lacingValues[i] = readU8(slice);
	const headerSize = 27 + numberPageSegments;
	const dataSize = lacingValues.reduce((a, b) => a + b, 0);
	return {
		headerStartPos: startPos,
		totalSize: headerSize + dataSize,
		dataStartPos: startPos + headerSize,
		dataSize,
		headerType,
		granulePosition,
		serialNumber,
		sequenceNumber,
		checksum,
		lacingValues
	};
};
var findNextPageHeader = (slice, until) => {
	while (slice.filePos < until - 3) {
		const word = readU32Le(slice);
		const firstByte = word & 255;
		const secondByte = word >>> 8 & 255;
		const thirdByte = word >>> 16 & 255;
		const fourthByte = word >>> 24 & 255;
		const O = 79;
		if (firstByte !== O && secondByte !== O && thirdByte !== O && fourthByte !== O) continue;
		slice.skip(-4);
		if (word === 1399285583) return true;
		slice.skip(1);
	}
	return false;
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/ogg/ogg-demuxer.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var OggDemuxer = class extends Demuxer {
	constructor(input) {
		super(input);
		this.metadataPromise = null;
		this.bitstreams = [];
		this.trackBackings = [];
		this.metadataTags = {};
		this.reader = input._reader;
	}
	async readMetadata() {
		return this.metadataPromise ??= (async () => {
			let currentPos = 0;
			while (true) {
				let slice = this.reader.requestSliceRange(currentPos, 27, 282);
				if (isThenable(slice)) slice = await slice;
				if (!slice) break;
				const page = readPageHeader(slice);
				if (!page) break;
				if (!!!(page.headerType & 2)) break;
				this.bitstreams.push({
					serialNumber: page.serialNumber,
					bosPage: page,
					description: null,
					numberOfChannels: -1,
					sampleRate: -1,
					codecInfo: {
						codec: null,
						vorbisInfo: null,
						opusInfo: null
					},
					lastMetadataPacket: null
				});
				currentPos = page.headerStartPos + page.totalSize;
			}
			for (const bitstream of this.bitstreams) {
				const firstPacket = await this.readPacket(bitstream.bosPage, 0);
				if (!firstPacket) continue;
				if (firstPacket.data.byteLength >= 7 && firstPacket.data[0] === 1 && firstPacket.data[1] === 118 && firstPacket.data[2] === 111 && firstPacket.data[3] === 114 && firstPacket.data[4] === 98 && firstPacket.data[5] === 105 && firstPacket.data[6] === 115) await this.readVorbisMetadata(firstPacket, bitstream);
				else if (firstPacket.data.byteLength >= 8 && firstPacket.data[0] === 79 && firstPacket.data[1] === 112 && firstPacket.data[2] === 117 && firstPacket.data[3] === 115 && firstPacket.data[4] === 72 && firstPacket.data[5] === 101 && firstPacket.data[6] === 97 && firstPacket.data[7] === 100) await this.readOpusMetadata(firstPacket, bitstream);
				if (bitstream.codecInfo.codec !== null) this.trackBackings.push(new OggAudioTrackBacking(bitstream, this));
			}
		})();
	}
	async readVorbisMetadata(firstPacket, bitstream) {
		let nextPacketPosition = await this.findNextPacketStart(firstPacket);
		if (!nextPacketPosition) return;
		const secondPacket = await this.readPacket(nextPacketPosition.startPage, nextPacketPosition.startSegmentIndex);
		if (!secondPacket) return;
		nextPacketPosition = await this.findNextPacketStart(secondPacket);
		if (!nextPacketPosition) return;
		const thirdPacket = await this.readPacket(nextPacketPosition.startPage, nextPacketPosition.startSegmentIndex);
		if (!thirdPacket) return;
		if (secondPacket.data[0] !== 3 || thirdPacket.data[0] !== 5) return;
		const lacingValues = [];
		const addBytesToSegmentTable = (bytes) => {
			while (true) {
				lacingValues.push(Math.min(255, bytes));
				if (bytes < 255) break;
				bytes -= 255;
			}
		};
		addBytesToSegmentTable(firstPacket.data.length);
		addBytesToSegmentTable(secondPacket.data.length);
		const description = new Uint8Array(1 + lacingValues.length + firstPacket.data.length + secondPacket.data.length + thirdPacket.data.length);
		description[0] = 2;
		description.set(lacingValues, 1);
		description.set(firstPacket.data, 1 + lacingValues.length);
		description.set(secondPacket.data, 1 + lacingValues.length + firstPacket.data.length);
		description.set(thirdPacket.data, 1 + lacingValues.length + firstPacket.data.length + secondPacket.data.length);
		bitstream.codecInfo.codec = "vorbis";
		bitstream.description = description;
		bitstream.lastMetadataPacket = thirdPacket;
		const view = toDataView(firstPacket.data);
		bitstream.numberOfChannels = view.getUint8(11);
		bitstream.sampleRate = view.getUint32(12, true);
		const blockSizeByte = view.getUint8(28);
		bitstream.codecInfo.vorbisInfo = {
			blocksizes: [1 << (blockSizeByte & 15), 1 << (blockSizeByte >> 4)],
			modeBlockflags: parseModesFromVorbisSetupPacket(thirdPacket.data).modeBlockflags
		};
		readVorbisComments(secondPacket.data.subarray(7), this.metadataTags);
	}
	async readOpusMetadata(firstPacket, bitstream) {
		const nextPacketPosition = await this.findNextPacketStart(firstPacket);
		if (!nextPacketPosition) return;
		const secondPacket = await this.readPacket(nextPacketPosition.startPage, nextPacketPosition.startSegmentIndex);
		if (!secondPacket) return;
		bitstream.codecInfo.codec = "opus";
		bitstream.description = firstPacket.data;
		bitstream.lastMetadataPacket = secondPacket;
		const header = parseOpusIdentificationHeader(firstPacket.data);
		bitstream.numberOfChannels = header.outputChannelCount;
		bitstream.sampleRate = OPUS_SAMPLE_RATE;
		bitstream.codecInfo.opusInfo = { preSkip: header.preSkip };
		readVorbisComments(secondPacket.data.subarray(8), this.metadataTags);
	}
	async readPacket(startPage, startSegmentIndex) {
		assert(startSegmentIndex < startPage.lacingValues.length);
		let startDataOffset = 0;
		for (let i = 0; i < startSegmentIndex; i++) startDataOffset += startPage.lacingValues[i];
		let currentPage = startPage;
		let currentDataOffset = startDataOffset;
		let currentSegmentIndex = startSegmentIndex;
		const chunks = [];
		outer: while (true) {
			let pageSlice = this.reader.requestSlice(currentPage.dataStartPos, currentPage.dataSize);
			if (isThenable(pageSlice)) pageSlice = await pageSlice;
			assert(pageSlice);
			const pageData = readBytes(pageSlice, currentPage.dataSize);
			while (true) {
				if (currentSegmentIndex === currentPage.lacingValues.length) {
					chunks.push(pageData.subarray(startDataOffset, currentDataOffset));
					break;
				}
				const lacingValue = currentPage.lacingValues[currentSegmentIndex];
				currentDataOffset += lacingValue;
				if (lacingValue < 255) {
					chunks.push(pageData.subarray(startDataOffset, currentDataOffset));
					break outer;
				}
				currentSegmentIndex++;
			}
			let currentPos = currentPage.headerStartPos + currentPage.totalSize;
			while (true) {
				let headerSlice = this.reader.requestSliceRange(currentPos, 27, 282);
				if (isThenable(headerSlice)) headerSlice = await headerSlice;
				if (!headerSlice) return null;
				const nextPage = readPageHeader(headerSlice);
				if (!nextPage) return null;
				currentPage = nextPage;
				if (currentPage.serialNumber === startPage.serialNumber) break;
				currentPos = currentPage.headerStartPos + currentPage.totalSize;
			}
			startDataOffset = 0;
			currentDataOffset = 0;
			currentSegmentIndex = 0;
		}
		const totalPacketSize = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
		if (totalPacketSize === 0) return null;
		const packetData = new Uint8Array(totalPacketSize);
		let offset = 0;
		for (let i = 0; i < chunks.length; i++) {
			const chunk = chunks[i];
			packetData.set(chunk, offset);
			offset += chunk.length;
		}
		return {
			data: packetData,
			endPage: currentPage,
			endSegmentIndex: currentSegmentIndex
		};
	}
	async findNextPacketStart(lastPacket) {
		if (lastPacket.endSegmentIndex < lastPacket.endPage.lacingValues.length - 1) return {
			startPage: lastPacket.endPage,
			startSegmentIndex: lastPacket.endSegmentIndex + 1
		};
		if (!!(lastPacket.endPage.headerType & 4)) return null;
		let currentPos = lastPacket.endPage.headerStartPos + lastPacket.endPage.totalSize;
		while (true) {
			let slice = this.reader.requestSliceRange(currentPos, 27, 282);
			if (isThenable(slice)) slice = await slice;
			if (!slice) return null;
			const nextPage = readPageHeader(slice);
			if (!nextPage) return null;
			if (nextPage.serialNumber === lastPacket.endPage.serialNumber) return {
				startPage: nextPage,
				startSegmentIndex: 0
			};
			currentPos = nextPage.headerStartPos + nextPage.totalSize;
		}
	}
	async getMimeType() {
		await this.readMetadata();
		return buildOggMimeType({ codecStrings: (await Promise.all(this.trackBackings.map((x) => x.getDecoderConfig().then((c) => c?.codec ?? null)))).filter(Boolean) });
	}
	async getTrackBackings() {
		await this.readMetadata();
		return this.trackBackings;
	}
	async getMetadataTags() {
		await this.readMetadata();
		return this.metadataTags;
	}
};
var OggAudioTrackBacking = class {
	constructor(bitstream, demuxer) {
		this.bitstream = bitstream;
		this.demuxer = demuxer;
		this.encodedPacketToMetadata = /* @__PURE__ */ new WeakMap();
		this.sequentialScanCache = [];
		this.sequentialScanMutex = new AsyncMutex();
		this.firstTimestampInSamplesPromise = null;
		this.internalSampleRate = bitstream.codecInfo.codec === "opus" ? OPUS_SAMPLE_RATE : bitstream.sampleRate;
	}
	getType() {
		return "audio";
	}
	getId() {
		return this.bitstream.serialNumber;
	}
	getNumber() {
		const index = this.demuxer.trackBackings.findIndex((x) => x.bitstream === this.bitstream);
		assert(index !== -1);
		return index + 1;
	}
	getNumberOfChannels() {
		return this.bitstream.numberOfChannels;
	}
	getSampleRate() {
		return this.bitstream.sampleRate;
	}
	getTimeResolution() {
		return this.bitstream.sampleRate;
	}
	isRelativeToUnixEpoch() {
		return false;
	}
	getUnixTimeForTimestamp() {
		return null;
	}
	getPairingMask() {
		return 1n;
	}
	getBitrate() {
		return null;
	}
	getAverageBitrate() {
		return null;
	}
	async getDurationFromMetadata() {
		return null;
	}
	async getLiveRefreshInterval() {
		return null;
	}
	getCodec() {
		return this.bitstream.codecInfo.codec;
	}
	getInternalCodecId() {
		return null;
	}
	async getDecoderConfig() {
		assert(this.bitstream.codecInfo.codec);
		return {
			codec: this.bitstream.codecInfo.codec,
			numberOfChannels: this.bitstream.numberOfChannels,
			sampleRate: this.bitstream.sampleRate,
			description: this.bitstream.description ?? void 0
		};
	}
	getName() {
		return null;
	}
	getLanguageCode() {
		return "und";
	}
	getDisposition() {
		return {
			...DEFAULT_TRACK_DISPOSITION,
			primary: false
		};
	}
	granulePositionToTimestampInSamples(granulePosition) {
		if (this.bitstream.codecInfo.codec === "opus") {
			assert(this.bitstream.codecInfo.opusInfo);
			return granulePosition - this.bitstream.codecInfo.opusInfo.preSkip;
		}
		return granulePosition;
	}
	createEncodedPacketFromOggPacket(packet, additional, options) {
		if (!packet) return null;
		const sampleMetadata = extractSampleMetadata(packet.data, this.bitstream.codecInfo, additional.vorbisLastBlocksize);
		const { vorbisBlockSize } = sampleMetadata;
		let { durationInSamples } = sampleMetadata;
		if (!!(packet.endPage.headerType & 4) && packet.endSegmentIndex === packet.endPage.lacingValues.length - 1) {
			const endTimestampInSamples = this.granulePositionToTimestampInSamples(packet.endPage.granulePosition);
			durationInSamples = clamp(endTimestampInSamples - additional.timestampInSamples, 0, durationInSamples);
		}
		const startTimestampInSamples = Math.max(additional.timestampInSamples, 0);
		const endTimestampInSamples = Math.max(additional.timestampInSamples + durationInSamples, 0);
		const encodedPacket = new EncodedPacket(options.metadataOnly ? PLACEHOLDER_DATA : packet.data, "key", startTimestampInSamples / this.internalSampleRate, (endTimestampInSamples - startTimestampInSamples) / this.internalSampleRate, packet.endPage.headerStartPos + packet.endSegmentIndex, packet.data.byteLength);
		this.encodedPacketToMetadata.set(encodedPacket, {
			packet,
			timestampInSamples: additional.timestampInSamples,
			durationInSamples,
			vorbisLastBlockSize: additional.vorbisLastBlocksize,
			vorbisBlockSize
		});
		return encodedPacket;
	}
	getFirstTimestampInSamples() {
		return this.firstTimestampInSamplesPromise ??= (async () => {
			const defaultTimestampInSamples = this.granulePositionToTimestampInSamples(0);
			assert(this.bitstream.lastMetadataPacket);
			let position = await this.demuxer.findNextPacketStart(this.bitstream.lastMetadataPacket);
			if (!position) return defaultTimestampInSamples;
			let firstEndPage = null;
			let totalDurationInSamples = 0;
			let vorbisLastBlocksize = null;
			while (position) {
				const packet = await this.demuxer.readPacket(position.startPage, position.startSegmentIndex);
				if (!packet) break;
				firstEndPage ??= packet.endPage;
				if (packet.endPage.headerStartPos !== firstEndPage.headerStartPos) break;
				const { durationInSamples, vorbisBlockSize } = extractSampleMetadata(packet.data, this.bitstream.codecInfo, vorbisLastBlocksize);
				totalDurationInSamples += durationInSamples;
				vorbisLastBlocksize = vorbisBlockSize;
				position = await this.demuxer.findNextPacketStart(packet);
			}
			if (!firstEndPage) return defaultTimestampInSamples;
			return defaultTimestampInSamples + Math.max(firstEndPage.granulePosition - totalDurationInSamples, 0);
		})();
	}
	async getFirstPacket(options) {
		assert(this.bitstream.lastMetadataPacket);
		const packetPosition = await this.demuxer.findNextPacketStart(this.bitstream.lastMetadataPacket);
		if (!packetPosition) return null;
		const timestampInSamples = await this.getFirstTimestampInSamples();
		const packet = await this.demuxer.readPacket(packetPosition.startPage, packetPosition.startSegmentIndex);
		return this.createEncodedPacketFromOggPacket(packet, {
			timestampInSamples,
			vorbisLastBlocksize: null
		}, options);
	}
	async getNextPacket(prevPacket, options) {
		const prevMetadata = this.encodedPacketToMetadata.get(prevPacket);
		if (!prevMetadata) throw new Error("Packet was not created from this track.");
		const packetPosition = await this.demuxer.findNextPacketStart(prevMetadata.packet);
		if (!packetPosition) return null;
		const timestampInSamples = prevMetadata.timestampInSamples + prevMetadata.durationInSamples;
		const packet = await this.demuxer.readPacket(packetPosition.startPage, packetPosition.startSegmentIndex);
		return this.createEncodedPacketFromOggPacket(packet, {
			timestampInSamples,
			vorbisLastBlocksize: prevMetadata.vorbisBlockSize
		}, options);
	}
	async getPacket(timestamp, options) {
		if (this.demuxer.reader.fileSize === null) return this.getPacketSequential(timestamp, options);
		const timestampInSamples = roundIfAlmostInteger(timestamp * this.internalSampleRate);
		const firstTimestampInSamples = await this.getFirstTimestampInSamples();
		if (timestampInSamples === Math.max(firstTimestampInSamples, 0)) return this.getFirstPacket(options);
		if (timestampInSamples < Math.max(firstTimestampInSamples, 0)) return null;
		assert(this.bitstream.lastMetadataPacket);
		const startPosition = await this.demuxer.findNextPacketStart(this.bitstream.lastMetadataPacket);
		if (!startPosition) return null;
		let lowPage = startPosition.startPage;
		let high = this.demuxer.reader.fileSize;
		const lowPages = [lowPage];
		outer: while (lowPage.headerStartPos + lowPage.totalSize < high) {
			const low = lowPage.headerStartPos;
			const mid = Math.floor((low + high) / 2);
			let searchStartPos = mid;
			while (true) {
				const until = Math.min(searchStartPos + MAX_PAGE_SIZE, high - 27);
				let searchSlice = this.demuxer.reader.requestSlice(searchStartPos, until - searchStartPos);
				if (isThenable(searchSlice)) searchSlice = await searchSlice;
				assert(searchSlice);
				if (!findNextPageHeader(searchSlice, until)) {
					if (high <= mid + 27) break outer;
					high = mid + 27;
					continue outer;
				}
				let headerSlice = this.demuxer.reader.requestSliceRange(searchSlice.filePos, 27, 282);
				if (isThenable(headerSlice)) headerSlice = await headerSlice;
				assert(headerSlice);
				const page = readPageHeader(headerSlice);
				assert(page);
				let pageValid = false;
				if (page.serialNumber === this.bitstream.serialNumber) pageValid = true;
				else {
					let pageSlice = this.demuxer.reader.requestSlice(page.headerStartPos, page.totalSize);
					if (isThenable(pageSlice)) pageSlice = await pageSlice;
					assert(pageSlice);
					pageValid = computeOggPageCrc(readBytes(pageSlice, page.totalSize)) === page.checksum;
				}
				if (!pageValid) {
					searchStartPos = page.headerStartPos + 4;
					continue;
				}
				if (pageValid && page.serialNumber !== this.bitstream.serialNumber) {
					searchStartPos = page.headerStartPos + page.totalSize;
					continue;
				}
				if (page.granulePosition === -1) {
					searchStartPos = page.headerStartPos + page.totalSize;
					continue;
				}
				if (this.granulePositionToTimestampInSamples(page.granulePosition) > timestampInSamples) high = page.headerStartPos;
				else {
					lowPage = page;
					lowPages.push(page);
				}
				continue outer;
			}
		}
		let lowerPage = startPosition.startPage;
		for (const otherLowPage of lowPages) {
			if (otherLowPage.granulePosition === lowPage.granulePosition) break;
			if (!lowerPage || otherLowPage.headerStartPos > lowerPage.headerStartPos) lowerPage = otherLowPage;
		}
		let currentPage = lowerPage;
		const previousPages = [currentPage];
		while (true) {
			if (currentPage.serialNumber === this.bitstream.serialNumber && currentPage.granulePosition === lowPage.granulePosition) break;
			const nextPos = currentPage.headerStartPos + currentPage.totalSize;
			let slice = this.demuxer.reader.requestSliceRange(nextPos, 27, 282);
			if (isThenable(slice)) slice = await slice;
			assert(slice);
			const nextPage = readPageHeader(slice);
			assert(nextPage);
			currentPage = nextPage;
			if (currentPage.serialNumber === this.bitstream.serialNumber) previousPages.push(currentPage);
		}
		assert(currentPage.granulePosition !== -1);
		let currentSegmentIndex = null;
		let currentTimestampInSamples;
		let currentTimestampIsCorrect;
		let endPage = currentPage;
		let endSegmentIndex = 0;
		if (currentPage.headerStartPos === startPosition.startPage.headerStartPos) {
			currentTimestampInSamples = firstTimestampInSamples;
			currentTimestampIsCorrect = true;
			currentSegmentIndex = 0;
		} else {
			currentTimestampInSamples = 0;
			currentTimestampIsCorrect = false;
			for (let i = currentPage.lacingValues.length - 1; i >= 0; i--) if (currentPage.lacingValues[i] < 255) {
				currentSegmentIndex = i + 1;
				break;
			}
			if (currentSegmentIndex === null) throw new Error("Invalid page with granule position: no packets end on this page.");
			endSegmentIndex = currentSegmentIndex - 1;
			const pseudopacket = {
				data: PLACEHOLDER_DATA,
				endPage,
				endSegmentIndex
			};
			if (await this.demuxer.findNextPacketStart(pseudopacket)) {
				const endPosition = findPreviousPacketEndPosition(previousPages, currentPage, currentSegmentIndex);
				assert(endPosition);
				const startPosition = findPacketStartPosition(previousPages, endPosition.page, endPosition.segmentIndex);
				if (startPosition) {
					currentPage = startPosition.page;
					currentSegmentIndex = startPosition.segmentIndex;
				}
			} else while (true) {
				const endPosition = findPreviousPacketEndPosition(previousPages, currentPage, currentSegmentIndex);
				if (!endPosition) break;
				const startPosition = findPacketStartPosition(previousPages, endPosition.page, endPosition.segmentIndex);
				if (!startPosition) break;
				currentPage = startPosition.page;
				currentSegmentIndex = startPosition.segmentIndex;
				if (endPosition.page.headerStartPos !== endPage.headerStartPos) {
					endPage = endPosition.page;
					endSegmentIndex = endPosition.segmentIndex;
					break;
				}
			}
		}
		let lastEncodedPacket = null;
		let lastEncodedPacketMetadata = null;
		while (currentPage !== null) {
			assert(currentSegmentIndex !== null);
			const packet = await this.demuxer.readPacket(currentPage, currentSegmentIndex);
			if (!packet) break;
			if (!(currentPage.headerStartPos === startPosition.startPage.headerStartPos && currentSegmentIndex < startPosition.startSegmentIndex)) {
				let encodedPacket = this.createEncodedPacketFromOggPacket(packet, {
					timestampInSamples: currentTimestampInSamples,
					vorbisLastBlocksize: lastEncodedPacketMetadata?.vorbisBlockSize ?? null
				}, options);
				assert(encodedPacket);
				let encodedPacketMetadata = this.encodedPacketToMetadata.get(encodedPacket);
				assert(encodedPacketMetadata);
				if (!currentTimestampIsCorrect && packet.endPage.headerStartPos === endPage.headerStartPos && packet.endSegmentIndex === endSegmentIndex) {
					currentTimestampInSamples = this.granulePositionToTimestampInSamples(currentPage.granulePosition);
					currentTimestampIsCorrect = true;
					encodedPacket = this.createEncodedPacketFromOggPacket(packet, {
						timestampInSamples: currentTimestampInSamples - encodedPacketMetadata.durationInSamples,
						vorbisLastBlocksize: lastEncodedPacketMetadata?.vorbisBlockSize ?? null
					}, options);
					assert(encodedPacket);
					encodedPacketMetadata = this.encodedPacketToMetadata.get(encodedPacket);
					assert(encodedPacketMetadata);
				} else currentTimestampInSamples += encodedPacketMetadata.durationInSamples;
				lastEncodedPacket = encodedPacket;
				lastEncodedPacketMetadata = encodedPacketMetadata;
				if (currentTimestampIsCorrect && (Math.max(currentTimestampInSamples, 0) > timestampInSamples || Math.max(encodedPacketMetadata.timestampInSamples, 0) === timestampInSamples)) break;
			}
			const nextPosition = await this.demuxer.findNextPacketStart(packet);
			if (!nextPosition) break;
			currentPage = nextPosition.startPage;
			currentSegmentIndex = nextPosition.startSegmentIndex;
		}
		return lastEncodedPacket;
	}
	async getPacketSequential(timestamp, options) {
		const release = await this.sequentialScanMutex.acquire();
		try {
			const timestampInSamples = roundIfAlmostInteger(timestamp * this.internalSampleRate);
			timestamp = timestampInSamples / this.internalSampleRate;
			const index = binarySearchLessOrEqual(this.sequentialScanCache, timestampInSamples, (x) => x.timestampInSamples);
			let currentPacket;
			if (index !== -1) {
				const cacheEntry = this.sequentialScanCache[index];
				currentPacket = this.createEncodedPacketFromOggPacket(cacheEntry.packet, {
					timestampInSamples: cacheEntry.timestampInSamples,
					vorbisLastBlocksize: cacheEntry.vorbisLastBlockSize
				}, options);
			} else {
				currentPacket = await this.getFirstPacket(options);
				if (currentPacket && currentPacket.timestamp > timestamp) return null;
			}
			let i = 0;
			while (currentPacket && currentPacket.timestamp < timestamp) {
				const nextPacket = await this.getNextPacket(currentPacket, options);
				if (!nextPacket || nextPacket.timestamp > timestamp) break;
				currentPacket = nextPacket;
				i++;
				if (i === 100) {
					i = 0;
					const metadata = this.encodedPacketToMetadata.get(currentPacket);
					assert(metadata);
					if (this.sequentialScanCache.length > 0) assert(last(this.sequentialScanCache).timestampInSamples <= metadata.timestampInSamples);
					this.sequentialScanCache.push(metadata);
				}
			}
			return currentPacket;
		} finally {
			release();
		}
	}
	getKeyPacket(timestamp, options) {
		return this.getPacket(timestamp, options);
	}
	getNextKeyPacket(packet, options) {
		return this.getNextPacket(packet, options);
	}
};
/** Finds the start position of a packet given its end position. */
var findPacketStartPosition = (pageList, endPage, endSegmentIndex) => {
	let page = endPage;
	let segmentIndex = endSegmentIndex;
	outer: while (true) {
		segmentIndex--;
		for (; segmentIndex >= 0; segmentIndex--) if (page.lacingValues[segmentIndex] < 255) {
			segmentIndex++;
			break outer;
		}
		assert(segmentIndex === -1);
		if (!(page.headerType & 1)) {
			segmentIndex = 0;
			break;
		}
		const previousPage = findLast(pageList, (x) => x.headerStartPos < page.headerStartPos);
		if (!previousPage) return null;
		page = previousPage;
		segmentIndex = page.lacingValues.length;
	}
	assert(segmentIndex !== -1);
	if (segmentIndex === page.lacingValues.length) {
		const nextPage = pageList[pageList.indexOf(page) + 1];
		assert(nextPage);
		page = nextPage;
		segmentIndex = 0;
	}
	return {
		page,
		segmentIndex
	};
};
/** Finds the end position of a packet given the start position of the following packet. */
var findPreviousPacketEndPosition = (pageList, startPage, startSegmentIndex) => {
	if (startSegmentIndex > 0) return {
		page: startPage,
		segmentIndex: startSegmentIndex - 1
	};
	const previousPage = findLast(pageList, (x) => x.headerStartPos < startPage.headerStartPos);
	if (!previousPage) return null;
	return {
		page: previousPage,
		segmentIndex: previousPage.lacingValues.length - 1
	};
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/wave/wave-demuxer.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var WaveFormat;
(function(WaveFormat) {
	WaveFormat[WaveFormat["PCM"] = 1] = "PCM";
	WaveFormat[WaveFormat["IEEE_FLOAT"] = 3] = "IEEE_FLOAT";
	WaveFormat[WaveFormat["ALAW"] = 6] = "ALAW";
	WaveFormat[WaveFormat["MULAW"] = 7] = "MULAW";
	WaveFormat[WaveFormat["EXTENSIBLE"] = 65534] = "EXTENSIBLE";
})(WaveFormat || (WaveFormat = {}));
var WaveDemuxer = class extends Demuxer {
	constructor(input) {
		super(input);
		this.metadataPromise = null;
		this.dataStart = -1;
		this.dataSize = -1;
		this.audioInfo = null;
		this.trackBackings = [];
		this.lastKnownPacketIndex = 0;
		this.metadataTags = {};
		this.reader = input._reader;
	}
	async readMetadata() {
		return this.metadataPromise ??= (async () => {
			let slice = this.reader.requestSlice(0, 12);
			if (isThenable(slice)) slice = await slice;
			assert(slice);
			const riffType = readAscii(slice, 4);
			const littleEndian = riffType !== "RIFX";
			const isRf64 = riffType === "RF64";
			const outerChunkSize = readU32(slice, littleEndian);
			let totalFileSize = isRf64 ? this.reader.fileSize : Math.min(outerChunkSize + 8, this.reader.fileSize ?? Infinity);
			if (readAscii(slice, 4) !== "WAVE") throw new Error("Invalid WAVE file - wrong format");
			let chunksRead = 0;
			let dataChunkSize = null;
			let currentPos = slice.filePos;
			while (totalFileSize === null || currentPos < totalFileSize) {
				let slice = this.reader.requestSlice(currentPos, 8);
				if (isThenable(slice)) slice = await slice;
				if (!slice) break;
				const chunkId = readAscii(slice, 4);
				const chunkSize = readU32(slice, littleEndian);
				const startPos = slice.filePos;
				if (isRf64 && chunksRead === 0 && chunkId !== "ds64") throw new Error("Invalid RF64 file: First chunk must be \"ds64\".");
				if (chunkId === "fmt ") await this.parseFmtChunk(startPos, chunkSize, littleEndian);
				else if (chunkId === "data") {
					dataChunkSize ??= chunkSize;
					this.dataStart = slice.filePos;
					this.dataSize = Math.min(dataChunkSize, (totalFileSize ?? Infinity) - this.dataStart);
					if (this.reader.fileSize === null) break;
				} else if (chunkId === "ds64") {
					let ds64Slice = this.reader.requestSlice(startPos, chunkSize);
					if (isThenable(ds64Slice)) ds64Slice = await ds64Slice;
					if (!ds64Slice) break;
					const riffChunkSize = readU64(ds64Slice, littleEndian);
					dataChunkSize = readU64(ds64Slice, littleEndian);
					totalFileSize = Math.min(riffChunkSize + 8, this.reader.fileSize ?? Infinity);
				} else if (chunkId === "LIST") await this.parseListChunk(startPos, chunkSize, littleEndian);
				else if (chunkId === "ID3 " || chunkId === "id3 ") await this.parseId3Chunk(startPos, chunkSize);
				currentPos = startPos + chunkSize + (chunkSize & 1);
				chunksRead++;
			}
			if (!this.audioInfo) throw new Error("Invalid WAVE file - missing \"fmt \" chunk");
			if (this.dataStart === -1) throw new Error("Invalid WAVE file - missing \"data\" chunk");
			const blockSize = this.audioInfo.blockSizeInBytes;
			this.dataSize = Math.floor(this.dataSize / blockSize) * blockSize;
			this.trackBackings.push(new WaveAudioTrackBacking(this));
		})();
	}
	async parseFmtChunk(startPos, size, littleEndian) {
		let slice = this.reader.requestSlice(startPos, size);
		if (isThenable(slice)) slice = await slice;
		if (!slice) return;
		let formatTag = readU16(slice, littleEndian);
		const numChannels = readU16(slice, littleEndian);
		const sampleRate = readU32(slice, littleEndian);
		slice.skip(4);
		const blockAlign = readU16(slice, littleEndian);
		let bitsPerSample;
		if (size === 14) bitsPerSample = 8;
		else bitsPerSample = readU16(slice, littleEndian);
		if (size >= 18 && formatTag !== 357) {
			const cbSize = readU16(slice, littleEndian);
			const remainingSize = size - 18;
			if (Math.min(remainingSize, cbSize) >= 22 && formatTag === WaveFormat.EXTENSIBLE) {
				slice.skip(6);
				const subFormat = readBytes(slice, 16);
				formatTag = subFormat[0] | subFormat[1] << 8;
			}
		}
		if (formatTag === WaveFormat.MULAW || formatTag === WaveFormat.ALAW) bitsPerSample = 8;
		if (formatTag !== WaveFormat.PCM && formatTag !== WaveFormat.IEEE_FLOAT && formatTag !== WaveFormat.ALAW && formatTag !== WaveFormat.MULAW) throw new Error(`Unsupported WAVE codec (format tag ${formatTag}). Only integer/float PCM, A-law, and μ-law are supported.`);
		if (formatTag === WaveFormat.PCM && ![
			8,
			16,
			24,
			32
		].includes(bitsPerSample)) throw new Error(`Unsupported WAVE PCM bit depth (${bitsPerSample}). Only 8, 16, 24, and 32 bits are supported.`);
		if (formatTag === WaveFormat.IEEE_FLOAT && ![32, 64].includes(bitsPerSample)) throw new Error(`Unsupported WAVE float bit depth (${bitsPerSample}). Only 32 and 64 bits are supported.`);
		this.audioInfo = {
			format: formatTag,
			numberOfChannels: numChannels,
			sampleRate,
			sampleSizeInBytes: Math.ceil(bitsPerSample / 8),
			blockSizeInBytes: blockAlign
		};
	}
	async parseListChunk(startPos, size, littleEndian) {
		let slice = this.reader.requestSlice(startPos, size);
		if (isThenable(slice)) slice = await slice;
		if (!slice) return;
		const infoType = readAscii(slice, 4);
		if (infoType !== "INFO" && infoType !== "INF0") return;
		let currentPos = slice.filePos;
		while (currentPos <= startPos + size - 8) {
			slice.filePos = currentPos;
			const chunkName = readAscii(slice, 4);
			const chunkSize = readU32(slice, littleEndian);
			const bytes = readBytes(slice, chunkSize);
			let stringLength = 0;
			for (let i = 0; i < bytes.length; i++) {
				if (bytes[i] === 0) break;
				stringLength++;
			}
			const value = String.fromCharCode(...bytes.subarray(0, stringLength));
			this.metadataTags.raw ??= {};
			this.metadataTags.raw[chunkName] = value;
			switch (chunkName) {
				case "INAM":
				case "TITL":
					this.metadataTags.title ??= value;
					break;
				case "TIT3":
					this.metadataTags.description ??= value;
					break;
				case "IART":
					this.metadataTags.artist ??= value;
					break;
				case "IPRD":
					this.metadataTags.album ??= value;
					break;
				case "IPRT":
				case "ITRK":
				case "TRCK":
					{
						const parts = value.split("/");
						const trackNum = Number.parseInt(parts[0], 10);
						const tracksTotal = parts[1] && Number.parseInt(parts[1], 10);
						if (Number.isInteger(trackNum) && trackNum > 0) this.metadataTags.trackNumber ??= trackNum;
						if (tracksTotal && Number.isInteger(tracksTotal) && tracksTotal > 0) this.metadataTags.tracksTotal ??= tracksTotal;
					}
					break;
				case "ICRD":
				case "IDIT":
					{
						const date = new Date(value);
						if (!Number.isNaN(date.getTime())) this.metadataTags.date ??= date;
					}
					break;
				case "YEAR":
					{
						const year = Number.parseInt(value, 10);
						if (Number.isInteger(year) && year > 0) this.metadataTags.date ??= new Date(year, 0, 1);
					}
					break;
				case "IGNR":
				case "GENR":
					this.metadataTags.genre ??= value;
					break;
				case "ICMT":
				case "CMNT":
				case "COMM": this.metadataTags.comment ??= value;
			}
			currentPos += 8 + chunkSize + (chunkSize & 1);
		}
	}
	async parseId3Chunk(startPos, size) {
		let slice = this.reader.requestSlice(startPos, size);
		if (isThenable(slice)) slice = await slice;
		if (!slice) return;
		const id3V2Header = readId3V2Header(slice);
		if (id3V2Header) {
			const availableSize = size - 10;
			id3V2Header.size = Math.min(id3V2Header.size, availableSize);
			if (id3V2Header.size > 0) parseId3V2Tag(slice.slice(startPos + 10, id3V2Header.size), id3V2Header, this.metadataTags);
		}
	}
	getCodec() {
		assert(this.audioInfo);
		if (this.audioInfo.format === WaveFormat.MULAW) return "ulaw";
		if (this.audioInfo.format === WaveFormat.ALAW) return "alaw";
		if (this.audioInfo.format === WaveFormat.PCM) {
			if (this.audioInfo.sampleSizeInBytes === 1) return "pcm-u8";
			else if (this.audioInfo.sampleSizeInBytes === 2) return "pcm-s16";
			else if (this.audioInfo.sampleSizeInBytes === 3) return "pcm-s24";
			else if (this.audioInfo.sampleSizeInBytes === 4) return "pcm-s32";
		}
		if (this.audioInfo.format === WaveFormat.IEEE_FLOAT) {
			if (this.audioInfo.sampleSizeInBytes === 4) return "pcm-f32";
			else if (this.audioInfo.sampleSizeInBytes === 8) return "pcm-f64";
		}
		assert(false);
	}
	async getMimeType() {
		return "audio/wav";
	}
	async getTrackBackings() {
		await this.readMetadata();
		return this.trackBackings;
	}
	async getMetadataTags() {
		await this.readMetadata();
		return this.metadataTags;
	}
};
var PACKET_SIZE_IN_FRAMES = 2048;
var WaveAudioTrackBacking = class {
	constructor(demuxer) {
		this.demuxer = demuxer;
	}
	getType() {
		return "audio";
	}
	getId() {
		return 1;
	}
	getNumber() {
		return 1;
	}
	getCodec() {
		return this.demuxer.getCodec();
	}
	getInternalCodecId() {
		assert(this.demuxer.audioInfo);
		return this.demuxer.audioInfo.format;
	}
	async getDecoderConfig() {
		const codec = this.demuxer.getCodec();
		if (!codec) return null;
		assert(this.demuxer.audioInfo);
		return {
			codec,
			numberOfChannels: this.demuxer.audioInfo.numberOfChannels,
			sampleRate: this.demuxer.audioInfo.sampleRate
		};
	}
	getNumberOfChannels() {
		assert(this.demuxer.audioInfo);
		return this.demuxer.audioInfo.numberOfChannels;
	}
	getSampleRate() {
		assert(this.demuxer.audioInfo);
		return this.demuxer.audioInfo.sampleRate;
	}
	getTimeResolution() {
		assert(this.demuxer.audioInfo);
		return this.demuxer.audioInfo.sampleRate;
	}
	isRelativeToUnixEpoch() {
		return false;
	}
	getUnixTimeForTimestamp() {
		return null;
	}
	getPairingMask() {
		return 1n;
	}
	getBitrate() {
		return null;
	}
	getAverageBitrate() {
		return null;
	}
	async getDurationFromMetadata() {
		assert(this.demuxer.dataSize !== -1);
		return this.demuxer.dataSize / this.demuxer.audioInfo.blockSizeInBytes / this.demuxer.audioInfo.sampleRate;
	}
	async getLiveRefreshInterval() {
		return null;
	}
	getName() {
		return null;
	}
	getLanguageCode() {
		return "und";
	}
	getDisposition() {
		return { ...DEFAULT_TRACK_DISPOSITION };
	}
	async getPacketAtIndex(packetIndex, options) {
		assert(packetIndex >= 0);
		assert(this.demuxer.audioInfo);
		const startOffset = packetIndex * PACKET_SIZE_IN_FRAMES * this.demuxer.audioInfo.blockSizeInBytes;
		if (startOffset >= this.demuxer.dataSize) return null;
		const sizeInBytes = Math.min(PACKET_SIZE_IN_FRAMES * this.demuxer.audioInfo.blockSizeInBytes, this.demuxer.dataSize - startOffset);
		if (this.demuxer.reader.fileSize === null) {
			let slice = this.demuxer.reader.requestSlice(this.demuxer.dataStart + startOffset, sizeInBytes);
			if (isThenable(slice)) slice = await slice;
			if (!slice) return null;
		}
		let data;
		if (options.metadataOnly) data = PLACEHOLDER_DATA;
		else {
			let slice = this.demuxer.reader.requestSlice(this.demuxer.dataStart + startOffset, sizeInBytes);
			if (isThenable(slice)) slice = await slice;
			assert(slice);
			data = readBytes(slice, sizeInBytes);
		}
		const timestamp = packetIndex * PACKET_SIZE_IN_FRAMES / this.demuxer.audioInfo.sampleRate;
		const duration = sizeInBytes / this.demuxer.audioInfo.blockSizeInBytes / this.demuxer.audioInfo.sampleRate;
		this.demuxer.lastKnownPacketIndex = Math.max(packetIndex, this.demuxer.lastKnownPacketIndex);
		return new EncodedPacket(data, "key", timestamp, duration, packetIndex, sizeInBytes);
	}
	getFirstPacket(options) {
		return this.getPacketAtIndex(0, options);
	}
	async getPacket(timestamp, options) {
		assert(this.demuxer.audioInfo);
		const packetIndex = Math.floor(Math.min(timestamp * this.demuxer.audioInfo.sampleRate / PACKET_SIZE_IN_FRAMES, (this.demuxer.dataSize - 1) / (PACKET_SIZE_IN_FRAMES * this.demuxer.audioInfo.blockSizeInBytes)));
		if (packetIndex < 0) return null;
		const packet = await this.getPacketAtIndex(packetIndex, options);
		if (packet) return packet;
		if (packetIndex === 0) return null;
		assert(this.demuxer.reader.fileSize === null);
		let currentPacket = await this.getPacketAtIndex(this.demuxer.lastKnownPacketIndex, options);
		while (currentPacket) {
			const nextPacket = await this.getNextPacket(currentPacket, options);
			if (!nextPacket) break;
			currentPacket = nextPacket;
		}
		return currentPacket;
	}
	getNextPacket(packet, options) {
		assert(this.demuxer.audioInfo);
		const packetIndex = Math.round(packet.timestamp * this.demuxer.audioInfo.sampleRate / PACKET_SIZE_IN_FRAMES);
		return this.getPacketAtIndex(packetIndex + 1, options);
	}
	getKeyPacket(timestamp, options) {
		return this.getPacket(timestamp, options);
	}
	getNextKeyPacket(packet, options) {
		return this.getNextPacket(packet, options);
	}
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/adts/adts-reader.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var readAdtsFrameHeader = (slice) => {
	const startPos = slice.filePos;
	const bytes = readBytes(slice, 9);
	const bitstream = new Bitstream(bytes);
	if (bitstream.readBits(12) !== 4095) return null;
	bitstream.skipBits(1);
	if (bitstream.readBits(2) !== 0) return null;
	const protectionAbsence = bitstream.readBits(1);
	const objectType = bitstream.readBits(2) + 1;
	const samplingFrequencyIndex = bitstream.readBits(4);
	if (samplingFrequencyIndex === 15) return null;
	bitstream.skipBits(1);
	const channelConfiguration = bitstream.readBits(3);
	if (channelConfiguration === 0) throw new Error("ADTS frames with channel configuration 0 are not supported.");
	bitstream.skipBits(1);
	bitstream.skipBits(1);
	bitstream.skipBits(1);
	bitstream.skipBits(1);
	const frameLength = bitstream.readBits(13);
	bitstream.skipBits(11);
	const numberOfAacFrames = bitstream.readBits(2) + 1;
	if (numberOfAacFrames !== 1) throw new Error("ADTS frames with more than one AAC frame are not supported.");
	let crcCheck = null;
	if (protectionAbsence === 1) slice.filePos -= 2;
	else crcCheck = bitstream.readBits(16);
	return {
		objectType,
		samplingFrequencyIndex,
		channelConfiguration,
		frameLength,
		numberOfAacFrames,
		crcCheck,
		startPos
	};
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/adts/adts-demuxer.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var SAMPLES_PER_AAC_FRAME = 1024;
var AdtsDemuxer = class extends Demuxer {
	constructor(input) {
		super(input);
		this.metadataPromise = null;
		this.firstFrameHeader = null;
		this.loadedSamples = [];
		this.metadataTags = null;
		this.trackBackings = [];
		this.readingMutex = new AsyncMutex();
		this.lastSampleLoaded = false;
		this.lastLoadedPos = 0;
		this.nextTimestampInSamples = 0;
		this.reader = input._reader;
	}
	async readMetadata() {
		return this.metadataPromise ??= (async () => {
			while (!this.firstFrameHeader && !this.lastSampleLoaded) await this.advanceReader();
			assert(this.firstFrameHeader);
			this.trackBackings = [new AdtsAudioTrackBacking(this)];
		})();
	}
	async advanceReader() {
		if (this.lastLoadedPos === 0) while (true) {
			let slice = this.reader.requestSlice(this.lastLoadedPos, 10);
			if (isThenable(slice)) slice = await slice;
			if (!slice) {
				this.lastSampleLoaded = true;
				return;
			}
			const id3V2Header = readId3V2Header(slice);
			if (!id3V2Header) break;
			this.lastLoadedPos = slice.filePos + id3V2Header.size;
		}
		let slice = this.reader.requestSliceRange(this.lastLoadedPos, 7, 9);
		if (isThenable(slice)) slice = await slice;
		if (!slice) {
			this.lastSampleLoaded = true;
			return;
		}
		const header = readAdtsFrameHeader(slice);
		if (!header) {
			this.lastSampleLoaded = true;
			return;
		}
		if (this.reader.fileSize !== null && header.startPos + header.frameLength > this.reader.fileSize) {
			this.lastSampleLoaded = true;
			return;
		}
		if (!this.firstFrameHeader) this.firstFrameHeader = header;
		const sampleRate = aacFrequencyTable[header.samplingFrequencyIndex];
		assert(sampleRate !== void 0);
		const sampleDuration = SAMPLES_PER_AAC_FRAME / sampleRate;
		const sample = {
			timestamp: this.nextTimestampInSamples / sampleRate,
			duration: sampleDuration,
			dataStart: header.startPos,
			dataSize: header.frameLength
		};
		this.loadedSamples.push(sample);
		this.nextTimestampInSamples += SAMPLES_PER_AAC_FRAME;
		this.lastLoadedPos = header.startPos + header.frameLength;
	}
	async getMimeType() {
		return "audio/aac";
	}
	async getTrackBackings() {
		await this.readMetadata();
		return this.trackBackings;
	}
	async getMetadataTags() {
		const release = await this.readingMutex.acquire();
		try {
			await this.readMetadata();
			if (this.metadataTags) return this.metadataTags;
			this.metadataTags = {};
			let currentPos = 0;
			while (true) {
				let headerSlice = this.reader.requestSlice(currentPos, 10);
				if (isThenable(headerSlice)) headerSlice = await headerSlice;
				if (!headerSlice) break;
				const id3V2Header = readId3V2Header(headerSlice);
				if (!id3V2Header) break;
				let contentSlice = this.reader.requestSlice(headerSlice.filePos, id3V2Header.size);
				if (isThenable(contentSlice)) contentSlice = await contentSlice;
				if (!contentSlice) break;
				parseId3V2Tag(contentSlice, id3V2Header, this.metadataTags);
				currentPos = headerSlice.filePos + id3V2Header.size;
			}
			return this.metadataTags;
		} finally {
			release();
		}
	}
};
var AdtsAudioTrackBacking = class {
	constructor(demuxer) {
		this.demuxer = demuxer;
	}
	getType() {
		return "audio";
	}
	getId() {
		return 1;
	}
	getNumber() {
		return 1;
	}
	getTimeResolution() {
		return this.getSampleRate() / SAMPLES_PER_AAC_FRAME;
	}
	isRelativeToUnixEpoch() {
		return false;
	}
	getUnixTimeForTimestamp() {
		return null;
	}
	getPairingMask() {
		return 1n;
	}
	getBitrate() {
		return null;
	}
	getAverageBitrate() {
		return null;
	}
	async getDurationFromMetadata() {
		return null;
	}
	async getLiveRefreshInterval() {
		return null;
	}
	getName() {
		return null;
	}
	getLanguageCode() {
		return "und";
	}
	getCodec() {
		return "aac";
	}
	getInternalCodecId() {
		assert(this.demuxer.firstFrameHeader);
		return this.demuxer.firstFrameHeader.objectType;
	}
	getNumberOfChannels() {
		assert(this.demuxer.firstFrameHeader);
		const numberOfChannels = aacChannelMap[this.demuxer.firstFrameHeader.channelConfiguration];
		assert(numberOfChannels !== void 0);
		return numberOfChannels;
	}
	getSampleRate() {
		assert(this.demuxer.firstFrameHeader);
		const sampleRate = aacFrequencyTable[this.demuxer.firstFrameHeader.samplingFrequencyIndex];
		assert(sampleRate !== void 0);
		return sampleRate;
	}
	getDisposition() {
		return { ...DEFAULT_TRACK_DISPOSITION };
	}
	async getDecoderConfig() {
		assert(this.demuxer.firstFrameHeader);
		return {
			codec: `mp4a.40.${this.demuxer.firstFrameHeader.objectType}`,
			numberOfChannels: this.getNumberOfChannels(),
			sampleRate: this.getSampleRate()
		};
	}
	async getPacketAtIndex(sampleIndex, options) {
		if (sampleIndex === -1) return null;
		const rawSample = this.demuxer.loadedSamples[sampleIndex];
		if (!rawSample) return null;
		let data;
		if (options.metadataOnly) data = PLACEHOLDER_DATA;
		else {
			let slice = this.demuxer.reader.requestSlice(rawSample.dataStart, rawSample.dataSize);
			if (isThenable(slice)) slice = await slice;
			if (!slice) return null;
			data = readBytes(slice, rawSample.dataSize);
		}
		return new EncodedPacket(data, "key", rawSample.timestamp, rawSample.duration, sampleIndex, rawSample.dataSize);
	}
	getFirstPacket(options) {
		return this.getPacketAtIndex(0, options);
	}
	async getNextPacket(packet, options) {
		const release = await this.demuxer.readingMutex.acquire();
		try {
			const sampleIndex = binarySearchExact(this.demuxer.loadedSamples, packet.timestamp, (x) => x.timestamp);
			if (sampleIndex === -1) throw new Error("Packet was not created from this track.");
			const nextIndex = sampleIndex + 1;
			while (nextIndex >= this.demuxer.loadedSamples.length && !this.demuxer.lastSampleLoaded) await this.demuxer.advanceReader();
			return this.getPacketAtIndex(nextIndex, options);
		} finally {
			release();
		}
	}
	async getPacket(timestamp, options) {
		const release = await this.demuxer.readingMutex.acquire();
		try {
			while (true) {
				const index = binarySearchLessOrEqual(this.demuxer.loadedSamples, timestamp, (x) => x.timestamp);
				if (index === -1 && this.demuxer.loadedSamples.length > 0) return null;
				if (this.demuxer.lastSampleLoaded) return this.getPacketAtIndex(index, options);
				if (index >= 0 && index + 1 < this.demuxer.loadedSamples.length) return this.getPacketAtIndex(index, options);
				await this.demuxer.advanceReader();
			}
		} finally {
			release();
		}
	}
	getKeyPacket(timestamp, options) {
		return this.getPacket(timestamp, options);
	}
	getNextKeyPacket(packet, options) {
		return this.getNextPacket(packet, options);
	}
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/flac/flac-misc.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var getBlockSizeOrUncommon = (bits) => {
	if (bits === 0) return null;
	else if (bits === 1) return 192;
	else if (bits >= 2 && bits <= 5) return 144 * 2 ** bits;
	else if (bits === 6) return "uncommon-u8";
	else if (bits === 7) return "uncommon-u16";
	else if (bits >= 8 && bits <= 15) return 2 ** bits;
	else return null;
};
var getSampleRateOrUncommon = (sampleRateBits, streamInfoSampleRate) => {
	switch (sampleRateBits) {
		case 0: return streamInfoSampleRate;
		case 1: return 88200;
		case 2: return 176400;
		case 3: return 192e3;
		case 4: return 8e3;
		case 5: return 16e3;
		case 6: return 22050;
		case 7: return 24e3;
		case 8: return 32e3;
		case 9: return 44100;
		case 10: return 48e3;
		case 11: return 96e3;
		case 12: return "uncommon-u8";
		case 13: return "uncommon-u16";
		case 14: return "uncommon-u16-10";
		default: return null;
	}
};
var readCodedNumber = (fileSlice) => {
	let ones = 0;
	const bitstream1 = new Bitstream(readBytes(fileSlice, 1));
	while (bitstream1.readBits(1) === 1) ones++;
	if (ones === 0) return bitstream1.readBits(7);
	const bitArray = [];
	const extraBytes = ones - 1;
	const bitstream2 = new Bitstream(readBytes(fileSlice, extraBytes));
	const firstByteBits = 8 - ones - 1;
	for (let i = 0; i < firstByteBits; i++) bitArray.unshift(bitstream1.readBits(1));
	for (let i = 0; i < extraBytes; i++) for (let j = 0; j < 8; j++) {
		const val = bitstream2.readBits(1);
		if (j < 2) continue;
		bitArray.unshift(val);
	}
	return bitArray.reduce((acc, bit, index) => {
		return acc | bit << index;
	}, 0);
};
var readBlockSize = (slice, blockSizeBits) => {
	if (blockSizeBits === "uncommon-u16") return readU16Be(slice) + 1;
	else if (blockSizeBits === "uncommon-u8") return readU8(slice) + 1;
	else if (typeof blockSizeBits === "number") return blockSizeBits;
	else {
		assertNever(blockSizeBits);
		assert(false);
	}
};
var readSampleRate = (slice, sampleRateOrUncommon) => {
	if (sampleRateOrUncommon === "uncommon-u16") return readU16Be(slice);
	if (sampleRateOrUncommon === "uncommon-u16-10") return readU16Be(slice) * 10;
	if (sampleRateOrUncommon === "uncommon-u8") return readU8(slice);
	if (typeof sampleRateOrUncommon === "number") return sampleRateOrUncommon;
	return null;
};
var calculateCrc8 = (data) => {
	const polynomial = 7;
	let crc = 0;
	for (const byte of data) {
		crc ^= byte;
		for (let i = 0; i < 8; i++) {
			if ((crc & 128) !== 0) crc = crc << 1 ^ polynomial;
			else crc <<= 1;
			crc &= 255;
		}
	}
	return crc;
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/flac/flac-demuxer.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var FlacDemuxer = class extends Demuxer {
	constructor(input) {
		super(input);
		this.loadedSamples = [];
		this.metadataPromise = null;
		this.trackBacking = null;
		this.metadataTags = {};
		this.audioInfo = null;
		this.lastLoadedPos = null;
		this.blockingBit = null;
		this.readingMutex = new AsyncMutex();
		this.lastSampleLoaded = false;
		this.reader = input._reader;
	}
	async getMetadataTags() {
		await this.readMetadata();
		return this.metadataTags;
	}
	async getTrackBackings() {
		await this.readMetadata();
		assert(this.trackBacking);
		return [this.trackBacking];
	}
	async getMimeType() {
		return "audio/flac";
	}
	async readMetadata() {
		return this.metadataPromise ??= (async () => {
			let currentPos = 0;
			while (true) {
				let headerSlice = this.reader.requestSlice(currentPos, 10);
				if (isThenable(headerSlice)) headerSlice = await headerSlice;
				if (!headerSlice) {
					this.lastSampleLoaded = true;
					return;
				}
				const id3V2Header = readId3V2Header(headerSlice);
				if (!id3V2Header) break;
				let contentSlice = this.reader.requestSlice(headerSlice.filePos, id3V2Header.size);
				if (isThenable(contentSlice)) contentSlice = await contentSlice;
				assert(contentSlice);
				parseId3V2Tag(contentSlice, id3V2Header, this.metadataTags);
				currentPos = headerSlice.filePos + id3V2Header.size;
			}
			currentPos += 4;
			while (this.reader.fileSize === null || currentPos < this.reader.fileSize) {
				let sizeSlice = this.reader.requestSlice(currentPos, 4);
				if (isThenable(sizeSlice)) sizeSlice = await sizeSlice;
				currentPos += 4;
				if (sizeSlice === null) throw new Error(`Metadata block at position ${currentPos} is too small! Corrupted file.`);
				assert(sizeSlice);
				const byte = readU8(sizeSlice);
				const size = readU24Be(sizeSlice);
				const isLastMetadata = (byte & 128) !== 0;
				switch (byte & 127) {
					case FlacBlockType.STREAMINFO: {
						let streamInfoBlock = this.reader.requestSlice(currentPos, size);
						if (isThenable(streamInfoBlock)) streamInfoBlock = await streamInfoBlock;
						assert(streamInfoBlock);
						if (streamInfoBlock === null) throw new Error(`StreamInfo block at position ${currentPos} is too small! Corrupted file.`);
						const streamInfoBytes = readBytes(streamInfoBlock, 34);
						const bitstream = new Bitstream(streamInfoBytes);
						const minimumBlockSize = bitstream.readBits(16);
						const maximumBlockSize = bitstream.readBits(16);
						const minimumFrameSize = bitstream.readBits(24);
						const maximumFrameSize = bitstream.readBits(24);
						const sampleRate = bitstream.readBits(20);
						const numberOfChannels = bitstream.readBits(3) + 1;
						bitstream.readBits(5);
						const totalSamples = bitstream.readBits(36);
						bitstream.skipBits(128);
						const description = /* @__PURE__ */ new Uint8Array(42);
						description.set(new Uint8Array([
							102,
							76,
							97,
							67
						]), 0);
						description.set(new Uint8Array([
							128,
							0,
							0,
							34
						]), 4);
						description.set(streamInfoBytes, 8);
						this.audioInfo = {
							numberOfChannels,
							sampleRate,
							totalSamples,
							minimumBlockSize,
							maximumBlockSize,
							minimumFrameSize,
							maximumFrameSize,
							description
						};
						this.trackBacking = new FlacAudioTrackBacking(this);
						break;
					}
					case FlacBlockType.VORBIS_COMMENT: {
						let vorbisCommentBlock = this.reader.requestSlice(currentPos, size);
						if (isThenable(vorbisCommentBlock)) vorbisCommentBlock = await vorbisCommentBlock;
						assert(vorbisCommentBlock);
						readVorbisComments(readBytes(vorbisCommentBlock, size), this.metadataTags);
						break;
					}
					case FlacBlockType.PICTURE: {
						let pictureBlock = this.reader.requestSlice(currentPos, size);
						if (isThenable(pictureBlock)) pictureBlock = await pictureBlock;
						assert(pictureBlock);
						const pictureType = readU32Be(pictureBlock);
						const mediaTypeLength = readU32Be(pictureBlock);
						const mediaType = textDecoder.decode(readBytes(pictureBlock, mediaTypeLength));
						const descriptionLength = readU32Be(pictureBlock);
						const description = textDecoder.decode(readBytes(pictureBlock, descriptionLength));
						pictureBlock.skip(16);
						const dataLength = readU32Be(pictureBlock);
						const data = readBytes(pictureBlock, dataLength);
						this.metadataTags.images ??= [];
						this.metadataTags.images.push({
							data,
							mimeType: mediaType,
							kind: pictureType === 3 ? "coverFront" : pictureType === 4 ? "coverBack" : "unknown",
							description
						});
						break;
					}
				}
				currentPos += size;
				if (isLastMetadata) {
					this.lastLoadedPos = currentPos;
					break;
				}
			}
			if (!this.audioInfo) throw new Error("Missing STREAMINFO metadata block! Corrupted FLAC file.");
		})();
	}
	async readNextFlacFrame({ startPos, isFirstPacket }) {
		assert(this.audioInfo);
		const minimumHeaderLength = 6;
		const maximumHeaderLength = 16;
		const minimumFrameLength = 10;
		const maximumFrameLength = this.audioInfo.maximumBlockSize * this.audioInfo.numberOfChannels * 4 + maximumHeaderLength + 2;
		const effectiveMinFrameSize = this.audioInfo.minimumFrameSize || minimumFrameLength;
		const maximumSliceLength = (this.audioInfo.maximumFrameSize || maximumFrameLength) + maximumHeaderLength;
		const slice = await this.reader.requestSliceRange(startPos, maximumHeaderLength, maximumSliceLength);
		if (!slice) return null;
		const frameHeader = this.readFlacFrameHeader({
			slice,
			isFirstPacket
		});
		if (!frameHeader) return null;
		slice.filePos = startPos + effectiveMinFrameSize;
		while (true) {
			if (slice.filePos > slice.end - minimumHeaderLength) return {
				num: frameHeader.num,
				blockSize: frameHeader.blockSize,
				sampleRate: frameHeader.sampleRate,
				size: slice.end - startPos,
				isLastFrame: true
			};
			if (readU8(slice) === 255) {
				const positionBeforeReading = slice.filePos;
				if (readU8(slice) !== (this.blockingBit === 1 ? 249 : 248)) {
					slice.filePos = positionBeforeReading;
					continue;
				}
				slice.skip(-2);
				const lengthIfNextFlacFrameHeaderIsLegit = slice.filePos - startPos;
				const nextFrameHeader = this.readFlacFrameHeader({
					slice,
					isFirstPacket: false
				});
				if (!nextFrameHeader) {
					slice.filePos = positionBeforeReading;
					continue;
				}
				if (this.blockingBit === 0) {
					if (nextFrameHeader.num - frameHeader.num !== 1) {
						slice.filePos = positionBeforeReading;
						continue;
					}
				} else if (nextFrameHeader.num - frameHeader.num !== frameHeader.blockSize) {
					slice.filePos = positionBeforeReading;
					continue;
				}
				return {
					num: frameHeader.num,
					blockSize: frameHeader.blockSize,
					sampleRate: frameHeader.sampleRate,
					size: lengthIfNextFlacFrameHeaderIsLegit,
					isLastFrame: false
				};
			}
		}
	}
	readFlacFrameHeader({ slice, isFirstPacket }) {
		const startOffset = slice.filePos;
		const bytes = readBytes(slice, 4);
		const bitstream = new Bitstream(bytes);
		if (bitstream.readBits(15) !== 32764) return null;
		if (this.blockingBit === null) {
			assert(isFirstPacket);
			const newBlockingBit = bitstream.readBits(1);
			this.blockingBit = newBlockingBit;
		} else if (this.blockingBit === 1) {
			assert(!isFirstPacket);
			if (bitstream.readBits(1) !== 1) return null;
		} else if (this.blockingBit === 0) {
			assert(!isFirstPacket);
			if (bitstream.readBits(1) !== 0) return null;
		} else throw new Error("Invalid blocking bit");
		const blockSizeOrUncommon = getBlockSizeOrUncommon(bitstream.readBits(4));
		if (!blockSizeOrUncommon) return null;
		assert(this.audioInfo);
		const sampleRateOrUncommon = getSampleRateOrUncommon(bitstream.readBits(4), this.audioInfo.sampleRate);
		if (!sampleRateOrUncommon) return null;
		bitstream.readBits(4);
		bitstream.readBits(3);
		if (bitstream.readBits(1) !== 0) return null;
		const num = readCodedNumber(slice);
		const blockSize = readBlockSize(slice, blockSizeOrUncommon);
		const sampleRate = readSampleRate(slice, sampleRateOrUncommon);
		if (sampleRate === null) return null;
		if (sampleRate !== this.audioInfo.sampleRate) return null;
		const size = slice.filePos - startOffset;
		const crc = readU8(slice);
		slice.skip(-size);
		slice.skip(-1);
		if (crc !== calculateCrc8(readBytes(slice, size))) return null;
		return {
			num,
			blockSize,
			sampleRate
		};
	}
	async advanceReader() {
		await this.readMetadata();
		assert(this.lastLoadedPos !== null);
		assert(this.audioInfo);
		const startPos = this.lastLoadedPos;
		const frame = await this.readNextFlacFrame({
			startPos,
			isFirstPacket: this.loadedSamples.length === 0
		});
		if (!frame) {
			this.lastSampleLoaded = true;
			return;
		}
		const lastSample = this.loadedSamples[this.loadedSamples.length - 1];
		const sample = {
			blockOffset: lastSample ? lastSample.blockOffset + lastSample.blockSize : 0,
			blockSize: frame.blockSize,
			byteOffset: startPos,
			byteSize: frame.size
		};
		this.lastLoadedPos = this.lastLoadedPos + frame.size;
		this.loadedSamples.push(sample);
		if (frame.isLastFrame) {
			this.lastSampleLoaded = true;
			return;
		}
	}
};
var FlacAudioTrackBacking = class {
	constructor(demuxer) {
		this.demuxer = demuxer;
	}
	getType() {
		return "audio";
	}
	getId() {
		return 1;
	}
	getNumber() {
		return 1;
	}
	getCodec() {
		return "flac";
	}
	getInternalCodecId() {
		return null;
	}
	getNumberOfChannels() {
		assert(this.demuxer.audioInfo);
		return this.demuxer.audioInfo.numberOfChannels;
	}
	getSampleRate() {
		assert(this.demuxer.audioInfo);
		return this.demuxer.audioInfo.sampleRate;
	}
	getName() {
		return null;
	}
	getLanguageCode() {
		return "und";
	}
	getTimeResolution() {
		assert(this.demuxer.audioInfo);
		return this.demuxer.audioInfo.sampleRate;
	}
	isRelativeToUnixEpoch() {
		return false;
	}
	getUnixTimeForTimestamp() {
		return null;
	}
	getPairingMask() {
		return 1n;
	}
	getBitrate() {
		return null;
	}
	getAverageBitrate() {
		return null;
	}
	async getDurationFromMetadata() {
		assert(this.demuxer.audioInfo);
		if (this.demuxer.audioInfo.totalSamples === 0) return null;
		return this.demuxer.audioInfo.totalSamples / this.demuxer.audioInfo.sampleRate;
	}
	async getLiveRefreshInterval() {
		return null;
	}
	getDisposition() {
		return { ...DEFAULT_TRACK_DISPOSITION };
	}
	async getDecoderConfig() {
		assert(this.demuxer.audioInfo);
		return {
			codec: "flac",
			numberOfChannels: this.demuxer.audioInfo.numberOfChannels,
			sampleRate: this.demuxer.audioInfo.sampleRate,
			description: this.demuxer.audioInfo.description
		};
	}
	async getPacket(timestamp, options) {
		assert(this.demuxer.audioInfo);
		if (timestamp < 0) return null;
		const release = await this.demuxer.readingMutex.acquire();
		try {
			while (true) {
				const packetIndex = binarySearchLessOrEqual(this.demuxer.loadedSamples, timestamp, (x) => x.blockOffset / this.demuxer.audioInfo.sampleRate);
				if (packetIndex === -1) {
					await this.demuxer.advanceReader();
					continue;
				}
				const packet = this.demuxer.loadedSamples[packetIndex];
				if (packet.blockOffset / this.demuxer.audioInfo.sampleRate + packet.blockSize / this.demuxer.audioInfo.sampleRate <= timestamp) {
					if (this.demuxer.lastSampleLoaded) return this.getPacketAtIndex(this.demuxer.loadedSamples.length - 1, options);
					await this.demuxer.advanceReader();
					continue;
				}
				return this.getPacketAtIndex(packetIndex, options);
			}
		} finally {
			release();
		}
	}
	async getNextPacket(packet, options) {
		const release = await this.demuxer.readingMutex.acquire();
		try {
			const nextIndex = packet.sequenceNumber + 1;
			if (this.demuxer.lastSampleLoaded && nextIndex >= this.demuxer.loadedSamples.length) return null;
			while (nextIndex >= this.demuxer.loadedSamples.length && !this.demuxer.lastSampleLoaded) await this.demuxer.advanceReader();
			return this.getPacketAtIndex(nextIndex, options);
		} finally {
			release();
		}
	}
	getKeyPacket(timestamp, options) {
		return this.getPacket(timestamp, options);
	}
	getNextKeyPacket(packet, options) {
		return this.getNextPacket(packet, options);
	}
	async getPacketAtIndex(sampleIndex, options) {
		const rawSample = this.demuxer.loadedSamples[sampleIndex];
		if (!rawSample) return null;
		let data;
		if (options.metadataOnly) data = PLACEHOLDER_DATA;
		else {
			let slice = this.demuxer.reader.requestSlice(rawSample.byteOffset, rawSample.byteSize);
			if (isThenable(slice)) slice = await slice;
			if (!slice) return null;
			data = readBytes(slice, rawSample.byteSize);
		}
		assert(this.demuxer.audioInfo);
		const timestamp = rawSample.blockOffset / this.demuxer.audioInfo.sampleRate;
		const duration = rawSample.blockSize / this.demuxer.audioInfo.sampleRate;
		return new EncodedPacket(data, "key", timestamp, duration, sampleIndex, rawSample.byteSize);
	}
	async getFirstPacket(options) {
		while (this.demuxer.loadedSamples.length === 0 && !this.demuxer.lastSampleLoaded) await this.demuxer.advanceReader();
		return this.getPacketAtIndex(0, options);
	}
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/mpeg-ts/mpeg-ts-misc.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var TIMESCALE = 9e4;
var TIMESTAMP_MODULUS = 2 ** 33;
var buildMpegTsMimeType = (codecStrings) => {
	let string = "video/MP2T";
	const uniqueCodecStrings = [...new Set(codecStrings.filter(Boolean))];
	if (uniqueCodecStrings.length > 0) string += `; codecs="${uniqueCodecStrings.join(", ")}"`;
	return string;
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/mpeg-ts/mpeg-ts-demuxer.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var MISSING_PTS_ERROR_MESSAGE = "PES packet is missing PTS where it was expected. PES packets without PTS are not currently supported. If you think this file should be supported, please report it.";
var REGISTRATION_DESCRIPTOR_TAG = 5;
var HDMV_FORMAT_IDENTIFIER = 1212435798;
var HDPR_FORMAT_IDENTIFIER = 1212436562;
var DTS_FORMAT_IDENTIFIER_PREFIX = 1146376960;
var BLU_RAY_DTS_STREAM_TYPES = /* @__PURE__ */ new Set([
	133,
	134,
	162
]);
var ignoredStreamTypes = /* @__PURE__ */ new Set();
var MpegTsDemuxer = class extends Demuxer {
	constructor(input) {
		super(input);
		this.metadataPromise = null;
		this.elementaryStreams = [];
		this.trackBackingEntries = [];
		this.packetOffset = 0;
		this.packetStride = -1;
		this.sectionEndPositions = [];
		this.seekChunkSize = 5242880;
		this.minReferencePointByteDistance = -1;
		this.timestampWrapInfo = null;
		this.reader = input._reader;
	}
	async readMetadata() {
		return this.metadataPromise ??= (async () => {
			const lengthToCheck = 205;
			let startingSlice = this.reader.requestSlice(0, lengthToCheck);
			if (isThenable(startingSlice)) startingSlice = await startingSlice;
			assert(startingSlice);
			const startingBytes = readBytes(startingSlice, lengthToCheck);
			if (startingBytes[0] === 71 && startingBytes[188] === 71) {
				this.packetOffset = 0;
				this.packetStride = 188;
			} else if (startingBytes[0] === 71 && startingBytes[204] === 71) {
				this.packetOffset = 0;
				this.packetStride = 204;
			} else if (startingBytes[4] === 71 && startingBytes[196] === 71) {
				this.packetOffset = 4;
				this.packetStride = 192;
			} else throw new Error("Unreachable.");
			const MIN_REFERENCE_POINT_PACKET_DISTANCE = 256;
			this.minReferencePointByteDistance = MIN_REFERENCE_POINT_PACKET_DISTANCE * this.packetStride;
			let currentPos = this.packetOffset;
			let programMapPid = null;
			let hasProgramAssociationTable = false;
			let hasProgramMap = false;
			while (true) {
				const packetHeader = await this.readPacketHeader(currentPos);
				if (!packetHeader) break;
				if (packetHeader.payloadUnitStartIndicator === 0) {
					currentPos += this.packetStride;
					continue;
				}
				if (hasProgramMap && !this.elementaryStreams.some((x) => x.pid === packetHeader.pid)) {
					currentPos += this.packetStride;
					continue;
				}
				const section = await this.readSection(currentPos, true, !hasProgramMap);
				if (!section) break;
				const BYTES_BEFORE_SECTION_LENGTH = 3;
				const BITS_IN_CRC_32 = 32;
				let isProbablyProgramMap = false;
				if (!hasProgramMap && section.pid !== 0) {
					if (!(section.payload[0] === 0 && section.payload[1] === 0 && section.payload[2] === 1)) {
						const bitstream = new Bitstream(section.payload);
						const pointerField = bitstream.readAlignedByte();
						bitstream.skipBits(8 * pointerField);
						isProbablyProgramMap = bitstream.readBits(8) === 2;
					}
				}
				if (section.pid === 0 && !hasProgramAssociationTable) {
					const bitstream = new Bitstream(section.payload);
					const pointerField = bitstream.readAlignedByte();
					bitstream.skipBits(8 * pointerField);
					bitstream.skipBits(14);
					const sectionLength = bitstream.readBits(10);
					bitstream.skipBits(40);
					while (8 * (sectionLength + BYTES_BEFORE_SECTION_LENGTH) - bitstream.pos > BITS_IN_CRC_32) {
						const programNumber = bitstream.readBits(16);
						bitstream.skipBits(3);
						const id = bitstream.readBits(13);
						if (programNumber !== 0) {
							if (programMapPid !== null) throw new Error("Only files with a single program are supported.");
							else programMapPid = id;
						}
					}
					if (programMapPid === null) throw new Error("Program Association Table must link to a Program Map Table.");
					hasProgramAssociationTable = true;
				} else if ((section.pid === programMapPid || isProbablyProgramMap) && !hasProgramMap) {
					const bitstream = new Bitstream(section.payload);
					const pointerField = bitstream.readAlignedByte();
					bitstream.skipBits(8 * pointerField);
					bitstream.skipBits(12);
					const sectionLength = bitstream.readBits(12);
					bitstream.skipBits(43);
					bitstream.readBits(13);
					bitstream.skipBits(6);
					const programInfoLength = bitstream.readBits(10);
					const programInfoEndPos = bitstream.pos + 8 * programInfoLength;
					let isBluRayProgram = false;
					while (bitstream.pos < programInfoEndPos) {
						const descriptorTag = bitstream.readBits(8);
						const descriptorLength = bitstream.readBits(8);
						const descriptorEndPos = bitstream.pos + 8 * descriptorLength;
						if (descriptorTag === REGISTRATION_DESCRIPTOR_TAG && descriptorLength >= 4) {
							const formatIdentifier = bitstream.readBits(32);
							isBluRayProgram ||= formatIdentifier === HDMV_FORMAT_IDENTIFIER || formatIdentifier === HDPR_FORMAT_IDENTIFIER;
						}
						bitstream.pos = descriptorEndPos;
					}
					bitstream.pos = programInfoEndPos;
					while (8 * (sectionLength + BYTES_BEFORE_SECTION_LENGTH) - bitstream.pos > BITS_IN_CRC_32) {
						const streamType = bitstream.readBits(8);
						bitstream.skipBits(3);
						const elementaryPid = bitstream.readBits(13);
						bitstream.skipBits(6);
						const esInfoLength = bitstream.readBits(10);
						const esInfoEndPos = bitstream.pos + 8 * esInfoLength;
						let hasAc3Descriptor = false;
						let hasEac3Descriptor = false;
						let hasDtsDescriptor = false;
						while (bitstream.pos < esInfoEndPos) {
							const descriptorTag = bitstream.readBits(8);
							const descriptorLength = bitstream.readBits(8);
							const descriptorEndPos = bitstream.pos + 8 * descriptorLength;
							if (descriptorTag === 106) hasAc3Descriptor = true;
							else if (descriptorTag === 122 || descriptorTag === 204) hasEac3Descriptor = true;
							else if (descriptorTag === 123) hasDtsDescriptor = true;
							else if (descriptorTag === REGISTRATION_DESCRIPTOR_TAG && descriptorLength >= 4) {
								const formatIdentifier = bitstream.readBits(32);
								hasDtsDescriptor ||= (formatIdentifier & 4294967040) === DTS_FORMAT_IDENTIFIER_PREFIX;
							}
							bitstream.pos = descriptorEndPos;
						}
						let info = null;
						const effectiveStreamType = isBluRayProgram && BLU_RAY_DTS_STREAM_TYPES.has(streamType) ? 130 : streamType;
						switch (effectiveStreamType) {
							case 27:
							case 36:
								info = {
									type: "video",
									codec: streamType === 27 ? "avc" : "hevc",
									decoderConfig: null,
									avcCodecInfo: null,
									hevcCodecInfo: null,
									colorSpace: {
										primaries: null,
										transfer: null,
										matrix: null,
										fullRange: null
									},
									width: -1,
									height: -1,
									squarePixelWidth: -1,
									squarePixelHeight: -1,
									reorderSize: -1
								};
								break;
							case 3:
							case 4:
							case 15:
							case 129:
							case 135:
							case 130:
							case 138:
								{
									let codec;
									if (effectiveStreamType === 3 || effectiveStreamType === 4) codec = "mp3";
									else if (effectiveStreamType === 15) codec = "aac";
									else if (effectiveStreamType === 129) codec = "ac3";
									else if (effectiveStreamType === 135) codec = "eac3";
									else codec = "dts";
									info = {
										type: "audio",
										codec,
										decoderConfig: null,
										aacCodecInfo: null,
										dtsFormat: null,
										numberOfChannels: -1,
										sampleRate: -1
									};
								}
								break;
							case 6:
								if (hasEac3Descriptor) info = {
									type: "audio",
									codec: "eac3",
									decoderConfig: null,
									aacCodecInfo: null,
									dtsFormat: null,
									numberOfChannels: -1,
									sampleRate: -1
								};
								else if (hasAc3Descriptor) info = {
									type: "audio",
									codec: "ac3",
									decoderConfig: null,
									aacCodecInfo: null,
									dtsFormat: null,
									numberOfChannels: -1,
									sampleRate: -1
								};
								else if (hasDtsDescriptor) info = {
									type: "audio",
									codec: "dts",
									decoderConfig: null,
									aacCodecInfo: null,
									dtsFormat: null,
									numberOfChannels: -1,
									sampleRate: -1
								};
								break;
							default: if (!ignoredStreamTypes.has(streamType)) {
								Logging._warn(`Note: MPEG-TS streams with stream_type 0x${streamType.toString(16)} are not currently supported.`);
								ignoredStreamTypes.add(streamType);
							}
						}
						if (info) this.elementaryStreams.push({
							demuxer: this,
							pid: elementaryPid,
							streamType,
							initialized: false,
							firstSection: null,
							canBeTrustedWithKeyPackets: false,
							info,
							referencePesPackets: []
						});
					}
					hasProgramMap = true;
				} else {
					const elementaryStream = this.elementaryStreams.find((x) => x.pid === section.pid);
					outer: if (elementaryStream && !elementaryStream.initialized) {
						const pesPacket = readPesPacket(this, section, true);
						if (!pesPacket) throw new Error(`Couldn't read first PES packet for Elementary Stream with PID ${elementaryStream.pid}`);
						elementaryStream.firstSection = section;
						elementaryStream.canBeTrustedWithKeyPackets = section.randomAccessIndicator === 1;
						if (this.input._initInput) {
							const matchingStream = (await this.input._initInput._getDemuxer()).elementaryStreams.find((x) => x.pid === section.pid && x.info.codec === elementaryStream.info.codec);
							if (matchingStream) {
								elementaryStream.info = matchingStream.info;
								elementaryStream.initialized = true;
								break outer;
							}
						}
						const context = new PacketReadingContext(elementaryStream, pesPacket);
						if (elementaryStream.info.type === "video") {
							while (true) {
								const contextAlias = context;
								contextAlias.suppliedPacket = null;
								await context.markNextPacket();
								if (elementaryStream.info.codec === "avc") {
									if (!context.suppliedPacket) throw new Error("Invalid AVC video stream; could not extract AVCDecoderConfigurationRecord from any packet.");
									elementaryStream.info.avcCodecInfo = extractAvcDecoderConfigurationRecord(context.suppliedPacket.data);
									if (!elementaryStream.info.avcCodecInfo) continue;
									const spsUnit = elementaryStream.info.avcCodecInfo.sequenceParameterSets[0];
									assert(spsUnit);
									const spsInfo = parseAvcSps(spsUnit);
									elementaryStream.info.width = spsInfo.displayWidth;
									elementaryStream.info.height = spsInfo.displayHeight;
									const num = spsInfo.pixelAspectRatio.num;
									const den = spsInfo.pixelAspectRatio.den;
									elementaryStream.info.squarePixelWidth = elementaryStream.info.width;
									elementaryStream.info.squarePixelHeight = elementaryStream.info.height;
									if (num > 0 && den > 0) {
										if (num > den) elementaryStream.info.squarePixelWidth = Math.round(elementaryStream.info.width * num / den);
										else elementaryStream.info.squarePixelHeight = Math.round(elementaryStream.info.height * den / num);
									}
									elementaryStream.info.colorSpace = {
										primaries: COLOR_PRIMARIES_MAP_INVERSE[spsInfo.colourPrimaries],
										transfer: TRANSFER_CHARACTERISTICS_MAP_INVERSE[spsInfo.transferCharacteristics],
										matrix: MATRIX_COEFFICIENTS_MAP_INVERSE[spsInfo.matrixCoefficients],
										fullRange: !!spsInfo.fullRangeFlag
									};
									elementaryStream.info.reorderSize = spsInfo.maxDecFrameBuffering;
									break;
								} else if (elementaryStream.info.codec === "hevc") {
									if (!context.suppliedPacket) throw new Error("Invalid HEVC video stream; could not extract HVCDecoderConfigurationRecord from first packet.");
									elementaryStream.info.hevcCodecInfo = extractHevcDecoderConfigurationRecord(context.suppliedPacket.data);
									if (!elementaryStream.info.hevcCodecInfo) continue;
									const spsUnit = elementaryStream.info.hevcCodecInfo.arrays.find((a) => a.nalUnitType === HevcNalUnitType.SPS_NUT).nalUnits[0];
									assert(spsUnit);
									const spsInfo = parseHevcSps(spsUnit);
									elementaryStream.info.width = spsInfo.displayWidth;
									elementaryStream.info.height = spsInfo.displayHeight;
									const num = spsInfo.pixelAspectRatio.num;
									const den = spsInfo.pixelAspectRatio.den;
									elementaryStream.info.squarePixelWidth = elementaryStream.info.width;
									elementaryStream.info.squarePixelHeight = elementaryStream.info.height;
									if (num > 0 && den > 0) {
										if (num > den) elementaryStream.info.squarePixelWidth = Math.round(elementaryStream.info.width * num / den);
										else elementaryStream.info.squarePixelHeight = Math.round(elementaryStream.info.height * den / num);
									}
									elementaryStream.info.colorSpace = {
										primaries: COLOR_PRIMARIES_MAP_INVERSE[spsInfo.colourPrimaries],
										transfer: TRANSFER_CHARACTERISTICS_MAP_INVERSE[spsInfo.transferCharacteristics],
										matrix: MATRIX_COEFFICIENTS_MAP_INVERSE[spsInfo.matrixCoefficients],
										fullRange: !!spsInfo.fullRangeFlag
									};
									elementaryStream.info.reorderSize = spsInfo.maxDecFrameBuffering;
									break;
								} else throw new Error("Unhandled.");
							}
							elementaryStream.info.decoderConfig = {
								codec: extractVideoCodecString({
									width: elementaryStream.info.width,
									height: elementaryStream.info.height,
									codec: elementaryStream.info.codec,
									codecDescription: null,
									colorSpace: elementaryStream.info.colorSpace,
									avcType: 1,
									avcCodecInfo: elementaryStream.info.avcCodecInfo,
									hevcCodecInfo: elementaryStream.info.hevcCodecInfo,
									vp9CodecInfo: null,
									av1CodecInfo: null,
									proresFormat: null
								}),
								codedWidth: elementaryStream.info.width,
								codedHeight: elementaryStream.info.height,
								colorSpace: elementaryStream.info.colorSpace
							};
							if (elementaryStream.info.width !== elementaryStream.info.squarePixelWidth || elementaryStream.info.height !== elementaryStream.info.squarePixelHeight) {
								elementaryStream.info.decoderConfig.displayAspectWidth = elementaryStream.info.squarePixelWidth;
								elementaryStream.info.decoderConfig.displayAspectHeight = elementaryStream.info.squarePixelHeight;
							}
							elementaryStream.initialized = true;
						} else {
							await context.markNextPacket();
							if (!context.suppliedPacket) throw new Error(`Couldn't parse first media packet for Elementary Stream with PID ${elementaryStream.pid}`);
							if (elementaryStream.info.codec === "aac") {
								const header = readAdtsFrameHeader(FileSlice.tempFromBytes(context.suppliedPacket.data));
								if (!header) throw new Error("Invalid AAC audio stream; could not read ADTS frame header from first packet.");
								elementaryStream.info.aacCodecInfo = {
									isMpeg2: false,
									objectType: header.objectType
								};
								elementaryStream.info.numberOfChannels = aacChannelMap[header.channelConfiguration];
								elementaryStream.info.sampleRate = aacFrequencyTable[header.samplingFrequencyIndex];
							} else if (elementaryStream.info.codec === "mp3") {
								const result = readMp3FrameHeader(readU32Be(FileSlice.tempFromBytes(context.suppliedPacket.data)), context.suppliedPacket.data.byteLength);
								if (!result.header) throw new Error("Invalid MP3 audio stream; could not read frame header from first packet.");
								elementaryStream.info.numberOfChannels = getMp3ChannelCount(result.header.channel);
								elementaryStream.info.sampleRate = result.header.sampleRate;
							} else if (elementaryStream.info.codec === "ac3") {
								const frameInfo = parseAc3SyncFrame(context.suppliedPacket.data);
								if (!frameInfo) throw new Error("Invalid AC-3 audio stream; could not read sync frame from first packet.");
								if (frameInfo.fscod === 3) throw new Error("Invalid AC-3 audio stream; reserved sample rate code found in first packet.");
								elementaryStream.info.numberOfChannels = AC3_ACMOD_CHANNEL_COUNTS[frameInfo.acmod] + frameInfo.lfeon;
								elementaryStream.info.sampleRate = AC3_SAMPLE_RATES[frameInfo.fscod];
							} else if (elementaryStream.info.codec === "eac3") {
								const frameInfo = parseEac3SyncFrame(context.suppliedPacket.data);
								if (!frameInfo) throw new Error("Invalid E-AC-3 audio stream; could not read sync frame from first packet.");
								const sampleRate = getEac3SampleRate(frameInfo);
								if (sampleRate === null) throw new Error("Invalid E-AC-3 audio stream; reserved sample rate code found in first packet.");
								elementaryStream.info.numberOfChannels = getEac3ChannelCount(frameInfo);
								elementaryStream.info.sampleRate = sampleRate;
							} else if (elementaryStream.info.codec === "dts") {
								const frameInfo = parseDtsFrame(context.suppliedPacket.data);
								if (!frameInfo) throw new Error("Invalid DTS audio stream; could not read frame header from first packet.");
								elementaryStream.info.numberOfChannels = frameInfo.numberOfChannels;
								elementaryStream.info.sampleRate = frameInfo.sampleRate;
								if (frameInfo.core) elementaryStream.info.dtsFormat = frameInfo.hasExtensions ? "dtsh" : "dtsc";
							} else throw new Error("Unhandled.");
							elementaryStream.info.decoderConfig = {
								codec: extractAudioCodecString({
									codec: elementaryStream.info.codec,
									codecDescription: null,
									aacCodecInfo: elementaryStream.info.aacCodecInfo,
									dtsFormat: elementaryStream.info.dtsFormat
								}),
								numberOfChannels: elementaryStream.info.numberOfChannels,
								sampleRate: elementaryStream.info.sampleRate
							};
							elementaryStream.initialized = true;
						}
					}
				}
				if (hasProgramMap && this.elementaryStreams.every((x) => x.initialized)) break;
				currentPos += this.packetStride;
			}
			if (!hasProgramMap) {
				if (!hasProgramAssociationTable) throw new Error("No Program Association Table found in the file.");
				throw new Error("No Program Map Table found in the file.");
			}
			for (const stream of this.elementaryStreams) {
				if (!stream.initialized) continue;
				if (stream.info.type === "video") this.trackBackingEntries.push(new MpegTsVideoTrackBacking(stream));
				else this.trackBackingEntries.push(new MpegTsAudioTrackBacking(stream));
			}
		})();
	}
	async getTrackBackings() {
		await this.readMetadata();
		return this.trackBackingEntries;
	}
	async getMetadataTags() {
		return {};
	}
	async getMimeType() {
		await this.readMetadata();
		return buildMpegTsMimeType(await Promise.all(this.trackBackingEntries.map((x) => x.getDecoderConfig().then((c) => c?.codec ?? null))));
	}
	async readSection(startPos, full, contiguous = false) {
		let endPos = startPos;
		let currentPos = startPos;
		const chunks = [];
		let chunksByteLength = 0;
		let firstPacket = null;
		let mustAddSectionEnd = true;
		let randomAccessIndicator = 0;
		while (true) {
			const packet = await this.readPacket(currentPos);
			currentPos += this.packetStride;
			if (!packet) break;
			if (!firstPacket) {
				if (packet.payloadUnitStartIndicator === 0) break;
				firstPacket = packet;
			} else {
				if (packet.pid !== firstPacket.pid) {
					if (contiguous) break;
					else continue;
				}
				if (packet.payloadUnitStartIndicator === 1) break;
			}
			const hasAdaptationField = !!(packet.adaptationFieldControl & 2);
			const hasPayload = !!(packet.adaptationFieldControl & 1);
			let adaptationFieldLength = 0;
			if (hasAdaptationField) {
				adaptationFieldLength = 1 + packet.body[0];
				if (packet === firstPacket && adaptationFieldLength > 1) randomAccessIndicator = packet.body[1] >> 6 & 1;
			}
			if (hasPayload) {
				if (adaptationFieldLength === 0) {
					chunks.push(packet.body);
					chunksByteLength += packet.body.byteLength;
				} else {
					chunks.push(packet.body.subarray(adaptationFieldLength));
					chunksByteLength += packet.body.byteLength - adaptationFieldLength;
				}
			}
			endPos = currentPos;
			if (!full && chunksByteLength >= 64) {
				mustAddSectionEnd = false;
				break;
			}
			if (binarySearchExact(this.sectionEndPositions, endPos, (x) => x) !== -1) {
				mustAddSectionEnd = false;
				break;
			}
		}
		if (mustAddSectionEnd) {
			const index = binarySearchLessOrEqual(this.sectionEndPositions, endPos, (x) => x);
			this.sectionEndPositions.splice(index + 1, 0, endPos);
		}
		if (!firstPacket) return null;
		let merged;
		if (chunks.length === 1) merged = chunks[0];
		else {
			const totalLength = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
			merged = new Uint8Array(totalLength);
			let offset = 0;
			for (const chunk of chunks) {
				merged.set(chunk, offset);
				offset += chunk.length;
			}
		}
		return {
			startPos,
			endPos: full ? endPos : null,
			pid: firstPacket.pid,
			payload: merged,
			randomAccessIndicator
		};
	}
	async readPacketHeader(pos) {
		let slice = this.reader.requestSlice(pos, 4);
		if (isThenable(slice)) slice = await slice;
		if (!slice) return null;
		if (readU8(slice) !== 71) throw new Error("Invalid TS packet sync byte. Likely an internal bug, please report this file.");
		const nextTwoBytes = readU16Be(slice);
		nextTwoBytes >> 15;
		const payloadUnitStartIndicator = nextTwoBytes >> 14 & 1;
		nextTwoBytes >> 13 & 1;
		const pid = nextTwoBytes & 8191;
		const nextByte = readU8(slice);
		nextByte >> 6;
		const adaptationFieldControl = nextByte >> 4 & 3;
		nextByte & 15;
		return {
			payloadUnitStartIndicator,
			pid,
			adaptationFieldControl
		};
	}
	async readPacket(pos) {
		let slice = this.reader.requestSlice(pos, 188);
		if (isThenable(slice)) slice = await slice;
		if (!slice) return null;
		const bytes = readBytes(slice, 188);
		if (bytes[0] !== 71) throw new Error("Invalid TS packet sync byte. Likely an internal bug, please report this file.");
		const nextTwoBytes = (bytes[1] << 8) + bytes[2];
		nextTwoBytes >> 15;
		const payloadUnitStartIndicator = nextTwoBytes >> 14 & 1;
		nextTwoBytes >> 13 & 1;
		const pid = nextTwoBytes & 8191;
		const nextByte = bytes[3];
		nextByte >> 6;
		const adaptationFieldControl = nextByte >> 4 & 3;
		nextByte & 15;
		return {
			payloadUnitStartIndicator,
			pid,
			adaptationFieldControl,
			body: bytes.subarray(4)
		};
	}
	normalizeTimestamp(timestamp) {
		if (!this.timestampWrapInfo) {
			const tolerance = 60 * TIMESCALE;
			this.timestampWrapInfo = {
				reference: timestamp - tolerance,
				offset: timestamp >= TIMESTAMP_MODULUS - tolerance ? -TIMESTAMP_MODULUS : TIMESTAMP_MODULUS
			};
		}
		const { reference, offset } = this.timestampWrapInfo;
		if (offset < 0 && timestamp >= reference || offset > 0 && timestamp < reference) return timestamp + offset;
		return timestamp;
	}
};
var readPesPacketHeader = (demuxer, section, expectPts) => {
	if (section.payload.byteLength < 3) return null;
	const bitstream = new Bitstream(section.payload);
	if (bitstream.readBits(24) !== 1) return null;
	const streamId = bitstream.readBits(8);
	bitstream.skipBits(16);
	if (streamId === 188 || streamId === 190 || streamId === 191 || streamId === 240 || streamId === 241 || streamId === 255 || streamId === 242 || streamId === 248) return null;
	bitstream.skipBits(8);
	const ptsDtsFlags = bitstream.readBits(2);
	bitstream.skipBits(14);
	let pts = null;
	if (ptsDtsFlags === 2 || ptsDtsFlags === 3) {
		pts = 0;
		bitstream.skipBits(4);
		pts += bitstream.readBits(3) * (1 << 30);
		bitstream.skipBits(1);
		pts += bitstream.readBits(15) * 32768;
		bitstream.skipBits(1);
		pts += bitstream.readBits(15);
		pts = demuxer.normalizeTimestamp(pts);
	} else if (expectPts) throw new Error(MISSING_PTS_ERROR_MESSAGE);
	return {
		sectionStartPos: section.startPos,
		sectionEndPos: section.endPos,
		pts,
		randomAccessIndicator: section.randomAccessIndicator
	};
};
var readPesPacket = (demuxer, section, expectPts) => {
	assert(section.endPos !== null);
	const header = readPesPacketHeader(demuxer, section, expectPts);
	if (!header) return null;
	const bitstream = new Bitstream(section.payload);
	bitstream.skipBits(32);
	const pesPacketLength = bitstream.readBits(16);
	const BYTES_UNTIL_END_OF_PES_PACKET_LENGTH = 6;
	bitstream.skipBits(16);
	const pesHeaderDataLength = bitstream.readBits(8);
	const pesHeaderEndPos = bitstream.pos + 8 * pesHeaderDataLength;
	bitstream.pos = pesHeaderEndPos;
	const bytePos = pesHeaderEndPos / 8;
	assert(Number.isInteger(bytePos));
	const data = section.payload.subarray(bytePos, pesPacketLength > 0 ? BYTES_UNTIL_END_OF_PES_PACKET_LENGTH + pesPacketLength : section.payload.byteLength);
	return {
		...header,
		data
	};
};
var MpegTsTrackBacking = class MpegTsTrackBacking {
	constructor(elementaryStream) {
		this.elementaryStream = elementaryStream;
		this.packetBuffers = /* @__PURE__ */ new WeakMap();
		/** Used for recreating PacketBuffers if necessary. */
		this.packetSectionStarts = /* @__PURE__ */ new WeakMap();
	}
	getId() {
		return this.elementaryStream.pid;
	}
	getNumber() {
		const demuxer = this.elementaryStream.demuxer;
		const trackType = this.elementaryStream.info.type;
		let number = 0;
		for (const backing of demuxer.trackBackingEntries) {
			if (backing.getType() === trackType) number++;
			assert(backing instanceof MpegTsTrackBacking);
			if (backing.elementaryStream === this.elementaryStream) break;
		}
		return number;
	}
	getCodec() {
		throw new Error("Not implemented on base class.");
	}
	getInternalCodecId() {
		return this.elementaryStream.streamType;
	}
	getName() {
		return null;
	}
	getLanguageCode() {
		return "und";
	}
	getDisposition() {
		return {
			...DEFAULT_TRACK_DISPOSITION,
			primary: false
		};
	}
	getTimeResolution() {
		return TIMESCALE;
	}
	isRelativeToUnixEpoch() {
		return false;
	}
	getUnixTimeForTimestamp() {
		return null;
	}
	getPairingMask() {
		return 1n;
	}
	getBitrate() {
		return null;
	}
	getAverageBitrate() {
		return null;
	}
	async getDurationFromMetadata() {
		return null;
	}
	async getLiveRefreshInterval() {
		return null;
	}
	createEncodedPacket(suppliedPacket, duration, options) {
		let packetType;
		if (this.allPacketsAreKeyPackets()) packetType = "key";
		else packetType = suppliedPacket.randomAccessIndicator === 1 ? "key" : "delta";
		return new EncodedPacket(options.metadataOnly ? PLACEHOLDER_DATA : suppliedPacket.data, packetType, suppliedPacket.pts / TIMESCALE, Math.max(duration / TIMESCALE, 0), suppliedPacket.sequenceNumber, suppliedPacket.data.byteLength);
	}
	async getFirstPacket(options) {
		const section = this.elementaryStream.firstSection;
		assert(section);
		const pesPacket = readPesPacket(this.elementaryStream.demuxer, section, true);
		assert(pesPacket);
		const context = new PacketReadingContext(this.elementaryStream, pesPacket);
		const buffer = new PacketBuffer(this, context);
		const result = await buffer.readNext();
		if (!result) return null;
		const packet = this.createEncodedPacket(result.packet, result.duration, options);
		this.packetBuffers.set(packet, buffer);
		this.packetSectionStarts.set(packet, result.packet.sectionStartPos);
		return packet;
	}
	async getNextPacket(packet, options) {
		let buffer = this.packetBuffers.get(packet);
		if (buffer) {
			const result = await buffer.readNext();
			if (!result) return null;
			this.packetBuffers.delete(packet);
			const newPacket = this.createEncodedPacket(result.packet, result.duration, options);
			this.packetBuffers.set(newPacket, buffer);
			this.packetSectionStarts.set(newPacket, result.packet.sectionStartPos);
			return newPacket;
		}
		const sectionStartPos = this.packetSectionStarts.get(packet);
		if (sectionStartPos === void 0) throw new Error("Packet was not created from this track.");
		const demuxer = this.elementaryStream.demuxer;
		const section = await demuxer.readSection(sectionStartPos, true);
		assert(section);
		const pesPacket = readPesPacket(demuxer, section, true);
		assert(pesPacket);
		const context = new PacketReadingContext(this.elementaryStream, pesPacket);
		buffer = new PacketBuffer(this, context);
		const targetSequenceNumber = packet.sequenceNumber;
		while (true) {
			const result = await buffer.readNext();
			if (!result) return null;
			if (result.packet.sequenceNumber > targetSequenceNumber) {
				const newPacket = this.createEncodedPacket(result.packet, result.duration, options);
				this.packetBuffers.set(newPacket, buffer);
				this.packetSectionStarts.set(newPacket, result.packet.sectionStartPos);
				return newPacket;
			}
		}
	}
	async getNextKeyPacket(packet, options) {
		let currentPacket = packet;
		while (true) {
			currentPacket = await this.getNextPacket(currentPacket, options);
			if (!currentPacket) return null;
			if (currentPacket.type === "key") return currentPacket;
		}
	}
	getPacket(timestamp, options) {
		return this.doPacketLookup(timestamp, false, options);
	}
	getKeyPacket(timestamp, options) {
		return this.doPacketLookup(timestamp, true, options);
	}
	/**
	* Searches for the packet with the largest timestamp not larger than `timestamp` in the file, using a combination
	* of chunk-based binary search and linear refinement. The reason the coarse search is done in large chunks is to
	* make it more performant for small files and over high-latency readers such as the network.
	*/
	async doPacketLookup(timestamp, keyframesOnly, options) {
		const searchPts = roundIfAlmostInteger(timestamp * TIMESCALE);
		const demuxer = this.elementaryStream.demuxer;
		const { reader, seekChunkSize } = demuxer;
		const pid = this.elementaryStream.pid;
		const findFirstPesPacketHeaderInChunk = async (startPos, endPos, readSectionInFull) => {
			let currentPos = startPos;
			while (currentPos < endPos) {
				const packetHeader = await demuxer.readPacketHeader(currentPos);
				if (!packetHeader) return null;
				if (packetHeader.pid === pid && packetHeader.payloadUnitStartIndicator === 1) {
					const section = await demuxer.readSection(currentPos, readSectionInFull);
					if (!section) return null;
					const pesPacketHeader = readPesPacketHeader(demuxer, section, false);
					if (pesPacketHeader && pesPacketHeader.pts !== null) return {
						pesPacketHeader,
						section
					};
				}
				currentPos += demuxer.packetStride;
			}
			return null;
		};
		const firstSection = this.elementaryStream.firstSection;
		assert(firstSection);
		const firstPesPacketHeader = readPesPacketHeader(demuxer, firstSection, true);
		assert(firstPesPacketHeader);
		if (searchPts < firstPesPacketHeader.pts) return null;
		let scanStartPos;
		const referencePesPackets = this.elementaryStream.referencePesPackets;
		const referencePointIndex = binarySearchLessOrEqual(referencePesPackets, searchPts, (x) => x.pts);
		const referencePoint = referencePointIndex !== -1 ? referencePesPackets[referencePointIndex] : null;
		if (referencePoint && searchPts - referencePoint.pts < 45e3) scanStartPos = referencePoint.sectionStartPos;
		else {
			let startChunkIndex = 0;
			if (reader.fileSize !== null) {
				const numChunks = Math.ceil(reader.fileSize / seekChunkSize);
				if (numChunks > 1) {
					let low = 0;
					let high = numChunks - 1;
					startChunkIndex = low;
					while (low <= high) {
						const mid = Math.floor((low + high) / 2);
						const chunkStartPos = floorToMultiple(mid * seekChunkSize, demuxer.packetStride) + firstPesPacketHeader.sectionStartPos;
						const result = await findFirstPesPacketHeaderInChunk(chunkStartPos, chunkStartPos + seekChunkSize, false);
						if (!result) {
							high = mid - 1;
							continue;
						}
						if (result.pesPacketHeader.pts <= searchPts) {
							startChunkIndex = mid;
							low = mid + 1;
						} else high = mid - 1;
					}
				}
			}
			scanStartPos = floorToMultiple(startChunkIndex * seekChunkSize, demuxer.packetStride) + firstPesPacketHeader.sectionStartPos;
		}
		let currentPesHeader = (await findFirstPesPacketHeaderInChunk(scanStartPos, reader.fileSize ?? Infinity, false))?.pesPacketHeader ?? null;
		if (!currentPesHeader) currentPesHeader = firstPesPacketHeader;
		const reorderSize = this.getReorderSize();
		const retrieveEncodedPacket = async (sectionStartPos, predicate) => {
			const section = await demuxer.readSection(sectionStartPos, true);
			assert(section);
			const pesPacket = readPesPacket(demuxer, section, true);
			assert(pesPacket);
			const context = new PacketReadingContext(this.elementaryStream, pesPacket);
			const buffer = new PacketBuffer(this, context);
			while (true) {
				if ((last(buffer.presentationOrderPackets)?.pts ?? -Infinity) >= searchPts) break;
				if (!await buffer.readNextPacket()) break;
			}
			const targetIndex = findLastIndex(buffer.presentationOrderPackets, predicate);
			if (targetIndex === -1) return null;
			const targetPacket = buffer.presentationOrderPackets[targetIndex];
			const lastDuration = targetIndex === 0 ? 0 : targetPacket.pts - buffer.presentationOrderPackets[targetIndex - 1].pts;
			while (buffer.decodeOrderPackets[0] !== targetPacket) buffer.decodeOrderPackets.shift();
			buffer.lastDuration = lastDuration;
			const result = await buffer.readNext();
			assert(result);
			const packet = this.createEncodedPacket(result.packet, result.duration, options);
			this.packetBuffers.set(packet, buffer);
			this.packetSectionStarts.set(packet, result.packet.sectionStartPos);
			return packet;
		};
		if (!keyframesOnly || this.allPacketsAreKeyPackets()) {
			outer: while (true) {
				let currentPos = currentPesHeader.sectionStartPos + demuxer.packetStride;
				while (true) {
					const packetHeader = await demuxer.readPacketHeader(currentPos);
					if (!packetHeader) break outer;
					if (packetHeader.pid === pid && packetHeader.payloadUnitStartIndicator === 1) {
						const section = await demuxer.readSection(currentPos, false);
						if (section) {
							const nextPesHeader = readPesPacketHeader(demuxer, section, false);
							if (nextPesHeader && nextPesHeader.pts !== null) {
								if (nextPesHeader.pts > searchPts) break outer;
								currentPesHeader = nextPesHeader;
								maybeInsertReferencePacket(this.elementaryStream, currentPesHeader);
								break;
							}
						}
					}
					currentPos += demuxer.packetStride;
				}
			}
			outer: for (let i = 0; i < reorderSize + 1; i++) {
				let pos = currentPesHeader.sectionStartPos - demuxer.packetStride;
				while (pos >= demuxer.packetOffset) {
					const packetHeader = await demuxer.readPacketHeader(pos);
					if (!packetHeader) break outer;
					if (packetHeader.pid === pid && packetHeader.payloadUnitStartIndicator === 1) {
						const section = await demuxer.readSection(pos, false);
						if (section) {
							const header = readPesPacketHeader(demuxer, section, false);
							if (header && header.pts !== null) {
								currentPesHeader = header;
								break;
							}
						}
					}
					pos -= demuxer.packetStride;
				}
			}
			return retrieveEncodedPacket(currentPesHeader.sectionStartPos, (p) => p.pts <= searchPts);
		} else {
			let currentChunkStartPos = scanStartPos;
			let nextChunkStartPos = null;
			const readSectionsInFull = !this.elementaryStream.canBeTrustedWithKeyPackets;
			while (true) {
				let bestKeyPesHeader = null;
				const isFirstChunk = currentChunkStartPos <= firstPesPacketHeader.sectionStartPos;
				let pesHeader;
				let pesHeaderSection = null;
				if (isFirstChunk) {
					pesHeader = firstPesPacketHeader;
					pesHeaderSection = firstSection;
				} else {
					const result = await findFirstPesPacketHeaderInChunk(currentChunkStartPos, reader.fileSize ?? Infinity, readSectionsInFull);
					pesHeader = result?.pesPacketHeader ?? null;
					pesHeaderSection = result?.section ?? null;
				}
				let passedSearchPts = false;
				let lookaheadCount = 0;
				outer: while (pesHeader) {
					if (nextChunkStartPos !== null && pesHeader.sectionStartPos >= nextChunkStartPos) break;
					if (pesHeader.pts <= searchPts) {
						let isKeyPacket;
						if (this.elementaryStream.canBeTrustedWithKeyPackets) isKeyPacket = pesHeader.randomAccessIndicator === 1;
						else {
							assert(pesHeaderSection);
							const pesPacket = readPesPacket(demuxer, pesHeaderSection, true);
							assert(pesPacket);
							const context = new PacketReadingContext(this.elementaryStream, pesPacket);
							await context.markNextPacket();
							isKeyPacket = context.suppliedPacket?.randomAccessIndicator === 1;
						}
						if (isKeyPacket) bestKeyPesHeader = pesHeader;
					}
					if (pesHeader.pts > searchPts) passedSearchPts = true;
					if (passedSearchPts) {
						lookaheadCount++;
						if (lookaheadCount > reorderSize) break;
					}
					let currentPos = pesHeader.sectionStartPos + demuxer.packetStride;
					while (true) {
						const packetHeader = await demuxer.readPacketHeader(currentPos);
						if (!packetHeader) break outer;
						if (packetHeader.pid === pid && packetHeader.payloadUnitStartIndicator === 1) {
							const section = await demuxer.readSection(currentPos, readSectionsInFull);
							if (section) {
								const nextPesHeader = readPesPacketHeader(demuxer, section, false);
								if (nextPesHeader && nextPesHeader.pts !== null) {
									pesHeader = nextPesHeader;
									pesHeaderSection = section;
									maybeInsertReferencePacket(this.elementaryStream, pesHeader);
									break;
								}
							}
						}
						currentPos += demuxer.packetStride;
					}
				}
				if (bestKeyPesHeader) {
					let startPesHeader = bestKeyPesHeader;
					if (lookaheadCount === 0) outer: for (let i = 0; i < reorderSize; i++) {
						let pos = startPesHeader.sectionStartPos - demuxer.packetStride;
						while (pos >= demuxer.packetOffset) {
							const packetHeader = await demuxer.readPacketHeader(pos);
							if (!packetHeader) break outer;
							if (packetHeader.pid === pid && packetHeader.payloadUnitStartIndicator === 1) {
								const section = await demuxer.readSection(pos, readSectionsInFull);
								if (section) {
									const header = readPesPacketHeader(demuxer, section, false);
									if (header && header.pts !== null) {
										startPesHeader = header;
										break;
									}
								}
							}
							pos -= demuxer.packetStride;
						}
					}
					const encodedPacket = await retrieveEncodedPacket(startPesHeader.sectionStartPos, (p) => p.pts <= searchPts && p.randomAccessIndicator === 1);
					assert(encodedPacket);
					return encodedPacket;
				}
				if (isFirstChunk) return null;
				nextChunkStartPos = currentChunkStartPos;
				currentChunkStartPos = Math.max(floorToMultiple(currentChunkStartPos - firstPesPacketHeader.sectionStartPos - seekChunkSize, demuxer.packetStride) + firstPesPacketHeader.sectionStartPos, firstPesPacketHeader.sectionStartPos);
			}
		}
	}
};
var MpegTsVideoTrackBacking = class extends MpegTsTrackBacking {
	getType() {
		return "video";
	}
	getCodec() {
		return this.elementaryStream.info.codec;
	}
	getCodedWidth() {
		return this.elementaryStream.info.width;
	}
	getCodedHeight() {
		return this.elementaryStream.info.height;
	}
	getSquarePixelWidth() {
		return this.elementaryStream.info.squarePixelWidth;
	}
	getSquarePixelHeight() {
		return this.elementaryStream.info.squarePixelHeight;
	}
	getTransformationMatrix() {
		return [...IDENTITY_MATRIX];
	}
	async getColorSpace() {
		return this.elementaryStream.info.colorSpace;
	}
	async canBeTransparent() {
		return false;
	}
	async getDecoderConfig() {
		assert(this.elementaryStream.info.decoderConfig);
		return this.elementaryStream.info.decoderConfig;
	}
	allPacketsAreKeyPackets() {
		return false;
	}
	getReorderSize() {
		return this.elementaryStream.info.reorderSize;
	}
};
var MpegTsAudioTrackBacking = class extends MpegTsTrackBacking {
	getType() {
		return "audio";
	}
	getCodec() {
		return this.elementaryStream.info.codec;
	}
	getNumberOfChannels() {
		return this.elementaryStream.info.numberOfChannels;
	}
	getSampleRate() {
		return this.elementaryStream.info.sampleRate;
	}
	async getDecoderConfig() {
		assert(this.elementaryStream.info.decoderConfig);
		return this.elementaryStream.info.decoderConfig;
	}
	allPacketsAreKeyPackets() {
		return true;
	}
	getReorderSize() {
		return 0;
	}
};
var maybeInsertReferencePacket = (elementaryStream, pesPacketHeader) => {
	const referencePesPackets = elementaryStream.referencePesPackets;
	const index = binarySearchLessOrEqual(referencePesPackets, pesPacketHeader.sectionStartPos, (x) => x.sectionStartPos);
	if (index >= 0) {
		const entry = referencePesPackets[index];
		if (pesPacketHeader.pts <= entry.pts) return false;
		const minByteDistance = elementaryStream.demuxer.minReferencePointByteDistance;
		if (pesPacketHeader.sectionStartPos - entry.sectionStartPos < minByteDistance) return false;
		if (index < referencePesPackets.length - 1) {
			const nextEntry = referencePesPackets[index + 1];
			if (nextEntry.pts < pesPacketHeader.pts) return false;
			if (nextEntry.sectionStartPos - pesPacketHeader.sectionStartPos < minByteDistance) return false;
		}
	}
	referencePesPackets.splice(index + 1, 0, pesPacketHeader);
	return true;
};
/** Stateful context used to extract exact encoded packets from the underlying data stream. */
var PacketReadingContext = class {
	constructor(elementaryStream, startingPesPacket) {
		this.currentPos = 0;
		this.pesPackets = [];
		this.currentPesPacketIndex = 0;
		this.currentPesPacketPos = 0;
		this.endPos = 0;
		this.lastSuppliedPesPacket = null;
		this.nextPts = null;
		this.suppliedPacket = null;
		this.elementaryStream = elementaryStream;
		this.pid = elementaryStream.pid;
		this.demuxer = elementaryStream.demuxer;
		this.startingPesPacket = startingPesPacket;
	}
	ensureBuffered(length) {
		const remaining = this.endPos - this.currentPos;
		if (remaining >= length) return length;
		return this.bufferData(length - remaining).then(() => Math.min(this.endPos - this.currentPos, length));
	}
	getCurrentPesPacket() {
		const packet = this.pesPackets[this.currentPesPacketIndex];
		assert(packet);
		return packet;
	}
	async bufferData(length) {
		const targetEndPos = this.endPos + length;
		while (this.endPos < targetEndPos) {
			let pesPacket;
			if (this.pesPackets.length === 0) pesPacket = this.startingPesPacket;
			else {
				let currentPos = last(this.pesPackets).sectionEndPos;
				assert(currentPos !== null);
				while (true) {
					const packetHeader = await this.demuxer.readPacketHeader(currentPos);
					if (!packetHeader) return;
					if (packetHeader.pid === this.pid) {
						const nextSection = await this.demuxer.readSection(currentPos, true);
						if (!nextSection) return;
						const nextPesPacket = readPesPacket(this.demuxer, nextSection, false);
						if (nextPesPacket) {
							pesPacket = nextPesPacket;
							break;
						}
					}
					currentPos += this.demuxer.packetStride;
				}
			}
			this.pesPackets.push(pesPacket);
			this.endPos += pesPacket.data.byteLength;
		}
	}
	readBytes(length) {
		const currentPesPacket = this.getCurrentPesPacket();
		const relativeStartOffset = this.currentPos - this.currentPesPacketPos;
		const relativeEndOffset = relativeStartOffset + length;
		this.currentPos += length;
		if (relativeEndOffset <= currentPesPacket.data.byteLength) return currentPesPacket.data.subarray(relativeStartOffset, relativeEndOffset);
		const result = new Uint8Array(length);
		result.set(currentPesPacket.data.subarray(relativeStartOffset));
		let offset = currentPesPacket.data.byteLength - relativeStartOffset;
		while (true) {
			this.advanceCurrentPacket();
			const currentPesPacket = this.getCurrentPesPacket();
			const relativeEndOffset = length - offset;
			if (relativeEndOffset <= currentPesPacket.data.byteLength) {
				result.set(currentPesPacket.data.subarray(0, relativeEndOffset), offset);
				break;
			}
			result.set(currentPesPacket.data, offset);
			offset += currentPesPacket.data.byteLength;
		}
		return result;
	}
	readU8() {
		let currentPesPacket = this.getCurrentPesPacket();
		const relativeOffset = this.currentPos - this.currentPesPacketPos;
		this.currentPos++;
		if (relativeOffset < currentPesPacket.data.byteLength) return currentPesPacket.data[relativeOffset];
		this.advanceCurrentPacket();
		currentPesPacket = this.getCurrentPesPacket();
		return currentPesPacket.data[0];
	}
	seekTo(pos) {
		if (pos === this.currentPos) return;
		if (pos < this.currentPos) while (pos < this.currentPesPacketPos) {
			this.currentPesPacketIndex--;
			const currentPacket = this.getCurrentPesPacket();
			this.currentPesPacketPos -= currentPacket.data.byteLength;
		}
		else while (true) {
			const currentPesPacket = this.getCurrentPesPacket();
			if (pos < this.currentPesPacketPos + currentPesPacket.data.byteLength) break;
			this.currentPesPacketPos += currentPesPacket.data.byteLength;
			this.currentPesPacketIndex++;
		}
		this.currentPos = pos;
	}
	skip(n) {
		this.seekTo(this.currentPos + n);
	}
	advanceCurrentPacket() {
		this.currentPesPacketPos += this.getCurrentPesPacket().data.byteLength;
		this.currentPesPacketIndex++;
	}
	async markNextPacket() {
		assert(!this.suppliedPacket);
		const elementaryStream = this.elementaryStream;
		if (elementaryStream.info.type === "video") {
			const codec = elementaryStream.info.codec;
			const CHUNK_SIZE = 1024;
			if (codec !== "avc" && codec !== "hevc") throw new Error("Unhandled.");
			const nalHeaderSize = codec === "avc" ? 1 : 2;
			let packetStartPos = null;
			let frameStartFound = false;
			let lastFirstMacroblockInSlice = 0;
			while (true) {
				let remaining = this.ensureBuffered(CHUNK_SIZE);
				if (isThenable(remaining)) remaining = await remaining;
				if (remaining === 0) break;
				const chunkStartPos = this.currentPos;
				const chunk = this.readBytes(remaining);
				const length = chunk.byteLength;
				let i = 0;
				while (i < length) {
					const zeroIndex = chunk.indexOf(0, i);
					if (zeroIndex === -1 || zeroIndex >= length) break;
					i = zeroIndex;
					const posBeforeZero = chunkStartPos + i;
					if (i + 3 >= length) {
						this.seekTo(posBeforeZero);
						break;
					}
					const b1 = chunk[i + 1];
					const b2 = chunk[i + 2];
					const b3 = chunk[i + 3];
					let startCodeLength = 0;
					if (b1 === 0 && b2 === 0 && b3 === 1) startCodeLength = 4;
					else if (b1 === 0 && b2 === 1) startCodeLength = 3;
					if (startCodeLength === 0) {
						i++;
						continue;
					}
					const startCodePos = posBeforeZero;
					packetStartPos ??= startCodePos;
					const nalHeaderStart = i + startCodeLength;
					const payloadStart = nalHeaderStart + nalHeaderSize;
					const AVC_SLICE_HEADER_PEEK_SIZE = 6;
					if (payloadStart + (codec === "avc" ? AVC_SLICE_HEADER_PEEK_SIZE : 1) > length) {
						this.seekTo(posBeforeZero);
						break;
					}
					const headerByte0 = chunk[nalHeaderStart];
					let nalUnitType;
					let isSlice;
					let isAccessUnitStart;
					if (codec === "avc") {
						nalUnitType = extractNalUnitTypeForAvc(headerByte0);
						isSlice = nalUnitType === AvcNalUnitType.NON_IDR_SLICE || nalUnitType === AvcNalUnitType.SLICE_DPA || nalUnitType === AvcNalUnitType.IDR;
						isAccessUnitStart = nalUnitType === AvcNalUnitType.SEI || nalUnitType === AvcNalUnitType.SPS || nalUnitType === AvcNalUnitType.PPS || nalUnitType === AvcNalUnitType.AUD;
					} else {
						nalUnitType = extractNalUnitTypeForHevc(headerByte0);
						if (((headerByte0 & 1) << 5 | chunk[nalHeaderStart + 1] >> 3) > 0) {
							i += startCodeLength;
							continue;
						}
						isSlice = nalUnitType <= HevcNalUnitType.RASL_R || nalUnitType >= HevcNalUnitType.BLA_W_LP && nalUnitType <= 21;
						isAccessUnitStart = nalUnitType >= HevcNalUnitType.VPS_NUT && nalUnitType <= 37 || nalUnitType === HevcNalUnitType.PREFIX_SEI_NUT || nalUnitType >= 41 && nalUnitType <= 44 || nalUnitType >= 48 && nalUnitType <= 55;
					}
					let isFrameBoundary = false;
					if (isSlice) {
						let startsNewPicture;
						if (codec === "avc") {
							const headerBytes = chunk.subarray(payloadStart, payloadStart + AVC_SLICE_HEADER_PEEK_SIZE);
							const firstMacroblockInSlice = readExpGolomb(new Bitstream(headerBytes));
							startsNewPicture = !frameStartFound || firstMacroblockInSlice <= lastFirstMacroblockInSlice;
							lastFirstMacroblockInSlice = firstMacroblockInSlice;
						} else startsNewPicture = chunk[payloadStart] >> 7 === 1;
						if (startsNewPicture) {
							if (frameStartFound) isFrameBoundary = true;
							else frameStartFound = true;
						}
					} else if (isAccessUnitStart && frameStartFound) isFrameBoundary = true;
					if (isFrameBoundary) {
						const packetLength = startCodePos - packetStartPos;
						this.seekTo(packetStartPos);
						return this.supplyPacket(packetLength, 0);
					}
					i += startCodeLength;
				}
				if (remaining < CHUNK_SIZE) break;
			}
			if (packetStartPos !== null && this.endPos > packetStartPos) {
				const packetLength = this.endPos - packetStartPos;
				this.seekTo(packetStartPos);
				return this.supplyPacket(packetLength, 0);
			}
		} else {
			const codec = elementaryStream.info.codec;
			const CHUNK_SIZE = 128;
			while (true) {
				let remaining = this.ensureBuffered(CHUNK_SIZE);
				if (isThenable(remaining)) remaining = await remaining;
				const startPos = this.currentPos;
				while (this.currentPos - startPos < remaining) {
					const byte = this.readU8();
					if (codec === "aac") {
						if (byte !== 255) continue;
						this.skip(-1);
						const possibleHeaderStartPos = this.currentPos;
						let remaining = this.ensureBuffered(9);
						if (isThenable(remaining)) remaining = await remaining;
						if (remaining < 9) return;
						const headerBytes = this.readBytes(9);
						const header = readAdtsFrameHeader(FileSlice.tempFromBytes(headerBytes));
						if (header) {
							this.seekTo(possibleHeaderStartPos);
							let remaining = this.ensureBuffered(header.frameLength);
							if (isThenable(remaining)) remaining = await remaining;
							return this.supplyPacket(remaining, Math.round(SAMPLES_PER_AAC_FRAME * TIMESCALE / elementaryStream.info.sampleRate));
						} else this.seekTo(possibleHeaderStartPos + 1);
					} else if (codec === "mp3") {
						if (byte !== 255) continue;
						this.skip(-1);
						const possibleHeaderStartPos = this.currentPos;
						let remaining = this.ensureBuffered(4);
						if (isThenable(remaining)) remaining = await remaining;
						if (remaining < 4) return;
						const headerBytes = this.readBytes(4);
						const result = readMp3FrameHeader(toDataView(headerBytes).getUint32(0), null);
						if (result.header) {
							this.seekTo(possibleHeaderStartPos);
							let remaining = this.ensureBuffered(result.header.totalSize);
							if (isThenable(remaining)) remaining = await remaining;
							const duration = result.header.audioSamplesInFrame * TIMESCALE / elementaryStream.info.sampleRate;
							return this.supplyPacket(remaining, Math.round(duration));
						} else this.seekTo(possibleHeaderStartPos + 1);
					} else if (codec === "ac3") {
						if (byte !== 11) continue;
						this.skip(-1);
						const possibleSyncPos = this.currentPos;
						let remaining = this.ensureBuffered(5);
						if (isThenable(remaining)) remaining = await remaining;
						if (remaining < 5) return;
						const headerBytes = this.readBytes(5);
						if (headerBytes[0] !== 11 || headerBytes[1] !== 119) {
							this.seekTo(possibleSyncPos + 1);
							continue;
						}
						const fscod = headerBytes[4] >> 6;
						const frmsizecod = headerBytes[4] & 63;
						if (fscod === 3 || frmsizecod > 37) {
							this.seekTo(possibleSyncPos + 1);
							continue;
						}
						const frameSize = AC3_FRAME_SIZES[3 * frmsizecod + fscod];
						assert(frameSize !== void 0);
						this.seekTo(possibleSyncPos);
						remaining = this.ensureBuffered(frameSize);
						if (isThenable(remaining)) remaining = await remaining;
						const duration = Math.round(AC3_SAMPLES_PER_FRAME * TIMESCALE / elementaryStream.info.sampleRate);
						return this.supplyPacket(remaining, duration);
					} else if (codec === "eac3") {
						if (byte !== 11) continue;
						this.skip(-1);
						const possibleSyncPos = this.currentPos;
						let remaining = this.ensureBuffered(5);
						if (isThenable(remaining)) remaining = await remaining;
						if (remaining < 5) return;
						const headerBytes = this.readBytes(5);
						if (headerBytes[0] !== 11 || headerBytes[1] !== 119) {
							this.seekTo(possibleSyncPos + 1);
							continue;
						}
						const frameSize = (((headerBytes[2] & 7) << 8 | headerBytes[3]) + 1) * 2;
						const numblkscod = headerBytes[4] >> 6 === 3 ? 3 : headerBytes[4] >> 4 & 3;
						const numblks = EAC3_NUMBLKS_TABLE[numblkscod];
						this.seekTo(possibleSyncPos);
						remaining = this.ensureBuffered(frameSize);
						if (isThenable(remaining)) remaining = await remaining;
						const samplesPerFrame = numblks * 256;
						const duration = Math.round(samplesPerFrame * TIMESCALE / elementaryStream.info.sampleRate);
						return this.supplyPacket(remaining, duration);
					} else if (codec === "dts") {
						if (byte !== 127 && byte !== 100) continue;
						this.skip(-1);
						const possibleSyncPos = this.currentPos;
						let remaining = this.ensureBuffered(18);
						if (isThenable(remaining)) remaining = await remaining;
						if (remaining < 18) return;
						const headerBytes = this.readBytes(18);
						const core = parseDtsCoreFrameHeader(headerBytes);
						let leadingExss = core ? null : parseDtsExssHeader(headerBytes);
						if (!core && !leadingExss) {
							this.seekTo(possibleSyncPos + 1);
							continue;
						}
						if (leadingExss && !leadingExss.asset) {
							this.seekTo(possibleSyncPos);
							const headerBound = Math.min(leadingExss.frameSize, DTS_EXSS_MAX_HEADER_SIZE);
							let remaining = this.ensureBuffered(headerBound);
							if (isThenable(remaining)) remaining = await remaining;
							leadingExss = parseDtsExssHeader(this.readBytes(remaining)) ?? leadingExss;
						}
						let frameSize = core ? core.frameSize : leadingExss.frameSize;
						if (core) {
							let nextSubstreamPos = Math.ceil(core.frameSize / 4) * 4;
							while (true) {
								this.seekTo(possibleSyncPos);
								const neededBytes = nextSubstreamPos + 10;
								let remaining = this.ensureBuffered(neededBytes);
								if (isThenable(remaining)) remaining = await remaining;
								if (remaining < neededBytes) break;
								this.seekTo(possibleSyncPos + nextSubstreamPos);
								const exss = parseDtsExssHeader(this.readBytes(10));
								if (!exss) break;
								nextSubstreamPos += exss.frameSize;
								frameSize = nextSubstreamPos;
							}
						}
						const sampleCount = core?.sampleCount ?? leadingExss.asset?.sampleCount;
						if (sampleCount === void 0) {
							this.seekTo(possibleSyncPos + 1);
							continue;
						}
						this.seekTo(possibleSyncPos);
						remaining = this.ensureBuffered(frameSize);
						if (isThenable(remaining)) remaining = await remaining;
						const duration = Math.round(sampleCount * TIMESCALE / elementaryStream.info.sampleRate);
						return this.supplyPacket(remaining, duration);
					} else throw new Error("Unhandled.");
				}
				if (remaining < CHUNK_SIZE) break;
			}
		}
	}
	/** Supplies the context with a new encoded packet, beginning at the current position. */
	supplyPacket(packetLength, intrinsicDuration) {
		const currentPesPacket = this.getCurrentPesPacket();
		let pts;
		if (this.lastSuppliedPesPacket === currentPesPacket) {
			assert(this.nextPts !== null);
			pts = this.nextPts;
		} else {
			if (currentPesPacket.pts === null) throw new Error(MISSING_PTS_ERROR_MESSAGE);
			pts = currentPesPacket.pts;
			maybeInsertReferencePacket(this.elementaryStream, currentPesPacket);
		}
		this.lastSuppliedPesPacket = currentPesPacket;
		this.nextPts = pts + intrinsicDuration;
		const sectionStartPos = currentPesPacket.sectionStartPos;
		const sequenceNumber = sectionStartPos + (this.currentPos - this.currentPesPacketPos);
		const data = this.readBytes(packetLength);
		let randomAccessIndicator = currentPesPacket.randomAccessIndicator;
		if (randomAccessIndicator === 0 && !this.elementaryStream.canBeTrustedWithKeyPackets) {
			if (this.elementaryStream.info.type === "audio") randomAccessIndicator = 1;
			else if (this.elementaryStream.info.decoderConfig) {
				const isKey = determineVideoPacketType(this.elementaryStream.info.codec, this.elementaryStream.info.decoderConfig, data) === "key";
				randomAccessIndicator = Number(isKey);
			}
		}
		this.suppliedPacket = {
			pts,
			data,
			sequenceNumber,
			sectionStartPos,
			randomAccessIndicator
		};
		this.pesPackets.splice(0, this.currentPesPacketIndex);
		this.currentPesPacketIndex = 0;
	}
};
/**
* A buffer that simulates decoder frame reordering to compute packet durations. Packets arrive in decode order but
* durations are based on presentation order.
*/
var PacketBuffer = class {
	constructor(backing, context) {
		this.decodeOrderPackets = [];
		this.reorderBuffer = [];
		this.presentationOrderPackets = [];
		this.reachedEnd = false;
		this.lastDuration = 0;
		this.backing = backing;
		this.context = context;
		this.reorderSize = backing.getReorderSize();
		assert(this.reorderSize >= 0);
	}
	async readNext() {
		if (this.decodeOrderPackets.length === 0) {
			if (!await this.readNextPacket()) return null;
		}
		await this.ensureCurrentPacketHasNext();
		const packet = this.decodeOrderPackets[0];
		const presentationIndex = this.presentationOrderPackets.indexOf(packet);
		assert(presentationIndex !== -1);
		let duration;
		if (presentationIndex === this.presentationOrderPackets.length - 1) duration = this.lastDuration;
		else {
			duration = this.presentationOrderPackets[presentationIndex + 1].pts - packet.pts;
			this.lastDuration = duration;
		}
		this.decodeOrderPackets.shift();
		while (this.presentationOrderPackets.length > 0) {
			const first = this.presentationOrderPackets[0];
			if (this.decodeOrderPackets.includes(first)) break;
			this.presentationOrderPackets.shift();
		}
		return {
			packet,
			duration
		};
	}
	async readNextPacket() {
		if (this.reachedEnd) return false;
		let suppliedPacket;
		if (this.context.suppliedPacket) suppliedPacket = this.context.suppliedPacket;
		else {
			await this.context.markNextPacket();
			suppliedPacket = this.context.suppliedPacket;
		}
		this.context.suppliedPacket = null;
		if (!suppliedPacket) {
			this.reachedEnd = true;
			this.flushReorderBuffer();
			return false;
		}
		this.decodeOrderPackets.push(suppliedPacket);
		this.processPacketThroughReorderBuffer(suppliedPacket);
		return true;
	}
	async ensureCurrentPacketHasNext() {
		const current = this.decodeOrderPackets[0];
		assert(current);
		while (true) {
			const presentationIndex = this.presentationOrderPackets.indexOf(current);
			if (presentationIndex !== -1 && presentationIndex <= this.presentationOrderPackets.length - 2) break;
			if (!await this.readNextPacket()) break;
		}
	}
	processPacketThroughReorderBuffer(packet) {
		this.reorderBuffer.push(packet);
		if (this.reorderBuffer.length > this.reorderSize) {
			let minIndex = 0;
			for (let i = 1; i < this.reorderBuffer.length; i++) if (this.reorderBuffer[i].pts < this.reorderBuffer[minIndex].pts) minIndex = i;
			const packet = this.reorderBuffer[minIndex];
			this.presentationOrderPackets.push(packet);
			this.reorderBuffer.splice(minIndex, 1);
		}
	}
	flushReorderBuffer() {
		this.reorderBuffer.sort((a, b) => a.pts - b.pts);
		this.presentationOrderPackets.push(...this.reorderBuffer);
		this.reorderBuffer.length = 0;
	}
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/hls/hls-misc.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var HLS_MIME_TYPE = "application/vnd.apple.mpegurl";
var TAG_STREAM_INF = "#EXT-X-STREAM-INF:";
var TAG_I_FRAME_STREAM_INF = "#EXT-X-I-FRAME-STREAM-INF:";
var TAG_MEDIA = "#EXT-X-MEDIA:";
var TAG_DEFINE = "#EXT-X-DEFINE:";
var TAG_EXTINF = "#EXTINF:";
var TAG_MAP = "#EXT-X-MAP:";
var TAG_KEY = "#EXT-X-KEY:";
var TAG_MEDIA_SEQUENCE = "#EXT-X-MEDIA-SEQUENCE:";
var TAG_BYTERANGE = "#EXT-X-BYTERANGE:";
var TAG_PROGRAM_DATE_TIME = "#EXT-X-PROGRAM-DATE-TIME:";
var TAG_TARGETDURATION = "#EXT-X-TARGETDURATION:";
var canIgnoreLine = (line) => line.length === 0 || line.startsWith("#") && !line.startsWith("#EXT");
var AttributeList = class {
	constructor(str, variables) {
		this._attributes = {};
		let key = "";
		let value = "";
		let inValue = false;
		let inQuotes = false;
		let quotedValue = false;
		const flushAttribute = () => {
			if (!key) return;
			const attributeName = key.trim().toLowerCase();
			if (Object.prototype.hasOwnProperty.call(this._attributes, attributeName)) Logging._warn(`Duplicate AttributeName "${attributeName}"; using last value`);
			const shouldSubstitute = quotedValue || value.startsWith("0x") || value.startsWith("0X");
			this._attributes[attributeName] = shouldSubstitute && variables ? variables.substitute(value) : value;
			key = "";
			value = "";
			inValue = false;
			quotedValue = false;
		};
		for (let i = 0; i < str.length; i++) {
			const char = str[i];
			if (char === "\"") {
				if (inValue && !inQuotes && value.length === 0) quotedValue = true;
				inQuotes = !inQuotes;
			} else if (char === "=" && !inValue && !inQuotes) inValue = true;
			else if (char === "," && !inQuotes) flushAttribute();
			else if (inValue) value += char;
			else key += char;
		}
		if (inQuotes) throw new Error("Invalid M3U8 file; unterminated quoted-string AttributeValue.");
		flushAttribute();
	}
	get(name) {
		return this._attributes[name.toLowerCase()] ?? null;
	}
	getAsNumber(name) {
		const value = this.get(name);
		if (value === null) return null;
		const num = Number(value);
		return Number.isFinite(num) ? num : null;
	}
	merge(other) {
		Object.assign(this._attributes, other._attributes);
	}
};
var VARIABLE_NAME_PATTERN = /^[A-Za-z0-9_-]+$/;
var VARIABLE_REFERENCE_PATTERN = /\{\$([A-Za-z0-9_-]+)\}/g;
var HlsPlaylistVariables = class {
	constructor(playlistPath, importedVariables) {
		this.playlistPath = playlistPath;
		this.importedVariables = importedVariables;
		this.variables = /* @__PURE__ */ new Map();
	}
	define(str) {
		const attributes = new AttributeList(str, this);
		const name = attributes.get("name");
		const importedName = attributes.get("import");
		const queryParameterName = attributes.get("queryparam");
		if ([
			name,
			importedName,
			queryParameterName
		].filter((value) => value !== null).length !== 1) throw new Error("Invalid #EXT-X-DEFINE tag; exactly one of NAME, IMPORT, or QUERYPARAM must be present.");
		if (name !== null) {
			const value = attributes.get("value");
			if (value === null) throw new Error("Invalid #EXT-X-DEFINE tag; NAME requires VALUE.");
			this.set(name, value);
		} else if (importedName !== null) {
			const value = this.importedVariables?.get(importedName);
			if (value === void 0) throw new Error(`Invalid #EXT-X-DEFINE tag; cannot import undefined variable "${importedName}".`);
			this.set(importedName, value);
		} else if (queryParameterName !== null) {
			const value = getQueryParameter(this.playlistPath, queryParameterName);
			if (value === null) throw new Error(`Invalid #EXT-X-DEFINE tag; query parameter "${queryParameterName}" is missing.`);
			this.set(queryParameterName, value);
		}
	}
	substitute(value) {
		return value.replaceAll(VARIABLE_REFERENCE_PATTERN, (_reference, name) => {
			const replacement = this.variables.get(name);
			if (replacement === void 0) throw new Error(`Invalid M3U8 file; variable "${name}" is referenced before being defined.`);
			return replacement;
		});
	}
	get(name) {
		return this.variables.get(name);
	}
	set(name, value) {
		if (!VARIABLE_NAME_PATTERN.test(name)) throw new Error(`Invalid #EXT-X-DEFINE tag; invalid variable name "${name}".`);
		if (this.variables.has(name)) throw new Error(`Invalid #EXT-X-DEFINE tag; variable "${name}" is already defined.`);
		this.variables.set(name, value);
	}
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/segmented-input.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var SegmentedInput = class {
	constructor(input, path, trackDeclarations) {
		this.nextInputCacheAge = 0;
		this.inputCache = [];
		this.trackBackingsPromise = null;
		this.firstSegment = null;
		this.firstSegmentFirstTimestamps = /* @__PURE__ */ new WeakMap();
		this.firstTimestampCache = /* @__PURE__ */ new WeakMap();
		this.input = input;
		this.path = path;
		this.trackDeclarations = trackDeclarations;
	}
	async getDurationFromMetadata(options) {
		const lastSegment = await this.getSegmentAt(Infinity, { skipLiveWait: options.skipLiveWait });
		if (!lastSegment) return null;
		return lastSegment.timestamp + lastSegment.duration;
	}
	async getUnixTimeForTimestamp(timestamp) {
		let segment = await this.getSegmentAt(timestamp, {});
		segment ??= await this.getFirstSegment({});
		if (!segment || segment.unixEpochTimestamp === null) return null;
		const elapsed = timestamp - segment.timestamp;
		return segment.unixEpochTimestamp + elapsed;
	}
	async getTrackBackings() {
		return this.trackBackingsPromise ??= (async () => {
			const backings = [];
			if (this.trackDeclarations) {
				for (const decl of this.trackDeclarations) if (decl.type === "video") {
					const number = arrayCount(backings, (x) => x.getType() === "video") + 1;
					backings.push(new SegmentedInputInputVideoTrackBacking(this, decl, number));
				} else if (decl.type === "audio") {
					const number = arrayCount(backings, (x) => x.getType() === "audio") + 1;
					backings.push(new SegmentedInputInputAudioTrackBacking(this, decl, number));
				}
			} else {
				this.firstSegment = await this.getFirstSegment({});
				if (!this.firstSegment) return [];
				const inputTracks = await this.getInputForSegment(this.firstSegment).getTracks();
				for (const track of inputTracks) if (track.type === "video") {
					const number = arrayCount(backings, (x) => x.getType() === "video") + 1;
					backings.push(new SegmentedInputInputVideoTrackBacking(this, {
						id: backings.length + 1,
						type: "video"
					}, number));
				} else if (track.type === "audio") {
					const number = arrayCount(backings, (x) => x.getType() === "audio") + 1;
					backings.push(new SegmentedInputInputAudioTrackBacking(this, {
						id: backings.length + 1,
						type: "audio"
					}, number));
				}
			}
			return backings;
		})();
	}
	async getFirstTimestampForInput(input) {
		const existing = this.firstTimestampCache.get(input);
		if (existing !== void 0) return existing;
		const firstTimestamp = await input.getFirstTimestamp();
		this.firstTimestampCache.set(input, firstTimestamp);
		return firstTimestamp;
	}
	async getMediaOffset(segment, input) {
		const firstSegment = segment.firstSegment ?? segment;
		let firstSegmentFirstTimestamp;
		if (this.firstSegmentFirstTimestamps.has(firstSegment)) firstSegmentFirstTimestamp = this.firstSegmentFirstTimestamps.get(firstSegment);
		else {
			const firstInput = this.getInputForSegment(firstSegment);
			firstSegmentFirstTimestamp = await this.getFirstTimestampForInput(firstInput);
			this.firstSegmentFirstTimestamps.set(firstSegment, firstSegmentFirstTimestamp);
		}
		if (firstSegment === segment) return firstSegment.timestamp - firstSegmentFirstTimestamp;
		const segmentFirstTimestamp = await this.getFirstTimestampForInput(input);
		const segmentElapsed = segment.timestamp - firstSegment.timestamp;
		const difference = segmentFirstTimestamp - firstSegmentFirstTimestamp - segmentElapsed;
		if (Math.abs(difference) <= Math.min(.25, segmentElapsed)) return firstSegment.timestamp - firstSegmentFirstTimestamp;
		else return segment.timestamp - segmentFirstTimestamp;
	}
	dispose() {
		for (const entry of this.inputCache) entry.input.dispose();
		this.inputCache.length = 0;
	}
};
var SegmentedInputInputTrackBacking = class {
	constructor(segmentedInput, decl, number) {
		this.packetInfos = /* @__PURE__ */ new WeakMap();
		this.hydrationPromise = null;
		this.firstInputTrack = null;
		this.firstSegment = null;
		this.segmentedInput = segmentedInput;
		this.decl = decl;
		this.number = number;
	}
	hydrate() {
		return this.hydrationPromise ??= (async () => {
			this.segmentedInput.firstSegment ??= await this.segmentedInput.getFirstSegment({});
			if (!this.segmentedInput.firstSegment) throw new Error("Missing first segment, can't retrieve track.");
			let currentSegment = this.segmentedInput.firstSegment;
			let track = null;
			while (currentSegment) {
				track = (await this.segmentedInput.getInputForSegment(currentSegment).getTracks()).find((x) => x.type === this.decl.type && x.number === this.number) ?? null;
				if (track) break;
				currentSegment = await this.segmentedInput.getNextSegment(currentSegment, {});
			}
			if (!track) throw new Error("No matching track found in underlying media data.");
			this.firstInputTrack = track;
			this.firstSegment = currentSegment;
		})();
	}
	getId() {
		return this.decl.id;
	}
	getType() {
		return this.decl.type;
	}
	getNumber() {
		return this.number;
	}
	/** If the backing track is already present, delegate synchronously; otherwise, hydrate first. */
	delegate(fn) {
		if (this.firstInputTrack) return fn();
		return this.hydrate().then(fn);
	}
	async getDecoderConfig() {
		return this.delegate(() => this.firstInputTrack._backing.getDecoderConfig());
	}
	getHasOnlyKeyPackets() {
		return this.delegate(() => this.firstInputTrack._backing.getHasOnlyKeyPackets?.() ?? null);
	}
	getPairingMask() {
		return 1n;
	}
	getCodec() {
		return this.delegate(() => this.firstInputTrack._backing.getCodec());
	}
	getInternalCodecId() {
		return this.delegate(() => this.firstInputTrack._backing.getInternalCodecId());
	}
	getDisposition() {
		return this.delegate(() => this.firstInputTrack._backing.getDisposition());
	}
	getLanguageCode() {
		return this.delegate(() => this.firstInputTrack._backing.getLanguageCode());
	}
	getName() {
		return this.delegate(() => this.firstInputTrack._backing.getName());
	}
	getTimeResolution() {
		return this.delegate(() => this.firstInputTrack._backing.getTimeResolution());
	}
	async isRelativeToUnixEpoch() {
		await this.hydrate();
		assert(this.segmentedInput.firstSegment);
		return this.segmentedInput.firstSegment.unixEpochTimestamp === this.segmentedInput.firstSegment.timestamp;
	}
	getUnixTimeForTimestamp(timestamp) {
		return this.segmentedInput.getUnixTimeForTimestamp(timestamp);
	}
	getBitrate() {
		return this.delegate(() => this.firstInputTrack._backing.getBitrate());
	}
	getAverageBitrate() {
		return this.delegate(() => this.firstInputTrack._backing.getAverageBitrate());
	}
	getDurationFromMetadata(options) {
		return this.segmentedInput.getDurationFromMetadata(options);
	}
	getLiveRefreshInterval() {
		return this.segmentedInput.getLiveRefreshInterval();
	}
	async createAdjustedPacket(packet, segment, track) {
		assert(packet.sequenceNumber >= 0);
		assert(this.segmentedInput.firstSegment);
		const mediaOffset = await this.segmentedInput.getMediaOffset(segment, track.input);
		const segmentTimestampRelativeToFirst = segment.timestamp - this.segmentedInput.firstSegment.timestamp;
		const modified = packet.clone({
			timestamp: roundToDivisor(packet.timestamp + mediaOffset, await track.getTimeResolution()),
			sequenceNumber: Math.floor(1e8 * segmentTimestampRelativeToFirst) + packet.sequenceNumber
		});
		this.packetInfos.set(modified, {
			segment,
			track,
			sourcePacket: packet
		});
		return modified;
	}
	async getFirstPacket(options) {
		await this.hydrate();
		assert(this.firstInputTrack);
		assert(this.firstSegment);
		let currentTrack = this.firstInputTrack;
		let currentSegment = this.firstSegment;
		while (true) {
			if (currentTrack) {
				const packet = await currentTrack._backing.getFirstPacket(options);
				if (packet) return this.createAdjustedPacket(packet, currentSegment, currentTrack);
			}
			currentSegment = await this.segmentedInput.getNextSegment(currentSegment, { skipLiveWait: options.skipLiveWait });
			if (!currentSegment) break;
			currentTrack = (await this.segmentedInput.getInputForSegment(currentSegment).getTracks()).find((t) => t.type === this.firstInputTrack.type && t.number === this.firstInputTrack.number) ?? null;
		}
		return null;
	}
	getNextPacket(packet, options) {
		return this._getNextInternal(packet, options, false);
	}
	getNextKeyPacket(packet, options) {
		return this._getNextInternal(packet, options, true);
	}
	async _getNextInternal(packet, options, keyframesOnly) {
		const info = this.packetInfos.get(packet);
		if (!info) throw new Error("Packet was not created from this track.");
		const nextPacket = keyframesOnly ? await info.track._backing.getNextKeyPacket(info.sourcePacket, options) : await info.track._backing.getNextPacket(info.sourcePacket, options);
		if (nextPacket) return this.createAdjustedPacket(nextPacket, info.segment, info.track);
		let currentSegment = info.segment;
		while (true) {
			const nextSegment = await this.segmentedInput.getNextSegment(currentSegment, { skipLiveWait: options.skipLiveWait });
			if (!nextSegment) return null;
			const nextTrack = (await this.segmentedInput.getInputForSegment(nextSegment).getTracks()).find((t) => t.type === info.track.type && t.number === info.track.number);
			if (!nextTrack) {
				currentSegment = nextSegment;
				continue;
			}
			const firstPacket = await nextTrack._backing.getFirstPacket(options);
			if (!firstPacket) return null;
			return this.createAdjustedPacket(firstPacket, nextSegment, nextTrack);
		}
	}
	getPacket(timestamp, options) {
		return this._getPacketInternal(timestamp, options, false);
	}
	getKeyPacket(timestamp, options) {
		return this._getPacketInternal(timestamp, options, true);
	}
	async _getPacketInternal(timestamp, options, keyframesOnly) {
		let currentSegment = await this.segmentedInput.getSegmentAt(timestamp, { skipLiveWait: options.skipLiveWait });
		if (!currentSegment) return null;
		await this.hydrate();
		while (currentSegment) {
			const input = this.segmentedInput.getInputForSegment(currentSegment);
			const track = (await input.getTracks()).find((t) => t.type === this.firstInputTrack.type && t.number === this.firstInputTrack.number);
			if (!track) {
				currentSegment = await this.segmentedInput.getPreviousSegment(currentSegment, { skipLiveWait: options.skipLiveWait });
				continue;
			}
			const offsetTimestamp = timestamp - await this.segmentedInput.getMediaOffset(currentSegment, input);
			const packet = keyframesOnly ? await track._backing.getKeyPacket(offsetTimestamp, options) : await track._backing.getPacket(offsetTimestamp, options);
			if (!packet) {
				currentSegment = await this.segmentedInput.getPreviousSegment(currentSegment, { skipLiveWait: options.skipLiveWait });
				continue;
			}
			return this.createAdjustedPacket(packet, currentSegment, track);
		}
		return null;
	}
};
var SegmentedInputInputVideoTrackBacking = class extends SegmentedInputInputTrackBacking {
	getType() {
		return "video";
	}
	getCodec() {
		return this.delegate(() => this.firstInputTrack._backing.getCodec());
	}
	getCodedWidth() {
		return this.delegate(() => this.firstInputTrack._backing.getCodedWidth());
	}
	getCodedHeight() {
		return this.delegate(() => this.firstInputTrack._backing.getCodedHeight());
	}
	getSquarePixelWidth() {
		return this.delegate(() => this.firstInputTrack._backing.getSquarePixelWidth());
	}
	getSquarePixelHeight() {
		return this.delegate(() => this.firstInputTrack._backing.getSquarePixelHeight());
	}
	getTransformationMatrix() {
		return this.delegate(() => this.firstInputTrack._backing.getTransformationMatrix());
	}
	async getColorSpace() {
		return this.delegate(() => this.firstInputTrack._backing.getColorSpace());
	}
	async canBeTransparent() {
		return this.delegate(() => this.firstInputTrack._backing.canBeTransparent());
	}
	async getDecoderConfig() {
		return this.delegate(() => this.firstInputTrack._backing.getDecoderConfig());
	}
};
var SegmentedInputInputAudioTrackBacking = class extends SegmentedInputInputTrackBacking {
	getType() {
		return "audio";
	}
	getCodec() {
		return this.delegate(() => this.firstInputTrack._backing.getCodec());
	}
	getNumberOfChannels() {
		return this.delegate(() => this.firstInputTrack._backing.getNumberOfChannels());
	}
	getSampleRate() {
		return this.delegate(() => this.firstInputTrack._backing.getSampleRate());
	}
	async getDecoderConfig() {
		return this.delegate(() => this.firstInputTrack._backing.getDecoderConfig());
	}
};
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
require___vite_browser_external();
polyfillSymbolDispose();
var DEFAULT_MAX_READ_POSITION = Infinity;
if (typeof FinalizationRegistry !== "undefined") new FinalizationRegistry((cleanup) => {
	cleanup();
});
/**
* The source base class, representing a resource from which bytes can be read.
* @group Input sources
* @public
*/
var Source = class extends EventEmitter {
	constructor() {
		super();
		/** @internal */
		this._disposed = false;
		/** @internal */
		this._refCount = 0;
		/**
		* Used internally to mark if a source stems from an HLS reading operation. Used to suppress certain warnings.
		* @internal
		*/
		this._usedForHls = false;
		/**
		* FinalizationRegistry for rogue refs to this source that didn't get freed. It lives on the Source itself so that
		* in case the Source transitively points back to itself and forms a cycle (for example through a custom
		* CustomSource callback) that we're not leaking memory.
		* @internal
		*/
		this._refFinalizationRegistry = null;
		/** @internal */
		this._sizePromise = null;
		/**
		* Called each time data is retrieved from the source. Will be called with the retrieved range (end exclusive).
		*
		* @deprecated Use `source.on('read', ({ start, end }) => ...)` instead.
		*/
		this.onread = null;
		if (typeof FinalizationRegistry !== "undefined") this._refFinalizationRegistry = new FinalizationRegistry((source) => {
			source._decrementRefCount();
		});
	}
	/**
	* Resolves with the total size of the file in bytes. This function is memoized, meaning only the first call
	* will retrieve the size.
	*
	* Returns null if the source is unsized.
	*/
	async getSizeOrNull() {
		if (this._disposed) throw new InputDisposedError();
		return this._sizePromise ??= (async () => {
			let size = this._getFileSize();
			if (size !== void 0) return size;
			await this._read(0, 1, 0, DEFAULT_MAX_READ_POSITION);
			size = this._getFileSize();
			assert(size !== void 0);
			return size;
		})();
	}
	/**
	* Resolves with the total size of the file in bytes. This function is memoized, meaning only the first call
	* will retrieve the size.
	*
	* Throws an error if the source is unsized.
	*/
	async getSize() {
		if (this._disposed) throw new InputDisposedError();
		const result = await this.getSizeOrNull();
		if (result === null) throw new Error("Cannot determine the size of an unsized source.");
		return result;
	}
	/**
	* Returns a new {@link RangedSource} that maps data onto this source using the given offset and length. If a length
	* is not provided, the ranged source spans until the end of this source's data.
	*
	* Useful for reading files that are embedded within larger files.
	*/
	slice(offset, length) {
		if (!Number.isInteger(offset) || offset < 0) throw new TypeError("offset must be a non-negative integer.");
		if (length !== void 0 && (!Number.isInteger(length) || length < 0)) throw new TypeError("length, when provided, must be a non-negative integer.");
		return new RangedSource(this, offset, length);
	}
	/** @internal */
	_dispatchRead(start, end) {
		this.onread?.(start, end);
		this._emit("read", {
			start,
			end
		});
	}
	/**
	* Creates a new `SourceRef` pointing to this source. You are expected to call `.free()` on said `SourceRef` when
	* you're done with it.
	*/
	ref() {
		return new SourceRef(this);
	}
	/** @internal */
	_incrementRefCount() {
		this._refCount++;
	}
	/** @internal */
	_decrementRefCount() {
		this._refCount--;
		if (this._refCount === 0) {
			this._dispose();
			this._disposed = true;
		}
	}
};
/**
* A reference to a {@link Source}, used to manage a source's lifecycle. Creating a `SourceRef` via {@link Source.ref}
* increases that source's internal reference count. As long as a source has a non-zero reference count, it is assumed
* to still be in use. Once all references are freed via {@link SourceRef.free}, the source gets disposed.
*
* @group Input sources
* @public
*/
var SourceRef = class {
	/** @internal */
	constructor(source) {
		/** @internal */
		this._freed = false;
		if (source._disposed) throw new Error("Cannot ref a disposed source.");
		source._incrementRefCount();
		source._refFinalizationRegistry?.register(this, source, this);
		this._source = source;
	}
	/** The {@link Source} this ref references. Accessing this field throws an error after having freed the ref. */
	get source() {
		if (!this._source) throw new Error("Can't get source; ref has already been freed.");
		return this._source;
	}
	/** Whether or not this reference has been freed via {@link SourceRef.free}. */
	get freed() {
		return this._freed;
	}
	/**
	* Frees the ref, decrementing the source's internal reference count. If the source's internal reference count
	* reaches zero, it gets disposed. To catch bugs, this method throws if the ref is already freed.
	*/
	free() {
		if (this._freed) throw new Error("Illegal operation: double free on SourceRef.");
		const source = this.source;
		assert(source._refCount > 0);
		source._decrementRefCount();
		source._refFinalizationRegistry?.unregister(this);
		this._freed = true;
		this._source = null;
	}
	/**
	* Calls {@link SourceRef.free}.
	*/
	[Symbol.dispose]() {
		if (!this.freed) this.free();
	}
};
/**
* A source which can create new sources from file paths. Required for multi-file inputs such as HLS playlists.
* @public
* @group Input sources
*/
var PathedSource = class extends Source {
	constructor(rootPath, requestHandler) {
		if (typeof rootPath !== "string") throw new TypeError("rootPath must be a string.");
		if (typeof requestHandler !== "function") throw new TypeError("requestHandler must be a function.");
		super();
		this.rootPath = rootPath;
		this.requestHandler = requestHandler;
	}
	/** @internal */
	_resolveRequest(request) {
		const result = this.requestHandler(request);
		const handle = (result) => {
			if (!(result instanceof Source || result instanceof SourceRef)) throw new TypeError("requestHandler must return or resolve to a Source or SourceRef.");
			const ref = result instanceof Source ? result.ref() : result;
			ref.source._usedForHls ||= this._usedForHls;
			return ref;
		};
		if (isThenable(result)) return result.then(handle);
		else return handle(result);
	}
};
var sourceRequestsAreEqual = (a, b) => {
	return a.path === b.path;
};
/**
* A custom multi-file source where each file is uniquely identified by a {@link FilePath} and can be resolved to
* an arbitrary {@link Source}.
*
* @public
* @group Input sources
*/
var CustomPathedSource = class extends PathedSource {
	constructor() {
		super(...arguments);
		/** @internal */
		this._root = null;
		/** @internal */
		this._rootRequest = null;
	}
	/** @internal */
	_read(start, end, minReadPosition, maxReadPosition) {
		if (!this._root) {
			if (!this._rootRequest) {
				const result = this._resolveRequest({
					path: this.rootPath,
					isRoot: true
				});
				const handle = (result) => {
					const ref = result instanceof Source ? result.ref() : result;
					this._root = ref;
					this._rootRequest = null;
					return ref;
				};
				if (isThenable(result)) this._rootRequest = result.then(handle);
				else {
					handle(result);
					assert(this._root);
				}
			}
			if (this._rootRequest) return this._rootRequest.then((ref) => ref.source._read(start, end, minReadPosition, maxReadPosition));
		}
		return this._root.source._read(start, end, minReadPosition, maxReadPosition);
	}
	/** @internal */
	_getFileSize() {
		if (this._root) return this._root.source._getFileSize();
	}
	/** @internal */
	_dispose() {
		if (this._root) this._root.free();
		else if (this._rootRequest) this._rootRequest.then((ref) => ref.free());
	}
};
var blobReaderRegistry = typeof FinalizationRegistry !== "undefined" ? new FinalizationRegistry((reader) => {
	reader.cancel().catch(() => {});
}) : null;
/**
* A source backed by a [`Blob`](https://developer.mozilla.org/en-US/docs/Web/API/Blob). Since a
* [`File`](https://developer.mozilla.org/en-US/docs/Web/API/File) is also a `Blob`, this is the source to use when
* reading files off the disk.
* @group Input sources
* @public
*/
var BlobSource = class extends Source {
	/**
	* Creates a new {@link BlobSource} backed by the specified
	* [`Blob`](https://developer.mozilla.org/en-US/docs/Web/API/Blob).
	*/
	constructor(blob, options = {}) {
		if (!(blob instanceof Blob)) throw new TypeError("blob must be a Blob.");
		if (!options || typeof options !== "object") throw new TypeError("options must be an object.");
		if (options.maxCacheSize !== void 0 && (!isNumber(options.maxCacheSize) || options.maxCacheSize < 0)) throw new TypeError("options.maxCacheSize, when provided, must be a non-negative number.");
		if (options.useStreamReader !== void 0 && typeof options.useStreamReader !== "boolean") throw new TypeError("options.useStreamReader, when provided, must be a boolean.");
		if (options.handleUnhandledError !== void 0 && typeof options.handleUnhandledError !== "function") throw new TypeError("options.handleUnhandledError, when provided, must be a function.");
		super();
		/** @internal */
		this._readers = /* @__PURE__ */ new WeakMap();
		this._blob = blob;
		this._options = options;
		this._orchestrator = new ReadOrchestrator({
			maxCacheSize: options.maxCacheSize ?? 8 * 2 ** 20,
			maxWorkerCount: 4,
			runWorker: this._runWorker.bind(this),
			onIdleWorkerRemoved: (worker) => {
				const reader = this._readers.get(worker);
				if (reader) {
					this._readers.delete(worker);
					blobReaderRegistry?.unregister(worker);
					reader.cancel().catch(() => {});
				}
			},
			prefetchProfile: PREFETCH_PROFILES.fileSystem,
			handleUnhandledError: options.handleUnhandledError
		});
		this._orchestrator.fileSize = blob.size;
	}
	/** @internal */
	_getFileSize() {
		return this._orchestrator.fileSize;
	}
	/** @internal */
	_read(start, end, minReadPosition, maxReadPosition) {
		return this._orchestrator.read(start, end, minReadPosition, maxReadPosition);
	}
	/** @internal */
	async _runWorker(worker) {
		assert(worker.strictTarget);
		let reader = this._readers.get(worker);
		if (reader === void 0) {
			if ("stream" in this._blob && !isWebKit() && this._options.useStreamReader !== false) {
				reader = this._blob.slice(worker.currentPos).stream().getReader();
				blobReaderRegistry?.register(worker, reader, worker);
			} else reader = null;
			this._readers.set(worker, reader);
		}
		while (worker.currentPos < worker.targetPos && !worker.aborted) if (reader) {
			const { done, value } = await reader.read();
			if (done) {
				this._orchestrator.onWorkerFinished(worker);
				throw new Error("Blob reader stopped unexpectedly before all requested data was read.");
			}
			if (worker.aborted) break;
			this._dispatchRead(worker.currentPos, worker.currentPos + value.length);
			this._orchestrator.supplyWorkerData(worker, value);
		} else {
			const data = await this._blob.slice(worker.currentPos, worker.targetPos).arrayBuffer();
			if (worker.aborted) break;
			this._dispatchRead(worker.currentPos, worker.currentPos + data.byteLength);
			this._orchestrator.supplyWorkerData(worker, new Uint8Array(data));
		}
		this._orchestrator.signalWorkerStoppedRunning(worker);
		if (worker.aborted) await reader?.cancel().catch(() => {});
	}
	/** @internal */
	_dispose() {
		this._orchestrator.dispose();
	}
};
var URL_SOURCE_MIN_LOAD_AMOUNT = .5 * 2 ** 20;
var DEFAULT_RETRY_DELAY = ((previousAttempts, error, src) => {
	if (error instanceof Error && (error.message.includes("Failed to fetch") || error.message.includes("Load failed") || error.message.includes("NetworkError when attempting to fetch resource")) && typeof window !== "undefined") {
		let originOfSrc = null;
		try {
			if (typeof window !== "undefined" && typeof window.location !== "undefined") originOfSrc = new URL(src instanceof Request ? src.url : src, window.location.href).origin;
		} catch {}
		if ((typeof navigator !== "undefined" && typeof navigator.onLine === "boolean" ? navigator.onLine : true) && originOfSrc !== null && originOfSrc !== window.location.origin) {
			Logging._warn("Request will not be retried because a CORS error was suspected due to different origins. You can modify this behavior by providing your own function for the 'getRetryDelay' option.");
			return null;
		}
	}
	return Math.min(2 ** (previousAttempts - 2), 16);
});
var warnedOrigins = /* @__PURE__ */ new Set();
/**
* A source backed by a URL. This is useful for reading data from the network. Requests will be made using an optimized
* reading and prefetching pattern to minimize request count and latency. Works best with servers that support HTTP
* range requests; otherwise, resources must be streamed and read sequentially.
* @group Input sources
* @public
*/
var UrlSource = class UrlSource extends PathedSource {
	/**
	* Creates a new {@link UrlSource} backed by the resource at the specified URL.
	*
	* When passing a `Request` instance, note that its `signal` will be overridden by Mediabunny; if you want to cancel
	* ongoing requests, use {@link Input.dispose}.
	*/
	constructor(url, options = {}) {
		if (typeof url !== "string" && !(url instanceof URL) && !(typeof Request !== "undefined" && url instanceof Request)) throw new TypeError("url must be a string, URL or Request.");
		if (!options || typeof options !== "object") throw new TypeError("options must be an object.");
		if (options.requestInit !== void 0 && (!options.requestInit || typeof options.requestInit !== "object")) throw new TypeError("options.requestInit, when provided, must be an object.");
		if (options.getRetryDelay !== void 0 && typeof options.getRetryDelay !== "function") throw new TypeError("options.getRetryDelay, when provided, must be a function.");
		if (options.maxCacheSize !== void 0 && (!isNumber(options.maxCacheSize) || options.maxCacheSize < 0)) throw new TypeError("options.maxCacheSize, when provided, must be a non-negative number.");
		if (options.parallelism !== void 0 && (!Number.isInteger(options.parallelism) || options.parallelism < 1)) throw new TypeError("options.parallelism, when provided, must be a positive number.");
		if (options.fetchFn !== void 0 && typeof options.fetchFn !== "function") throw new TypeError("options.fetchFn, when provided, must be a function.");
		if (options.handleUnhandledError !== void 0 && typeof options.handleUnhandledError !== "function") throw new TypeError("options.handleUnhandledError, when provided, must be a function.");
		const urlString = url instanceof Request ? url.url : url instanceof URL ? url.href : url;
		super(urlString, (request) => new UrlSource(request.path, this._options));
		/** @internal */
		this._offset = 0;
		/** @internal */
		this._length = null;
		/**
		* Note that this value being true does NOT mean the file size can't change anymore; it just signals that we have at
		* least checked if we know the file size or not.
		* @internal
		*/
		this._fileSizeDetermined = false;
		/**
		* When the server doesn't support range requests, we abandon the orchestrator and instead defer to an internal
		* ReadableStreamSource wrapping the response body, which pulls new data only when reads demand it.
		* @internal
		*/
		this._sequentialBacking = null;
		/** @internal */
		this._abortControllers = /* @__PURE__ */ new Map();
		/** @internal */
		this._sequentialAbortController = null;
		this._url = url;
		this._options = options;
		this._getRetryDelay = options.getRetryDelay ?? DEFAULT_RETRY_DELAY;
		this._requestInit = { ...options.requestInit };
		let rangeHeaderValue = null;
		if (options.requestInit?.headers) {
			const headers = { ...normalizeHeaders(options.requestInit.headers) };
			const rangeKey = Object.keys(headers).find((key) => key.toLowerCase() === "range");
			if (rangeKey !== void 0) {
				rangeHeaderValue = headers[rangeKey];
				delete headers[rangeKey];
				this._requestInit.headers = headers;
			}
		}
		if (url instanceof Request) {
			const requestRange = url.headers.get("Range");
			if (requestRange !== null) {
				rangeHeaderValue ??= requestRange;
				const strippedRequest = new Request(url);
				strippedRequest.headers.delete("Range");
				this._url = strippedRequest;
			}
		}
		if (rangeHeaderValue !== null) {
			const parsed = parseByteRangeHeader(rangeHeaderValue);
			if (parsed) {
				this._offset = parsed.offset;
				this._length = parsed.length;
			}
		}
		const DEFAULT_PARALLELISM = 2;
		this._orchestrator = new ReadOrchestrator({
			maxCacheSize: options.maxCacheSize ?? 64 * 2 ** 20,
			maxWorkerCount: options.parallelism ?? DEFAULT_PARALLELISM,
			runWorker: this._runWorker.bind(this),
			onIdleWorkerRemoved: (worker) => this._abortControllers.delete(worker),
			prefetchProfile: PREFETCH_PROFILES.network,
			handleUnhandledError: options.handleUnhandledError
		});
	}
	/** @internal */
	_getFileSize() {
		if (!this._fileSizeDetermined) return this._length !== null ? this._length : void 0;
		const baseSize = this._sequentialBacking ? this._sequentialBacking._endIndex : this._orchestrator.fileSize;
		if (baseSize === null) return this._length !== null ? this._length : null;
		return clamp(baseSize - this._offset, 0, this._length ?? Infinity);
	}
	/** @internal */
	_read(start, end, minReadPosition, maxReadPosition) {
		if (this._length !== null && end > this._length) return null;
		const offset = this._offset;
		const result = this._sequentialBacking ? this._sequentialBacking._read(offset + start, offset + end) : this._orchestrator.read(offset + start, offset + end, Math.max(offset + minReadPosition, offset), offset + Math.min(maxReadPosition, this._length ?? Infinity));
		const processResult = (result) => {
			if (!result) return null;
			result.offset -= this._offset;
			return result;
		};
		if (isThenable(result)) return result.then(processResult);
		else return processResult(result);
	}
	/** @internal */
	async _runWorker(worker) {
		while (true) {
			if (worker.aborted) {
				this._orchestrator.signalWorkerStoppedRunning(worker);
				return;
			}
			const abortController = new AbortController();
			this._abortControllers.set(worker, abortController);
			const response = await retriedFetch(this._options.fetchFn ?? fetch, this._url, mergeRequestInit(this._requestInit, {
				headers: { Range: `bytes=${worker.currentPos}-` },
				signal: abortController.signal
			}), this._getRetryDelay, () => abortController.signal.aborted);
			if (!response.ok) throw new Error(`Error fetching ${String(this._url)}: ${response.status} ${response.statusText}`);
			if (response.redirected) this.rootPath = response.url;
			outer: if (this._orchestrator.fileSize === null && !response.headers.has("Content-Encoding") && (response.status === 206 || response.type === "basic")) {
				const contentRange = response.headers.get("Content-Range");
				if (contentRange) {
					const match = /\/(\d+)/.exec(contentRange);
					if (match) {
						this._orchestrator.supplyFileSize(Number(match[1]));
						break outer;
					}
				}
				const contentLength = response.headers.get("Content-Length");
				if (contentLength) {
					const basePos = response.status === 206 ? worker.currentPos : 0;
					this._orchestrator.supplyFileSize(basePos + Number(contentLength));
				}
			}
			this._fileSizeDetermined = true;
			if (!response.body) throw new Error("Missing HTTP response body stream. The used fetch function must provide the response body as a ReadableStream.");
			if (response.status !== 206) {
				if (this._sequentialBacking) {
					response.body.cancel().catch(() => {});
					return;
				}
				if (!this._usedForHls) {
					const url = new URL(this._url instanceof Request ? this._url.url : this._url, typeof window !== "undefined" ? window.location.href : void 0);
					if (url.origin !== "null" && !(url.pathname.endsWith(".m3u8") || url.pathname.endsWith(".m3u"))) {
						if (!warnedOrigins.has(url.origin)) {
							Logging._warn(`HTTP server (origin ${url.origin}) did not respond to a range request with 206 Partial Content, meaning the resource will now be streamed sequentially, with old data being evicted from the cache. Reads into evicted regions will throw. To enable efficient media file streaming across a network, please make sure your server supports range requests. Alternatively, set maxCacheSize to Infinity in the UrlSource options to keep the entire resource in memory.`);
							warnedOrigins.add(url.origin);
						}
					}
				}
				this._abortControllers.delete(worker);
				this._transitionToSequentialMode(response.body, abortController);
				return;
			}
			const reader = response.body.getReader();
			while (true) {
				if (worker.currentPos >= worker.targetPos || worker.aborted) {
					abortController.abort();
					this._orchestrator.signalWorkerStoppedRunning(worker);
					return;
				}
				let readResult;
				try {
					readResult = await reader.read();
				} catch (error) {
					if (abortController.signal.aborted) throw error;
					const retryDelayInSeconds = this._getRetryDelay(1, error, this._url);
					if (retryDelayInSeconds !== null) {
						Logging._error("Error while reading response stream. Attempting to resume.", error);
						await wait(1e3 * retryDelayInSeconds);
						break;
					} else throw error;
				}
				if (worker.aborted) continue;
				const { done, value } = readResult;
				if (done) {
					if (worker.currentPos >= worker.targetPos) {
						this._orchestrator.onWorkerFinished(worker);
						return;
					}
					if (worker.strictTarget) break;
					else {
						this._orchestrator.onWorkerFinished(worker);
						return;
					}
				}
				this._dispatchRead(worker.currentPos, worker.currentPos + value.length);
				this._orchestrator.supplyWorkerData(worker, value);
			}
		}
	}
	/** @internal */
	_transitionToSequentialMode(body, abortController) {
		this._sequentialAbortController = abortController;
		let currentReader = body.getReader();
		let streamPosition = 0;
		let skipRemaining = 0;
		const backing = new ReadableStreamSource(new ReadableStream({
			pull: async (controller) => {
				while (true) {
					let readResult;
					try {
						readResult = await currentReader.read();
					} catch (error) {
						if (this._disposed) throw error;
						const retryDelayInSeconds = this._getRetryDelay(1, error, this._url);
						if (retryDelayInSeconds === null) throw error;
						Logging._error("Error while reading response stream. Attempting to resume.", error);
						await wait(1e3 * retryDelayInSeconds);
						this._sequentialAbortController = new AbortController();
						if (this._disposed) this._sequentialAbortController.abort();
						const newResponse = await retriedFetch(this._options.fetchFn ?? fetch, this._url, mergeRequestInit(this._requestInit, {
							headers: { Range: `bytes=${streamPosition}-` },
							signal: this._sequentialAbortController.signal
						}), this._getRetryDelay, () => this._disposed);
						if (!newResponse.ok) throw new Error(`Error fetching ${String(this._url)}: ${newResponse.status} ${newResponse.statusText}`);
						if (!newResponse.body) throw new Error("Missing HTTP response body stream. The used fetch function must provide the response body as a ReadableStream.");
						currentReader = newResponse.body.getReader();
						skipRemaining = newResponse.status === 206 ? 0 : streamPosition;
						continue;
					}
					if (readResult.done) {
						controller.close();
						return;
					}
					let chunk = readResult.value;
					if (skipRemaining > 0) {
						const skippedAmount = Math.min(skipRemaining, chunk.length);
						skipRemaining -= skippedAmount;
						chunk = chunk.subarray(skippedAmount);
					}
					if (chunk.length === 0) continue;
					streamPosition += chunk.length;
					controller.enqueue(chunk);
					return;
				}
			},
			cancel: () => currentReader.cancel().catch(() => {})
		}), {
			maxCacheSize: this._orchestrator.options.maxCacheSize,
			handleUnhandledError: this._options.handleUnhandledError
		});
		backing._endIndex = this._orchestrator.fileSize;
		backing._cacheMissErrorMessage = "Attempted to read data from an already-evicted part of the cache. Because the HTTP server did not honor the range request, data can only be read sequentially, with old data being evicted from the cache. To fix this issue, either ensure your server responds to range requests with 206 Partial Content, or set maxCacheSize to Infinity in the UrlSource options. Note that the latter will store the entire file in the cache if needed, no matter how large.";
		backing.on("read", ({ start, end }) => this._dispatchRead(start, end));
		this._sequentialBacking = backing;
		const uniqueSlices = /* @__PURE__ */ new Set();
		for (const otherWorker of this._orchestrator.workers) {
			for (const slice of otherWorker.pendingSlices) uniqueSlices.add(slice);
			otherWorker.aborted = true;
			otherWorker.pendingSlices.length = 0;
		}
		for (const queuedRead of this._orchestrator.queuedReads) for (const slice of queuedRead.pendingSlices) uniqueSlices.add(slice);
		this._orchestrator.workers.length = 0;
		this._orchestrator.queuedReads.length = 0;
		for (const [, otherAbortController] of this._abortControllers) otherAbortController.abort();
		this._abortControllers.clear();
		for (const slice of uniqueSlices) {
			const result = backing._read(slice.start, slice.start + slice.bytes.length);
			if (isThenable(result)) result.then((readResult) => {
				if (readResult) {
					assert(readResult.offset === slice.start);
					slice.resolve(readResult.bytes);
				} else slice.resolve(null);
			}, (error) => slice.reject(error));
			else {
				assert(result === null);
				slice.resolve(null);
			}
		}
	}
	/** @internal */
	_dispose() {
		this._orchestrator.dispose();
		for (const [, abortController] of this._abortControllers) abortController.abort();
		this._abortControllers.clear();
		this._sequentialAbortController?.abort();
		if (this._sequentialBacking) {
			this._sequentialBacking._disposed = true;
			this._sequentialBacking._dispose();
		}
	}
};
var BYTE_RANGE_REGEX = /^bytes=(\d+)-(\d*)$/;
var parseByteRangeHeader = (value) => {
	const match = BYTE_RANGE_REGEX.exec(value.trim());
	if (!match) return null;
	const offset = Number(match[1]);
	const end = match[2] === "" ? null : Number(match[2]);
	if (end !== null && end < offset) return null;
	return {
		offset,
		length: end !== null ? end - offset + 1 : null
	};
};
/**
* A source backed by a [`ReadableStream`](https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream) of
* `Uint8Array`, representing an append-only byte stream of unknown length. This is the source to use for incrementally
* streaming in input files that are still being constructed and whose size we don't yet know, like for example the
* output chunks of [MediaRecorder](https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder).
*
* This source is *unsized*, meaning calls to `.getSize()` will throw and readers are more limited due to the
* lack of random file access. You should only use this source with sequential access patterns, such as reading all
* packets from start to end. This source does not work well with random access patterns unless you increase its
* max cache size.
*
* @group Input sources
* @public
*/
var ReadableStreamSource = class extends Source {
	/** Creates a new {@link ReadableStreamSource} backed by the specified `ReadableStream<Uint8Array>`. */
	constructor(stream, options = {}) {
		if (!(stream instanceof ReadableStream)) throw new TypeError("stream must be a ReadableStream.");
		if (!options || typeof options !== "object") throw new TypeError("options must be an object.");
		if (options.handleUnhandledError !== void 0 && typeof options.handleUnhandledError !== "function") throw new TypeError("options.handleUnhandledError, when provided, must be a function.");
		if (options.maxCacheSize !== void 0 && (!isNumber(options.maxCacheSize) || options.maxCacheSize < 0)) throw new TypeError("options.maxCacheSize, when provided, must be a non-negative number.");
		super();
		/** @internal */
		this._reader = null;
		/** @internal */
		this._cache = [];
		/** @internal */
		this._pendingSlices = [];
		/** @internal */
		this._currentIndex = 0;
		/** @internal */
		this._targetIndex = 0;
		/** @internal */
		this._maxRequestedIndex = 0;
		/** @internal */
		this._endIndex = null;
		/** @internal */
		this._pulling = false;
		/**
		* Overridable for internal use.
		* @internal
		*/
		this._cacheMissErrorMessage = "Attempted to read data from an already-evicted part of the cache. With ReadableStreamSource, you must access the data more sequentially or increase the size of its cache.";
		this._stream = stream;
		this._maxCacheSize = options.maxCacheSize ?? 32 * 2 ** 20;
		this._handleUnhandledError = options.handleUnhandledError;
	}
	/** @internal */
	_getFileSize() {
		return this._endIndex;
	}
	/** @internal */
	_read(start, end) {
		if (this._endIndex !== null && end > this._endIndex) return null;
		this._maxRequestedIndex = Math.max(this._maxRequestedIndex, end);
		const cacheStartIndex = binarySearchLessOrEqual(this._cache, start, (x) => x.start);
		const cacheStartEntry = cacheStartIndex !== -1 ? this._cache[cacheStartIndex] : null;
		if (cacheStartEntry && cacheStartEntry.start <= start && end <= cacheStartEntry.end) return {
			bytes: cacheStartEntry.bytes,
			view: cacheStartEntry.view,
			offset: cacheStartEntry.start
		};
		let lastEnd = start;
		const bytes = new Uint8Array(end - start);
		if (cacheStartIndex !== -1) for (let i = cacheStartIndex; i < this._cache.length; i++) {
			const cacheEntry = this._cache[i];
			if (cacheEntry.start >= end) break;
			const cappedStart = Math.max(start, cacheEntry.start);
			if (cappedStart > lastEnd) this._throwDueToCacheMiss();
			const cappedEnd = Math.min(end, cacheEntry.end);
			if (cappedStart < cappedEnd) {
				bytes.set(cacheEntry.bytes.subarray(cappedStart - cacheEntry.start, cappedEnd - cacheEntry.start), cappedStart - start);
				lastEnd = cappedEnd;
			}
		}
		if (lastEnd === end) return {
			bytes,
			view: toDataView(bytes),
			offset: start
		};
		if (this._currentIndex > lastEnd) this._throwDueToCacheMiss();
		const { promise, resolve, reject } = promiseWithResolvers();
		this._pendingSlices.push({
			start,
			end,
			bytes,
			resolve,
			reject
		});
		this._targetIndex = Math.max(this._targetIndex, end);
		if (!this._pulling) {
			this._pulling = true;
			this._pull().catch((error) => {
				this._pulling = false;
				if (this._pendingSlices.length > 0) {
					this._pendingSlices.forEach((x) => x.reject(error));
					this._pendingSlices.length = 0;
				} else if (this._handleUnhandledError) this._handleUnhandledError(error);
				else throw error;
			});
		}
		return promise;
	}
	/** @internal */
	_throwDueToCacheMiss() {
		throw new Error(this._cacheMissErrorMessage);
	}
	/** @internal */
	async _pull() {
		this._reader ??= this._stream.getReader();
		while (this._currentIndex < this._targetIndex && !this._disposed) {
			const { done, value } = await this._reader.read();
			if (done) {
				for (const pendingSlice of this._pendingSlices) pendingSlice.resolve(null);
				this._pendingSlices.length = 0;
				this._endIndex = this._currentIndex;
				break;
			}
			const startIndex = this._currentIndex;
			const endIndex = this._currentIndex + value.byteLength;
			this._dispatchRead(startIndex, endIndex);
			for (let i = 0; i < this._pendingSlices.length; i++) {
				const pendingSlice = this._pendingSlices[i];
				const cappedStart = Math.max(startIndex, pendingSlice.start);
				const cappedEnd = Math.min(endIndex, pendingSlice.end);
				if (cappedStart < cappedEnd) {
					pendingSlice.bytes.set(value.subarray(cappedStart - startIndex, cappedEnd - startIndex), cappedStart - pendingSlice.start);
					if (cappedEnd === pendingSlice.end) {
						pendingSlice.resolve({
							bytes: pendingSlice.bytes,
							view: toDataView(pendingSlice.bytes),
							offset: pendingSlice.start
						});
						this._pendingSlices.splice(i, 1);
						i--;
					}
				}
			}
			this._cache.push({
				start: startIndex,
				end: endIndex,
				bytes: value,
				view: toDataView(value),
				age: 0
			});
			while (this._cache.length > 0) {
				const firstEntry = this._cache[0];
				if (this._maxRequestedIndex - firstEntry.end <= this._maxCacheSize) break;
				this._cache.shift();
			}
			this._currentIndex += value.byteLength;
		}
		this._pulling = false;
	}
	/** @internal */
	_dispose() {
		for (const pendingSlice of this._pendingSlices) pendingSlice.reject(new InputDisposedError());
		this._pendingSlices.length = 0;
		this._cache.length = 0;
		this._reader?.cancel().catch(() => {});
	}
};
var PREFETCH_PROFILES = {
	none: (start, end) => ({
		start,
		end
	}),
	fileSystem: (start, end) => {
		const padding = 2 ** 16;
		start = Math.floor((start - padding) / padding) * padding;
		end = Math.ceil((end + padding) / padding) * padding;
		return {
			start,
			end
		};
	},
	network: (start, end, workers) => {
		const paddingStart = 2 ** 16;
		start = Math.max(0, Math.floor((start - paddingStart) / paddingStart) * paddingStart);
		for (const worker of workers) {
			const maxExtensionAmount = 8 * 2 ** 20;
			const thresholdPoint = Math.max((worker.startPos + worker.targetPos) / 2, worker.targetPos - maxExtensionAmount);
			if (closedIntervalsOverlap(start, end, thresholdPoint, worker.targetPos)) {
				const size = worker.targetPos - worker.startPos;
				const a = Math.ceil((size + 1) / maxExtensionAmount) * maxExtensionAmount;
				const b = 2 ** Math.ceil(Math.log2(size + 1));
				const extent = Math.min(b, a);
				end = Math.max(end, worker.startPos + extent);
			}
		}
		end = Math.max(end, start + URL_SOURCE_MIN_LOAD_AMOUNT);
		return {
			start,
			end
		};
	}
};
/**
* Godclass for orchestrating complex, cached read operations. The reading model is as follows: Any reading task is
* delegated to a *worker*, which is a sequential reader positioned somewhere along the file. All workers run in
* parallel and can be stopped and resumed in their forward movement. When read requests come in, this orchestrator will
* first try to satisfy the request with only the cached data. If this isn't possible, workers are spun up for all
* missing parts (or existing workers are repurposed), and these workers will then fill the holes in the data as they
* march along the file.
*/
var ReadOrchestrator = class {
	constructor(options) {
		this.options = options;
		this.fileSize = null;
		this.nextAge = 0;
		this.workers = [];
		this.cache = [];
		this.currentCacheSize = 0;
		this.disposed = false;
		this.queuedReads = [];
	}
	read(innerStart, innerEnd, minReadPosition, maxReadPosition) {
		assert(!this.disposed);
		const prefetchRange = this.options.prefetchProfile(innerStart, innerEnd, this.workers);
		const outerStart = Math.max(prefetchRange.start, minReadPosition);
		const outerEnd = Math.min(prefetchRange.end, this.fileSize ?? Infinity, maxReadPosition);
		assert(outerStart <= innerStart && innerEnd <= outerEnd);
		let result = null;
		const innerCacheStartIndex = binarySearchLessOrEqual(this.cache, innerStart, (x) => x.start);
		const innerStartEntry = innerCacheStartIndex !== -1 ? this.cache[innerCacheStartIndex] : null;
		if (innerStartEntry && innerStartEntry.start <= innerStart && innerEnd <= innerStartEntry.end) {
			innerStartEntry.age = this.nextAge++;
			result = {
				bytes: innerStartEntry.bytes,
				view: innerStartEntry.view,
				offset: innerStartEntry.start
			};
		}
		const outerCacheStartIndex = binarySearchLessOrEqual(this.cache, outerStart, (x) => x.start);
		const bytes = result ? null : new Uint8Array(innerEnd - innerStart);
		let contiguousBytesWriteEnd = 0;
		let lastEnd = outerStart;
		const outerHoles = [];
		if (outerCacheStartIndex !== -1) {
			for (let i = outerCacheStartIndex; i < this.cache.length; i++) {
				const entry = this.cache[i];
				if (entry.start >= outerEnd) break;
				if (entry.end <= outerStart) continue;
				const cappedOuterStart = Math.max(outerStart, entry.start);
				const cappedOuterEnd = Math.min(outerEnd, entry.end);
				assert(cappedOuterStart <= cappedOuterEnd);
				if (lastEnd < cappedOuterStart) outerHoles.push({
					start: lastEnd,
					end: cappedOuterStart
				});
				lastEnd = cappedOuterEnd;
				if (bytes) {
					const cappedInnerStart = Math.max(innerStart, entry.start);
					const cappedInnerEnd = Math.min(innerEnd, entry.end);
					if (cappedInnerStart < cappedInnerEnd) {
						const relativeOffset = cappedInnerStart - innerStart;
						bytes.set(entry.bytes.subarray(cappedInnerStart - entry.start, cappedInnerEnd - entry.start), relativeOffset);
						if (relativeOffset === contiguousBytesWriteEnd) contiguousBytesWriteEnd = cappedInnerEnd - innerStart;
					}
				}
				entry.age = this.nextAge++;
			}
			if (lastEnd < outerEnd) outerHoles.push({
				start: lastEnd,
				end: outerEnd
			});
		} else outerHoles.push({
			start: outerStart,
			end: outerEnd
		});
		if (bytes && contiguousBytesWriteEnd >= bytes.length) result = {
			bytes,
			view: toDataView(bytes),
			offset: innerStart
		};
		if (outerHoles.length === 0) {
			assert(result);
			return result;
		}
		const { promise, resolve, reject } = promiseWithResolvers();
		const innerHoles = [];
		for (const outerHole of outerHoles) {
			const cappedStart = Math.max(innerStart, outerHole.start);
			const cappedEnd = Math.min(innerEnd, outerHole.end);
			if (cappedStart === outerHole.start && cappedEnd === outerHole.end) innerHoles.push(outerHole);
			else if (cappedStart < cappedEnd) innerHoles.push({
				start: cappedStart,
				end: cappedEnd
			});
		}
		const pendingSlice = bytes && {
			start: innerStart,
			bytes,
			holes: innerHoles,
			resolve,
			reject
		};
		outer: for (const outerHole of outerHoles) {
			for (const worker of this.workers) if (this.checkHoleAgainstWorker(worker, outerHole, pendingSlice ? [pendingSlice] : [])) {
				this.checkQueuedReadsAgainstWorker(worker);
				continue outer;
			}
			const strictTarget = outerHole.end < outerEnd || this.fileSize !== null;
			const newWorker = this.createWorker(outerHole.start, outerHole.end, strictTarget);
			if (newWorker) {
				if (pendingSlice) newWorker.pendingSlices = [pendingSlice];
				this.runWorker(newWorker);
			} else {
				let index = binarySearchLessOrEqual(this.queuedReads, outerHole.start, (x) => x.hole.start);
				let entry = index !== -1 ? this.queuedReads[index] : null;
				if (entry && outerHole.start <= entry.hole.end) {
					entry.hole.end = Math.max(entry.hole.end, outerHole.end);
					entry.strictTarget &&= strictTarget;
					if (pendingSlice) entry.pendingSlices.push(pendingSlice);
				} else {
					index++;
					entry = {
						hole: {
							start: outerHole.start,
							end: outerHole.end
						},
						strictTarget,
						pendingSlices: pendingSlice ? [pendingSlice] : [],
						age: this.nextAge++
					};
					this.queuedReads.splice(index, 0, entry);
				}
				while (index + 1 < this.queuedReads.length) {
					const nextEntry = this.queuedReads[index + 1];
					if (nextEntry.hole.start > entry.hole.end) break;
					entry.hole.end = Math.max(entry.hole.end, nextEntry.hole.end);
					entry.pendingSlices.push(...nextEntry.pendingSlices);
					entry.strictTarget &&= nextEntry.strictTarget;
					entry.age = Math.min(entry.age, nextEntry.age);
					this.queuedReads.splice(index + 1, 1);
				}
			}
		}
		if (!result) {
			assert(bytes);
			result = promise.then((bytes) => bytes && {
				bytes,
				view: toDataView(bytes),
				offset: innerStart
			});
		} else promise.catch((error) => {
			if (this.disposed) return;
			if (this.options.handleUnhandledError) this.options.handleUnhandledError(error);
			else throw error;
		});
		return result;
	}
	checkHoleAgainstWorker(worker, hole, pendingSlices) {
		if (closedIntervalsOverlap(hole.start - 2 ** 17, hole.start, worker.currentPos, worker.targetPos)) {
			worker.targetPos = Math.max(worker.targetPos, hole.end);
			for (let i = 0; i < pendingSlices.length; i++) {
				const pendingSlice = pendingSlices[i];
				if (!worker.pendingSlices.includes(pendingSlice)) worker.pendingSlices.push(pendingSlice);
			}
			if (!worker.running) this.runWorker(worker);
			return true;
		}
		return false;
	}
	checkQueuedReadsAgainstWorker(worker) {
		let wasTrueOnce = false;
		for (let i = 0; i < this.queuedReads.length; i++) {
			const queuedRead = this.queuedReads[i];
			if (this.checkHoleAgainstWorker(worker, queuedRead.hole, queuedRead.pendingSlices)) {
				this.queuedReads.splice(i, 1);
				i--;
				wasTrueOnce = true;
			} else if (wasTrueOnce) break;
		}
	}
	createWorker(startPos, targetPos, strictTarget) {
		if (this.workers.length >= this.options.maxWorkerCount) {
			let oldestWorker = null;
			let oldestIndex = null;
			for (let i = 0; i < this.workers.length; i++) {
				const worker = this.workers[i];
				if (!worker.running && worker.pendingSlices.length === 0 && (!oldestWorker || worker.age < oldestWorker.age)) {
					oldestIndex = i;
					oldestWorker = worker;
				}
			}
			if (oldestWorker) {
				assert(oldestIndex !== null);
				assert(oldestWorker.pendingSlices.length === 0);
				this.workers.splice(oldestIndex, 1);
				this.options.onIdleWorkerRemoved?.(oldestWorker);
			} else return null;
		}
		const worker = {
			startPos,
			currentPos: startPos,
			targetPos,
			strictTarget,
			running: false,
			aborted: this.disposed,
			pendingSlices: [],
			age: this.nextAge++
		};
		this.workers.push(worker);
		return worker;
	}
	runWorker(worker) {
		assert(!worker.running);
		assert(worker.currentPos < worker.targetPos);
		worker.running = true;
		worker.age = this.nextAge++;
		this.options.runWorker(worker).catch((error) => {
			worker.running = false;
			if (worker.pendingSlices.length > 0) {
				worker.pendingSlices.forEach((x) => x.reject(error));
				worker.pendingSlices.length = 0;
			} else if (!worker.aborted && !this.disposed) {
				if (this.options.handleUnhandledError) this.options.handleUnhandledError(error);
				else throw error;
			}
		}).finally(() => {
			if (worker.running) return;
			if (this.queuedReads.length > 0) {
				let oldestIndex = 0;
				for (let i = 1; i < this.queuedReads.length; i++) if (this.queuedReads[i].age < this.queuedReads[oldestIndex].age) oldestIndex = i;
				const queuedRead = this.queuedReads[oldestIndex];
				const newWorker = this.createWorker(queuedRead.hole.start, queuedRead.hole.end, queuedRead.strictTarget);
				if (!newWorker) return;
				this.queuedReads.splice(oldestIndex, 1);
				newWorker.pendingSlices = queuedRead.pendingSlices;
				this.runWorker(newWorker);
			}
		});
	}
	/** Called by a worker when it has read some data. */
	supplyWorkerData(worker, bytes) {
		assert(!worker.aborted);
		const start = worker.currentPos;
		const end = start + bytes.length;
		this.insertIntoCache({
			start,
			end,
			bytes,
			view: toDataView(bytes),
			age: this.nextAge++
		});
		worker.currentPos += bytes.length;
		if (worker.currentPos > worker.targetPos) {
			worker.targetPos = worker.currentPos;
			this.checkQueuedReadsAgainstWorker(worker);
		}
		for (let i = 0; i < worker.pendingSlices.length; i++) {
			const pendingSlice = worker.pendingSlices[i];
			const clampedStart = Math.max(start, pendingSlice.start);
			const clampedEnd = Math.min(end, pendingSlice.start + pendingSlice.bytes.length);
			if (clampedStart < clampedEnd) pendingSlice.bytes.set(bytes.subarray(clampedStart - start, clampedEnd - start), clampedStart - pendingSlice.start);
			for (let j = 0; j < pendingSlice.holes.length; j++) {
				const hole = pendingSlice.holes[j];
				if (start <= hole.start && end > hole.start) hole.start = end;
				if (hole.end <= hole.start) {
					pendingSlice.holes.splice(j, 1);
					j--;
				}
			}
			if (pendingSlice.holes.length === 0) {
				pendingSlice.resolve(pendingSlice.bytes);
				worker.pendingSlices.splice(i, 1);
				i--;
			}
		}
		for (let i = 0; i < this.workers.length; i++) {
			const otherWorker = this.workers[i];
			if (worker === otherWorker || otherWorker.running) continue;
			if (closedIntervalsOverlap(start, end, otherWorker.currentPos, otherWorker.targetPos)) {
				this.workers.splice(i, 1);
				this.options.onIdleWorkerRemoved?.(otherWorker);
				i--;
			}
		}
	}
	supplyFileSize(size) {
		assert(this.fileSize === null);
		this.fileSize = size;
		for (const worker of this.workers) {
			worker.targetPos = Math.min(worker.targetPos, size);
			worker.strictTarget = true;
			for (let i = 0; i < worker.pendingSlices.length; i++) {
				const pendingSlice = worker.pendingSlices[i];
				for (const hole of pendingSlice.holes) if (hole.end > size) {
					pendingSlice.resolve(null);
					worker.pendingSlices.splice(i, 1);
					i--;
					break;
				}
			}
		}
		for (let i = 0; i < this.queuedReads.length; i++) {
			const queuedRead = this.queuedReads[i];
			if (queuedRead.hole.start >= size) {
				for (const slice of queuedRead.pendingSlices) slice.resolve(null);
				this.queuedReads.splice(i, 1);
				i--;
			} else if (queuedRead.hole.end > size) {
				queuedRead.hole.end = size;
				queuedRead.strictTarget = true;
				for (let j = 0; j < queuedRead.pendingSlices.length; j++) {
					const slice = queuedRead.pendingSlices[j];
					if (slice.start >= size) {
						slice.resolve(null);
						queuedRead.pendingSlices.splice(j, 1);
						j--;
					}
				}
			}
		}
	}
	signalWorkerStoppedRunning(worker) {
		worker.running = false;
		if (!worker.aborted) worker.pendingSlices.length = 0;
	}
	/** Called when a worker reaches the end of the underlying data and must be cleaned up. */
	onWorkerFinished(worker) {
		const index = this.workers.indexOf(worker);
		assert(index !== -1);
		worker.running = false;
		this.workers.splice(index, 1);
		this.options.onIdleWorkerRemoved?.(worker);
		if (this.fileSize === null) this.supplyFileSize(worker.currentPos);
		for (const pendingSlice of worker.pendingSlices) pendingSlice.resolve(null);
	}
	insertIntoCache(entry) {
		if (this.options.maxCacheSize === 0) return;
		let insertionIndex = binarySearchLessOrEqual(this.cache, entry.start, (x) => x.start) + 1;
		if (insertionIndex > 0) {
			const previous = this.cache[insertionIndex - 1];
			if (previous.end >= entry.end) return;
			if (previous.end > entry.start) {
				const joined = new Uint8Array(entry.end - previous.start);
				joined.set(previous.bytes, 0);
				joined.set(entry.bytes, entry.start - previous.start);
				this.currentCacheSize += entry.end - previous.end;
				previous.bytes = joined;
				previous.view = toDataView(joined);
				previous.end = entry.end;
				insertionIndex--;
				entry = previous;
			} else {
				this.cache.splice(insertionIndex, 0, entry);
				this.currentCacheSize += entry.bytes.length;
			}
		} else {
			this.cache.splice(insertionIndex, 0, entry);
			this.currentCacheSize += entry.bytes.length;
		}
		for (let i = insertionIndex + 1; i < this.cache.length; i++) {
			const next = this.cache[i];
			if (entry.end <= next.start) break;
			if (entry.end >= next.end) {
				this.cache.splice(i, 1);
				this.currentCacheSize -= next.bytes.length;
				i--;
				continue;
			}
			const joined = new Uint8Array(next.end - entry.start);
			joined.set(entry.bytes, 0);
			joined.set(next.bytes, next.start - entry.start);
			this.currentCacheSize -= entry.end - next.start;
			entry.bytes = joined;
			entry.view = toDataView(joined);
			entry.end = next.end;
			this.cache.splice(i, 1);
			break;
		}
		while (this.currentCacheSize > this.options.maxCacheSize) {
			let oldestIndex = 0;
			let oldestEntry = this.cache[0];
			for (let i = 1; i < this.cache.length; i++) {
				const entry = this.cache[i];
				if (entry.age < oldestEntry.age) {
					oldestIndex = i;
					oldestEntry = entry;
				}
			}
			if (this.currentCacheSize - oldestEntry.bytes.length <= this.options.maxCacheSize) break;
			this.cache.splice(oldestIndex, 1);
			this.currentCacheSize -= oldestEntry.bytes.length;
		}
	}
	dispose() {
		for (const worker of this.workers) {
			for (const slice of worker.pendingSlices) slice.reject(new InputDisposedError());
			worker.pendingSlices.length = 0;
			worker.aborted = true;
			if (!worker.running) this.options.onIdleWorkerRemoved?.(worker);
		}
		for (const queuedRead of this.queuedReads) for (const slice of queuedRead.pendingSlices) slice.reject(new InputDisposedError());
		this.workers.length = 0;
		this.cache.length = 0;
		this.queuedReads.length = 0;
		this.disposed = true;
	}
};
/**
* A source that covers a range (offset + length) of another source. Useful for reading files that are embedded within
* larger files.
*
* @group Input sources
* @public
*/
var RangedSource = class extends Source {
	/** @internal */
	constructor(baseSource, offset, length) {
		super();
		/** @internal */
		this._ref = null;
		if (baseSource._disposed) throw new Error("Cannot create a slice of a disposed source.");
		this._baseSource = baseSource;
		this._offset = offset;
		this._length = length ?? null;
	}
	/** @internal */
	_getFileSize() {
		const baseSize = this._baseSource._getFileSize();
		if (baseSize === void 0) return this._length !== null ? this._length : void 0;
		if (baseSize === null) {
			if (this._length !== null) return this._length;
			else return null;
		}
		return clamp(baseSize - this._offset, 0, this._length ?? Infinity);
	}
	/** @internal */
	_read(start, end, minReadPosition, maxReadPosition) {
		if (this._length !== null && end > this._length) return null;
		const result = this._baseSource._read(this._offset + start, this._offset + end, this._offset + minReadPosition, this._offset + maxReadPosition);
		const processResult = (result) => {
			if (!result) return null;
			result.offset -= this._offset;
			return result;
		};
		if (isThenable(result)) return result.then(processResult);
		else return processResult(result);
	}
	/** @internal */
	_dispose() {
		this._ref?.free();
	}
	ref() {
		this._ref ??= this._baseSource.ref();
		return super.ref();
	}
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/hls/hls-segmented-input.js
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
var IV_STRING_REGEX = /^0[xX][0-9a-fA-F]+$/;
var BASE64_DATA_URI_REGEX = /^data:.*;base64,/i;
var HlsSegmentedInput = class extends SegmentedInput {
	constructor(demuxer, path, trackDeclarations, lines) {
		super(demuxer.input, path, trackDeclarations);
		this.segments = [];
		this.nextLines = null;
		this.currentUpdateSegmentsPromise = null;
		this.streamHasEnded = false;
		this.lastSegmentUpdateTime = -Infinity;
		this.refreshInterval = 5;
		this.rootPath = path;
		this.demuxer = demuxer;
		this.nextLines = lines;
	}
	runUpdateSegments() {
		return this.currentUpdateSegmentsPromise ??= (async () => {
			try {
				const remainingWaitTimeMs = this.getRemainingWaitTimeMs();
				if (remainingWaitTimeMs > 0) await wait(remainingWaitTimeMs);
				this.lastSegmentUpdateTime = performance.now();
				await this.updateSegments();
			} finally {
				this.currentUpdateSegmentsPromise = null;
			}
		})();
	}
	getRemainingWaitTimeMs() {
		const elapsed = performance.now() - this.lastSegmentUpdateTime;
		const result = Math.max(0, 1e3 * this.refreshInterval - elapsed);
		if (result <= 50) return 0;
		return result;
	}
	/**
	* Reads and parses the segment info from the playlist file. When called more than one, it updates the existing
	* segments by appending the new ones. Existing segments are never removed.
	*/
	async updateSegments() {
		let lines = this.nextLines;
		this.nextLines = null;
		if (!lines) {
			const env_1 = {
				stack: [],
				error: void 0,
				hasError: false
			};
			try {
				const ref = __addDisposableResource(env_1, await this.demuxer.input._getSourceUncached({
					path: this.rootPath,
					isRoot: false
				}), false);
				const slice = await new Reader(ref.source).requestEntireFile();
				assert(slice);
				lines = readAllLines(slice, slice.length, { ignore: canIgnoreLine });
				if (ref.source instanceof PathedSource) this.rootPath = ref.source.rootPath;
			} catch (e_1) {
				env_1.error = e_1;
				env_1.hasError = true;
			} finally {
				__disposeResources(env_1);
			}
		}
		const offsetTimestampsByDateTime = this.input._formatOptions.hls?.offsetTimestampsByDateTime !== false;
		const variables = new HlsPlaylistVariables(this.rootPath, this.demuxer.hasMasterPlaylist ? this.demuxer.masterPlaylistVariables : null);
		let headerRead = false;
		let accumulatedTime = 0;
		let accumulatedUnixTime = null;
		let nextSegmentDuration = null;
		let currentKey = null;
		let nextSequenceNumber = 0;
		let currentFirstSegment = null;
		let currentInitSegment = null;
		let lastByteRangeEnd = null;
		let nextByteRange = null;
		let lastProgramDateTimeSeconds = null;
		let targetDuration = null;
		let segmentSeen = false;
		let prevLastSegment = last(this.segments) ?? null;
		const parseByteRange = (content) => {
			const atIndex = content.indexOf("@");
			const length = Number(atIndex === -1 ? content : content.slice(0, atIndex));
			if (!Number.isInteger(length) || length < 0) throw new Error(`Invalid #EXT-X-BYTERANGE length '${content}'.`);
			let offset = null;
			if (atIndex !== -1) {
				offset = Number(content.slice(atIndex + 1));
				if (!Number.isInteger(offset) || offset < 0) throw new Error(`Invalid #EXT-X-BYTERANGE offset '${content}'.`);
			}
			return {
				length,
				offset
			};
		};
		const setNextSequenceNumber = (number) => {
			nextSequenceNumber = number;
			if (prevLastSegment) {
				assert(prevLastSegment.sequenceNumber !== null);
				if (prevLastSegment.sequenceNumber < number) {
					accumulatedTime = prevLastSegment.timestamp + prevLastSegment.duration;
					currentFirstSegment = prevLastSegment.firstSegment;
					currentInitSegment = prevLastSegment.initSegment;
					lastProgramDateTimeSeconds = prevLastSegment.lastProgramDateTimeSeconds;
					accumulatedUnixTime = prevLastSegment.unixEpochTimestamp !== null ? prevLastSegment.unixEpochTimestamp + prevLastSegment.duration : null;
					prevLastSegment = null;
				}
			}
		};
		for (let i = 0; i < lines.length; i++) {
			const line = lines[i];
			if (!headerRead) {
				if (line !== "#EXTM3U") throw new Error("Invalid M3U8 file; expected first line to be #EXTM3U.");
				headerRead = true;
				continue;
			}
			if (!line.startsWith("#")) {
				if (!prevLastSegment) {
					if (nextSegmentDuration === null) throw new Error("Invalid M3U8 file; a segment must be preceded by an #EXTINF tag.");
					let key = currentKey;
					if (key && key.method === "AES-128" && !key.iv) {
						const iv = /* @__PURE__ */ new Uint8Array(16);
						const view = toDataView(iv);
						view.setUint32(8, Math.floor(nextSequenceNumber / 2 ** 32));
						view.setUint32(12, nextSequenceNumber);
						key = {
							...key,
							iv
						};
					}
					const location = {
						path: joinPaths(this.rootPath, variables.substitute(line)),
						offset: nextByteRange?.offset ?? 0,
						length: nextByteRange?.length ?? null
					};
					const segment = {
						timestamp: accumulatedTime,
						unixEpochTimestamp: accumulatedUnixTime,
						firstSegment: currentFirstSegment,
						sequenceNumber: nextSequenceNumber,
						location,
						duration: nextSegmentDuration,
						encryption: key,
						initSegment: currentInitSegment,
						lastProgramDateTimeSeconds
					};
					currentFirstSegment ??= segment;
					accumulatedTime += nextSegmentDuration;
					if (accumulatedUnixTime !== null) accumulatedUnixTime += nextSegmentDuration;
					this.segments.push(segment);
				}
				nextSegmentDuration = null;
				if (nextByteRange === null) lastByteRangeEnd = null;
				else nextByteRange = null;
				setNextSequenceNumber(nextSequenceNumber + 1);
			}
			if (line.startsWith("#EXTINF:")) {
				if (prevLastSegment) {
					segmentSeen = true;
					continue;
				}
				if (!segmentSeen) {
					if (lastProgramDateTimeSeconds === null && nextSequenceNumber > 0 && targetDuration !== null) accumulatedTime = nextSequenceNumber * targetDuration;
					segmentSeen = true;
				}
				const extinfContent = line.slice(TAG_EXTINF.length);
				const commaIndex = extinfContent.indexOf(",");
				const durationStr = commaIndex === -1 ? extinfContent : extinfContent.slice(0, commaIndex);
				const duration = Number(durationStr);
				if (!Number.isFinite(duration) || duration < 0) throw new Error(`Invalid #EXTINF tag duration '${durationStr}'.`);
				nextSegmentDuration = duration;
			} else if (line.startsWith("#EXT-X-DEFINE:")) variables.define(line.slice(TAG_DEFINE.length));
			else if (line.startsWith("#EXT-X-MAP:")) {
				const attributes = new AttributeList(line.slice(TAG_MAP.length), variables);
				const uri = attributes.get("uri");
				if (!uri) throw new Error("Invalid #EXT-X-MAP tag; missing URI attribute.");
				const byteRange = attributes.get("byterange");
				let parsedByteRange = null;
				if (byteRange !== null) parsedByteRange = parseByteRange(byteRange);
				if (parsedByteRange && parsedByteRange.offset === null) throw new Error("Invalid #EXT-X-MAP tag; BYTERANGE attribute must have a specified offset.");
				if (!prevLastSegment) {
					const location = {
						path: joinPaths(this.rootPath, uri),
						offset: parsedByteRange?.offset ?? 0,
						length: parsedByteRange?.length ?? null
					};
					if (currentKey?.method === "AES-128" && !currentKey.iv) throw new Error("IV attribute must be set on #EXT-X-KEY tag preceding the #EXT-X-MAP tag.");
					currentInitSegment = {
						timestamp: accumulatedTime,
						unixEpochTimestamp: accumulatedUnixTime,
						firstSegment: null,
						sequenceNumber: null,
						location,
						duration: 0,
						encryption: currentKey,
						initSegment: null,
						lastProgramDateTimeSeconds
					};
				}
				nextSegmentDuration = null;
				if (nextByteRange === null) lastByteRangeEnd = null;
				else nextByteRange = null;
			} else if (line.startsWith("#EXT-X-KEY:")) {
				const attributes = new AttributeList(line.slice(TAG_KEY.length), variables);
				const method = attributes.get("method");
				if (method === "NONE") currentKey = null;
				else if (method === "AES-128") {
					const uri = attributes.get("uri");
					if (!uri) throw new Error("Invalid #EXT-X-KEY: AES-128 requires a URI attribute.");
					let iv = null;
					const ivString = attributes.get("iv");
					if (ivString) {
						if (!IV_STRING_REGEX.test(ivString)) throw new Error(`Unsupported IV format '${ivString}'.`);
						let hex = ivString.slice(2);
						hex = hex.padStart(32, "0");
						hex = hex.slice(-32);
						iv = /* @__PURE__ */ new Uint8Array(16);
						for (let i = 0; i < 16; i++) {
							const startIndex = 2 * i;
							iv[i] = parseInt(hex.slice(startIndex, startIndex + 2), 16);
						}
					}
					const keyFormat = attributes.get("keyformat") ?? "identity";
					if (keyFormat !== "identity") throw new Error("For AES-128 encryption, only the 'identity' KEYFORMAT is currently supported. If you think other formats should be supported, please raise an issue.");
					currentKey = {
						method: "AES-128",
						keyUri: joinPaths(this.rootPath, uri),
						iv,
						keyFormat
					};
				} else if (method === "SAMPLE-AES" || method === "SAMPLE-AES-CTR") {
					const uri = attributes.get("uri");
					if (!uri) throw new Error(`Invalid #EXT-X-KEY: ${method} requires a URI attribute.`);
					if ((attributes.get("keyformat") ?? "identity") === "identity") throw new Error("For SAMPLE-AES and SAMPLE-AES-CTR encryption, the 'identity' KEYFORMAT is not supported. If you think this format should be supported, please raise an issue.");
					let psshBox = null;
					if (BASE64_DATA_URI_REGEX.test(uri)) {
						const commaIndex = uri.indexOf(",");
						const bytes = base64ToBytes(uri.slice(commaIndex + 1));
						if (bytes.length >= 8 && bytes[4] === 112 && bytes[5] === 115 && bytes[6] === 115 && bytes[7] === 104) {
							const size = toDataView(bytes).getUint32(0);
							psshBox = parsePsshBoxContents(bytes.subarray(8, Math.min(size, bytes.length)));
						}
					}
					currentKey = {
						method,
						psshBox
					};
				} else throw new Error(`Unsupported encryption method '${method}'. If you think this method should be supported, please raise an issue.`);
			} else if (line.startsWith("#EXT-X-MEDIA-SEQUENCE:")) {
				const value = line.slice(TAG_MEDIA_SEQUENCE.length);
				const number = Number(value);
				if (!Number.isInteger(number) || number < 0) throw new Error(`Invalid EXT-X-MEDIA-SEQUENCE value '${value}'.`);
				setNextSequenceNumber(number);
			} else if (line.startsWith("#EXT-X-BYTERANGE:")) {
				const parsed = parseByteRange(line.slice(TAG_BYTERANGE.length));
				if (parsed.offset === null) {
					if (lastByteRangeEnd === null) throw new Error("Invalid M3U8 file; #EXT-X-BYTERANGE without offset requires a previous byte range.");
					parsed.offset = lastByteRangeEnd;
				}
				nextByteRange = parsed;
				lastByteRangeEnd = parsed.offset + parsed.length;
			} else if (line.startsWith("#EXT-X-PROGRAM-DATE-TIME:")) {
				if (prevLastSegment) continue;
				const dateTime = line.slice(TAG_PROGRAM_DATE_TIME.length);
				const dateTimeMs = Date.parse(dateTime);
				if (!Number.isFinite(dateTimeMs)) continue;
				const dateTimeSeconds = dateTimeMs / 1e3;
				if (lastProgramDateTimeSeconds === dateTimeSeconds) continue;
				if (lastProgramDateTimeSeconds === null && this.segments.length > 0) {
					const lastSegment = last(this.segments);
					const offset = dateTimeSeconds - (lastSegment.timestamp + lastSegment.duration);
					for (const segment of this.segments) {
						segment.unixEpochTimestamp = segment.timestamp + offset;
						if (offsetTimestampsByDateTime) segment.timestamp = segment.unixEpochTimestamp;
					}
				}
				lastProgramDateTimeSeconds = dateTimeSeconds;
				accumulatedUnixTime = dateTimeSeconds;
				if (offsetTimestampsByDateTime) accumulatedTime = dateTimeSeconds;
			} else if (line === "#EXT-X-DISCONTINUITY") currentFirstSegment = null;
			else if (line.startsWith("#EXT-X-TARGETDURATION:")) {
				const value = line.slice(TAG_TARGETDURATION.length);
				const duration = Number(value);
				if (!Number.isFinite(duration) || duration < 0) throw new Error(`Invalid EXT-X-TARGETDURATION value '${value}'.`);
				this.refreshInterval = duration;
				targetDuration = duration;
			} else if (line === "#EXT-X-ENDLIST") {
				this.streamHasEnded = true;
				break;
			} else if (line.startsWith("#EXT-X-PLAYLIST-TYPE:")) {
				if (line.slice(21).toLowerCase() === "vod") this.streamHasEnded = true;
			}
		}
		if (!headerRead) throw new Error("Invalid M3U8 file; no #EXTM3U header.");
	}
	async getFirstSegment() {
		if (this.segments.length === 0) await this.runUpdateSegments();
		return this.segments[0] ?? null;
	}
	async getSegmentAt(timestamp, options) {
		if (this.segments.length === 0) await this.runUpdateSegments();
		let isLazy = !!options.skipLiveWait && this.getRemainingWaitTimeMs() > 0;
		while (true) {
			const index = binarySearchLessOrEqual(this.segments, timestamp, (x) => x.timestamp);
			if (index === -1) return null;
			if (index < this.segments.length - 1 || this.streamHasEnded || isLazy) return this.segments[index];
			const segment = this.segments[index];
			if (timestamp < segment.timestamp + segment.duration) return segment;
			await this.runUpdateSegments();
			if (options.skipLiveWait) isLazy = true;
		}
	}
	async getNextSegment(segment, options) {
		const index = this.segments.indexOf(segment);
		assert(index !== -1);
		const nextIndex = index + 1;
		let isLazy = !!options.skipLiveWait && this.getRemainingWaitTimeMs() > 0;
		while (true) {
			if (nextIndex < this.segments.length) return this.segments[nextIndex];
			if (this.streamHasEnded || isLazy) return null;
			await this.runUpdateSegments();
			if (options.skipLiveWait) isLazy = true;
		}
	}
	async getPreviousSegment(segment) {
		const index = this.segments.indexOf(segment);
		assert(index !== -1);
		return this.segments[index - 1] ?? null;
	}
	getInputForSegment(segment) {
		const hlsSegment = segment;
		const cacheEntry = this.inputCache.find((x) => x.segment === hlsSegment);
		if (cacheEntry) {
			cacheEntry.age = this.nextInputCacheAge++;
			return cacheEntry.input;
		}
		let initInput = null;
		if (hlsSegment.initSegment || hlsSegment.firstSegment) initInput = this.getInputForSegment(hlsSegment.initSegment ?? hlsSegment.firstSegment);
		const formatOptions = {
			...this.input._formatOptions,
			isobmff: {
				...this.input._formatOptions.isobmff,
				resolveKeyId: this.input._formatOptions.isobmff?.resolveKeyId && ((options) => {
					if (!hlsSegment.encryption || !(hlsSegment.encryption.method === "SAMPLE-AES" || hlsSegment.encryption.method === "SAMPLE-AES-CTR") || !hlsSegment.encryption.psshBox) return this.input._formatOptions.isobmff.resolveKeyId(options);
					let psshBoxes = options.psshBoxes;
					const { psshBox } = hlsSegment.encryption;
					if ((psshBox.keyIds === null || psshBox.keyIds.includes(options.keyId)) && !psshBoxes.some((x) => psshBoxesAreEqual(x, psshBox))) psshBoxes = [...psshBoxes, psshBox];
					return this.input._formatOptions.isobmff.resolveKeyId({
						...options,
						psshBoxes
					});
				})
			}
		};
		const input = new Input({
			source: new CustomPathedSource(hlsSegment.location.path, async (request) => {
				assert(request.isRoot);
				const proxiedRequest = {
					...request,
					isRoot: false
				};
				let ref;
				const needsSlice = hlsSegment.location.offset > 0 || hlsSegment.location.length !== null;
				if (!hlsSegment.encryption || hlsSegment.encryption.method === "SAMPLE-AES" || hlsSegment.encryption.method === "SAMPLE-AES-CTR") {
					ref = await this.input._getSourceCached(proxiedRequest);
					if (needsSlice) {
						const sliceRef = ref.source.slice(hlsSegment.location.offset, hlsSegment.location.length ?? void 0).ref();
						ref.free();
						ref = sliceRef;
					}
				} else if (hlsSegment.encryption.method === "AES-128") {
					const encryption = hlsSegment.encryption;
					assert(encryption.iv);
					let ciphertextRef = await this.input._getSourceCached(proxiedRequest);
					if (needsSlice) {
						const sliceRef = ciphertextRef.source.slice(hlsSegment.location.offset, hlsSegment.location.length ?? void 0).ref();
						ciphertextRef.free();
						ciphertextRef = sliceRef;
					}
					ref = new ReadableStreamSource(createAes128CbcDecryptStream(new Reader(ciphertextRef.source), async () => {
						const env_2 = {
							stack: [],
							error: void 0,
							hasError: false
						};
						try {
							const keySlice = await new Reader(__addDisposableResource(env_2, await this.input._getSourceCached({
								path: encryption.keyUri,
								isRoot: false
							}, 2), false).source).requestSlice(0, 16);
							if (!keySlice) throw new Error("Invalid AES-128 key; expected at least 16 bytes of data.");
							return {
								key: readBytes(keySlice, 16),
								iv: encryption.iv
							};
						} catch (e_2) {
							env_2.error = e_2;
							env_2.hasError = true;
						} finally {
							__disposeResources(env_2);
						}
					}, () => {
						ciphertextRef.free();
					})).ref();
				} else assert(false);
				return ref;
			}),
			formats: this.input._formats.filter((x) => !(x instanceof HlsInputFormat)),
			initInput: initInput ?? void 0,
			formatOptions
		});
		input._onFormatDetermined = (format) => {
			if ((hlsSegment.encryption?.method === "SAMPLE-AES" || hlsSegment.encryption?.method === "SAMPLE-AES-CTR") && !format._isIsobmff) throw new Error("The SAMPLE-AES and SAMPLE-AES-CTR encryption methods are currently only supported for ISOBMFF files.");
		};
		this.inputCache.push({
			segment: hlsSegment,
			input,
			age: this.nextInputCacheAge++
		});
		if (this.inputCache.length > 4) {
			const minAgeIndex = arrayArgmin(this.inputCache, (x) => x.age);
			assert(minAgeIndex !== -1);
			this.inputCache.splice(minAgeIndex, 1);
		}
		return input;
	}
	async getLiveRefreshInterval() {
		if (this.getRemainingWaitTimeMs() === 0) await this.runUpdateSegments();
		return this.streamHasEnded ? null : this.refreshInterval;
	}
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/hls/hls-demuxer.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var HlsDemuxer = class extends Demuxer {
	constructor(input) {
		super(input);
		this.metadataPromise = null;
		this.trackBackings = null;
		this.internalTracks = null;
		this.segmentedInputs = [];
		this.hasMasterPlaylist = true;
		this.masterPlaylistVariables = null;
	}
	readMetadata() {
		return this.metadataPromise ??= (async () => {
			assert(this.input._rootSource instanceof PathedSource);
			const slice = await this.input._reader.requestEntireFile();
			assert(slice);
			const lines = readAllLines(slice, slice.length, { ignore: canIgnoreLine });
			const { rootPath } = this.input._rootSource;
			const variables = new HlsPlaylistVariables(rootPath, null);
			const variantStreams = [];
			const mediaTags = [];
			for (let i = 1; i < lines.length; i++) {
				const line = lines[i];
				if (line.startsWith("#EXT-X-DEFINE:")) variables.define(line.slice(TAG_DEFINE.length));
				else if (line.startsWith("#EXT-X-STREAM-INF:")) {
					const streamInfLineNumber = i;
					let playlistPath = lines[++i];
					if (playlistPath === void 0) throw new Error("Incorrect M3U8 file; a line must follow the #EXT-X-STREAM-INF tag.");
					playlistPath = variables.substitute(playlistPath);
					const fullPath = joinPaths(rootPath, playlistPath);
					const attributes = new AttributeList(line.slice(TAG_STREAM_INF.length), variables);
					if (attributes.getAsNumber("bandwidth") === null) throw new Error("Invalid M3U8 file; #EXT-X-STREAM-INF tag requires a BANDWIDTH attribute with a valid numerical value.");
					variantStreams.push({
						fullPath,
						attributes,
						lineNumber: streamInfLineNumber,
						hasOnlyKeyPackets: false
					});
				} else if (line.startsWith("#EXT-X-I-FRAME-STREAM-INF:")) {
					const attributes = new AttributeList(line.slice(TAG_I_FRAME_STREAM_INF.length), variables);
					const playlistPath = attributes.get("uri");
					if (playlistPath === null) throw new Error("Invalid M3U8 file; #EXT-X-I-FRAME-STREAM-INF tag requires a URI attribute.");
					if (attributes.getAsNumber("bandwidth") === null) throw new Error("Invalid M3U8 file; #EXT-X-I-FRAME-STREAM-INF tag requires a BANDWIDTH attribute with a valid numerical value.");
					const fullPath = joinPaths(rootPath, playlistPath);
					variantStreams.push({
						fullPath,
						attributes,
						lineNumber: i,
						hasOnlyKeyPackets: true
					});
				} else if (line.startsWith("#EXT-X-MEDIA:")) {
					const attributes = new AttributeList(line.slice(TAG_MEDIA.length), variables);
					if (attributes.get("type") === null) throw new Error("Invalid M3U8 file; #EXT-X-MEDIA tag requires a TYPE attribute.");
					if (attributes.get("group-id") === null) throw new Error("Invalid M3U8 file; #EXT-X-MEDIA tag requires a GROUP-ID attribute.");
					let fullPath = null;
					const uri = attributes.get("uri");
					if (uri !== null) fullPath = joinPaths(rootPath, uri);
					mediaTags.push({
						fullPath,
						attributes,
						lineNumber: i
					});
				} else if (line === "#EXT-X-I-FRAMES-ONLY") {} else if (line.startsWith("#EXTINF:")) {
					const segmentedInput = new HlsSegmentedInput(this, rootPath, null, lines);
					this.segmentedInputs = [segmentedInput];
					this.hasMasterPlaylist = false;
					this.trackBackings = await segmentedInput.getTrackBackings();
					return;
				}
			}
			this.masterPlaylistVariables = variables;
			const internalTracksByVariant = await Promise.all(variantStreams.map(async (variantStream, i) => {
				const result = [];
				const codecsList = variantStream.attributes.get("codecs");
				let codecStrings;
				if (codecsList) codecStrings = codecsList.split(",").map((x) => x.trim());
				else {
					const trackBackings = await this.getSegmentedInputForPath(variantStream.fullPath).getTrackBackings();
					const tracksWithCodec = await Promise.all(trackBackings.map(async (t) => ({
						track: t,
						codec: await t.getCodec()
					})));
					codecStrings = await Promise.all(tracksWithCodec.filter((x) => x.codec !== null).map((x) => x.track.getDecoderConfig().then((x) => x.codec)));
				}
				const videoGroupId = variantStream.attributes.get("video");
				const audioGroupId = variantStream.attributes.get("audio");
				const containsVideoCodecs = codecStrings.some((x) => VIDEO_CODECS.includes(inferCodecFromCodecString(x)));
				const containsAudioCodecs = codecStrings.some((x) => AUDIO_CODECS.includes(inferCodecFromCodecString(x)));
				if (videoGroupId !== null && !containsVideoCodecs) {
					const matchingVideoMediaTag = mediaTags.find((mediaTag) => {
						const groupId = mediaTag.attributes.get("group-id");
						const type = mediaTag.attributes.get("type");
						return groupId === videoGroupId && type.toLowerCase() === "video";
					});
					outer: if (matchingVideoMediaTag) {
						const uri = matchingVideoMediaTag.attributes.get("uri");
						if (uri === null) break outer;
						const fullPath = joinPaths(rootPath, uri);
						const videoTrack = (await this.getSegmentedInputForPath(fullPath).getTrackBackings()).find((x) => x.getType() === "video");
						if (!videoTrack || await videoTrack.getCodec() === null) break outer;
						const additionalCodecString = await videoTrack.getDecoderConfig().then((x) => x?.codec ?? null);
						assert(additionalCodecString !== null);
						codecStrings.push(additionalCodecString);
					}
				}
				if (audioGroupId !== null && !containsAudioCodecs) {
					const matchingAudioMediaTag = mediaTags.find((tag) => {
						const groupId = tag.attributes.get("group-id");
						const type = tag.attributes.get("type");
						return groupId === audioGroupId && type.toLowerCase() === "audio";
					});
					outer: if (matchingAudioMediaTag) {
						const uri = matchingAudioMediaTag.attributes.get("uri");
						if (uri === null) break outer;
						const fullPath = joinPaths(rootPath, uri);
						const audioTrack = (await this.getSegmentedInputForPath(fullPath).getTrackBackings()).find((x) => x.getType() === "audio");
						if (!audioTrack || await audioTrack.getCodec() === null) break outer;
						const additionalCodecString = await audioTrack.getDecoderConfig().then((x) => x?.codec ?? null);
						assert(additionalCodecString !== null);
						codecStrings.push(additionalCodecString);
					}
				}
				codecStrings = [...new Set(codecStrings)];
				let videoCodecString = null;
				let audioCodecString = null;
				const bandwidth = variantStream.attributes.getAsNumber("bandwidth");
				assert(bandwidth !== null);
				const averageBandwidth = variantStream.attributes.getAsNumber("average-bandwidth");
				const name = variantStream.attributes.get("name");
				for (const codecString of codecStrings) {
					const inferredCodec = inferCodecFromCodecString(codecString);
					if (inferredCodec === null) continue;
					if (VIDEO_CODECS.includes(inferredCodec)) {
						if (videoCodecString !== null) throw new Error("Unsupported M3U8 file; multiple video codecs found in the CODECS attribute of a variant stream.");
						videoCodecString = codecString;
						const videoGroupId = variantStream.attributes.get("video");
						if (videoGroupId === null) {
							const resolution = variantStream.attributes.get("resolution");
							let width = null;
							let height = null;
							if (resolution) {
								const match = resolution.match(/^(\d+)x(\d+)$/);
								if (match) {
									width = Number(match[1]);
									height = Number(match[2]);
								}
							}
							result.push({
								id: -1,
								demuxer: this,
								backingTrack: null,
								default: true,
								autoselect: true,
								languageCode: "und",
								lineNumber: variantStream.lineNumber,
								fullPath: variantStream.fullPath,
								fullCodecString: videoCodecString,
								pairingMask: 1n << BigInt(i),
								peakBitrate: bandwidth,
								averageBitrate: averageBandwidth,
								name,
								hasOnlyKeyPackets: variantStream.hasOnlyKeyPackets,
								info: {
									type: "video",
									width,
									height
								}
							});
						} else for (const mediaTag of mediaTags) {
							const groupId = mediaTag.attributes.get("group-id");
							const type = mediaTag.attributes.get("type");
							if (groupId !== videoGroupId || type.toLowerCase() !== "video") continue;
							const resolution = mediaTag.attributes.get("resolution") ?? variantStream.attributes.get("resolution");
							let width = null;
							let height = null;
							if (resolution) {
								const match = resolution.match(/^(\d+)x(\d+)$/);
								if (match) {
									width = Number(match[1]);
									height = Number(match[2]);
								}
							}
							result.push({
								id: -1,
								demuxer: this,
								backingTrack: null,
								default: getMediaTagDefault(mediaTag.attributes),
								autoselect: getMediaTagDefault(mediaTag.attributes) || getMediaTagAutoselect(mediaTag.attributes),
								languageCode: preprocessLanguageCode(mediaTag.attributes.get("language")),
								lineNumber: mediaTag.lineNumber,
								fullPath: mediaTag.fullPath ?? variantStream.fullPath,
								fullCodecString: videoCodecString,
								pairingMask: 1n << BigInt(i),
								peakBitrate: mediaTag.fullPath === null ? bandwidth : null,
								averageBitrate: mediaTag.fullPath === null ? averageBandwidth : null,
								name: mediaTag.attributes.get("name"),
								hasOnlyKeyPackets: variantStream.hasOnlyKeyPackets,
								info: {
									type: "video",
									width,
									height
								}
							});
						}
					} else if (AUDIO_CODECS.includes(inferredCodec)) {
						if (audioCodecString !== null) throw new Error("Unsupported M3U8 file; multiple audio codecs found in the CODECS attribute of a variant stream.");
						audioCodecString = codecString;
						const audioGroupId = variantStream.attributes.get("audio");
						if (audioGroupId === null) {
							const channels = variantStream.attributes.get("channels");
							const parsedChannels = channels !== null ? Number(channels.split("/")[0]) : null;
							result.push({
								id: -1,
								demuxer: this,
								backingTrack: null,
								default: true,
								autoselect: true,
								languageCode: "und",
								lineNumber: variantStream.lineNumber,
								fullPath: variantStream.fullPath,
								fullCodecString: audioCodecString,
								pairingMask: 1n << BigInt(i),
								peakBitrate: bandwidth,
								averageBitrate: averageBandwidth,
								name,
								hasOnlyKeyPackets: variantStream.hasOnlyKeyPackets,
								info: {
									type: "audio",
									numberOfChannels: parsedChannels !== null && Number.isInteger(parsedChannels) && parsedChannels > 0 ? parsedChannels : null
								}
							});
						} else for (const mediaTag of mediaTags) {
							const groupId = mediaTag.attributes.get("group-id");
							const type = mediaTag.attributes.get("type");
							if (groupId !== audioGroupId || type.toLowerCase() !== "audio") continue;
							const channels = mediaTag.attributes.get("channels") ?? variantStream.attributes.get("channels");
							const parsedChannels = channels !== null ? Number(channels.split("/")[0]) : null;
							result.push({
								id: -1,
								demuxer: this,
								backingTrack: null,
								default: getMediaTagDefault(mediaTag.attributes),
								autoselect: getMediaTagDefault(mediaTag.attributes) || getMediaTagAutoselect(mediaTag.attributes),
								languageCode: preprocessLanguageCode(mediaTag.attributes.get("language")),
								lineNumber: mediaTag.lineNumber,
								fullPath: mediaTag.fullPath ?? variantStream.fullPath,
								fullCodecString: audioCodecString,
								pairingMask: 1n << BigInt(i),
								peakBitrate: mediaTag.fullPath === null ? bandwidth : null,
								averageBitrate: mediaTag.fullPath === null ? averageBandwidth : null,
								name: mediaTag.attributes.get("name"),
								hasOnlyKeyPackets: variantStream.hasOnlyKeyPackets,
								info: {
									type: "audio",
									numberOfChannels: parsedChannels !== null && Number.isInteger(parsedChannels) && parsedChannels > 0 ? parsedChannels : null
								}
							});
						}
					}
				}
				return result;
			}));
			const internalTracks = [];
			const addInternalTrack = (track) => {
				const existingTrack = internalTracks.find((x) => x.fullPath === track.fullPath && x.info.type === track.info.type);
				if (existingTrack) {
					existingTrack.pairingMask |= track.pairingMask;
					existingTrack.default ||= track.default;
					existingTrack.autoselect ||= track.autoselect;
					existingTrack.lineNumber = Math.min(existingTrack.lineNumber, track.lineNumber);
					if (track.peakBitrate !== null) existingTrack.peakBitrate = Math.max(existingTrack.peakBitrate ?? -Infinity, track.peakBitrate);
					if (track.averageBitrate !== null) existingTrack.averageBitrate = Math.max(existingTrack.averageBitrate ?? -Infinity, track.averageBitrate);
					if (existingTrack.languageCode === "und") existingTrack.languageCode = track.languageCode;
				} else {
					track.id = internalTracks.length + 1;
					internalTracks.push(track);
				}
			};
			for (const variantInternalTracks of internalTracksByVariant) for (const trackEntry of variantInternalTracks) addInternalTrack(trackEntry);
			internalTracks.sort((a, b) => a.lineNumber - b.lineNumber);
			this.trackBackings = [];
			for (const internalTrack of internalTracks) if (internalTrack.info.type === "video") this.trackBackings.push(new HlsInputVideoTrackBacking(internalTrack));
			else this.trackBackings.push(new HlsInputAudioTrackBacking(internalTrack));
			this.internalTracks = internalTracks;
		})();
	}
	async getTrackBackings() {
		await this.readMetadata();
		assert(this.trackBackings);
		return this.trackBackings;
	}
	getSegmentedInputForPath(path) {
		let segmentedInput = this.segmentedInputs.find((x) => x.path === path);
		if (segmentedInput) return segmentedInput;
		let decls = null;
		if (this.internalTracks) decls = this.internalTracks.filter((x) => x.fullPath === path).map((x) => ({
			id: x.id,
			type: x.info.type
		}));
		segmentedInput = new HlsSegmentedInput(this, path, decls, null);
		this.segmentedInputs.push(segmentedInput);
		return segmentedInput;
	}
	async getMetadataTags() {
		return {};
	}
	async getMimeType() {
		return HLS_MIME_TYPE;
	}
	dispose() {
		if (this.segmentedInputs) {
			for (const segInput of this.segmentedInputs) segInput.dispose();
			this.segmentedInputs.length = 0;
		}
	}
};
var HlsInputTrackBacking = class {
	constructor(internalTrack) {
		this.internalTrack = internalTrack;
		this.hydrationPromise = null;
	}
	hydrate() {
		return this.hydrationPromise ??= (async () => {
			const segmentedInput = this.internalTrack.demuxer.getSegmentedInputForPath(this.internalTrack.fullPath);
			let trackBacking = null;
			const matchingType = (await segmentedInput.getTrackBackings()).filter((x) => x.getType() === this.getType());
			if (matchingType.length === 1) trackBacking = matchingType[0];
			else if (this instanceof HlsInputVideoTrackBacking) {
				for (const backing of matchingType) if (await backing.getCodec() === this.getCodec()) {
					trackBacking = backing;
					break;
				}
			} else {
				assert(this instanceof HlsInputAudioTrackBacking);
				for (const backing of matchingType) if (await backing.getCodec() === this.getCodec()) {
					trackBacking = backing;
					break;
				}
			}
			if (!trackBacking) throw new Error("Could not find matching track in underlying media data.");
			this.internalTrack.backingTrack = trackBacking;
		})();
	}
	/** If the backing track is already present, delegate synchronously; otherwise, hydrate first. */
	delegate(fn) {
		if (this.internalTrack.backingTrack) return fn();
		return this.hydrate().then(fn);
	}
	getCodec() {
		throw new Error("Not implemented on base class.");
	}
	getDisposition() {
		return {
			...DEFAULT_TRACK_DISPOSITION,
			default: this.internalTrack.autoselect,
			primary: this.internalTrack.default
		};
	}
	getId() {
		return this.internalTrack.id;
	}
	getPairingMask() {
		return this.internalTrack.pairingMask;
	}
	getInternalCodecId() {
		return null;
	}
	getLanguageCode() {
		return this.internalTrack.languageCode;
	}
	getName() {
		return this.internalTrack.name;
	}
	getNumber() {
		assert(this.internalTrack.demuxer.internalTracks);
		const trackType = this.internalTrack.info.type;
		let number = 0;
		for (const track of this.internalTrack.demuxer.internalTracks) {
			if (track.info.type === trackType) number++;
			if (track === this.internalTrack) break;
		}
		return number;
	}
	getTimeResolution() {
		return this.delegate(() => this.internalTrack.backingTrack.getTimeResolution());
	}
	isRelativeToUnixEpoch() {
		return this.delegate(() => this.internalTrack.backingTrack.isRelativeToUnixEpoch());
	}
	getUnixTimeForTimestamp(timestamp) {
		return this.delegate(() => this.internalTrack.backingTrack.getUnixTimeForTimestamp(timestamp));
	}
	getBitrate() {
		return this.internalTrack.peakBitrate;
	}
	getAverageBitrate() {
		return this.internalTrack.averageBitrate;
	}
	async getDurationFromMetadata(options) {
		await this.hydrate();
		return this.internalTrack.backingTrack.getDurationFromMetadata(options);
	}
	async getLiveRefreshInterval() {
		await this.hydrate();
		return this.internalTrack.backingTrack.getLiveRefreshInterval();
	}
	getHasOnlyKeyPackets() {
		return this.internalTrack.hasOnlyKeyPackets || null;
	}
	async getFirstPacket(options) {
		await this.hydrate();
		return this.internalTrack.backingTrack.getFirstPacket(options);
	}
	async getPacket(timestamp, options) {
		await this.hydrate();
		return this.internalTrack.backingTrack.getPacket(timestamp, options);
	}
	async getKeyPacket(timestamp, options) {
		await this.hydrate();
		return this.internalTrack.backingTrack.getKeyPacket(timestamp, options);
	}
	async getNextPacket(packet, options) {
		await this.hydrate();
		return this.internalTrack.backingTrack.getNextPacket(packet, options);
	}
	async getNextKeyPacket(packet, options) {
		await this.hydrate();
		return this.internalTrack.backingTrack.getNextKeyPacket(packet, options);
	}
};
var HlsInputVideoTrackBacking = class extends HlsInputTrackBacking {
	constructor(internalTrack) {
		super(internalTrack);
	}
	get backingVideoTrack() {
		return this.internalTrack.backingTrack;
	}
	getType() {
		return "video";
	}
	getCodec() {
		return inferCodecFromCodecString(this.internalTrack.fullCodecString);
	}
	getCodedWidth() {
		return this.delegate(() => this.backingVideoTrack.getCodedWidth());
	}
	getCodedHeight() {
		return this.delegate(() => this.backingVideoTrack.getCodedHeight());
	}
	getSquarePixelWidth() {
		return this.delegate(() => this.backingVideoTrack.getSquarePixelWidth());
	}
	getSquarePixelHeight() {
		return this.delegate(() => this.backingVideoTrack.getSquarePixelHeight());
	}
	getMetadataDisplayWidth() {
		if (this.backingVideoTrack) return null;
		return this.internalTrack.info.width;
	}
	getMetadataDisplayHeight() {
		if (this.backingVideoTrack) return null;
		return this.internalTrack.info.height;
	}
	getTransformationMatrix() {
		return this.delegate(() => this.backingVideoTrack.getTransformationMatrix());
	}
	async getColorSpace() {
		await this.hydrate();
		return this.backingVideoTrack.getColorSpace();
	}
	async canBeTransparent() {
		await this.hydrate();
		return this.backingVideoTrack.canBeTransparent();
	}
	getMetadataCodecParameterString() {
		if (this.backingVideoTrack) return null;
		return this.internalTrack.fullCodecString;
	}
	async getDecoderConfig() {
		await this.hydrate();
		return this.backingVideoTrack.getDecoderConfig();
	}
};
var HlsInputAudioTrackBacking = class extends HlsInputTrackBacking {
	constructor(internalTrack) {
		super(internalTrack);
	}
	get backingAudioTrack() {
		return this.internalTrack.backingTrack;
	}
	getType() {
		return "audio";
	}
	getCodec() {
		return inferCodecFromCodecString(this.internalTrack.fullCodecString);
	}
	getNumberOfChannels() {
		if (this.internalTrack.info.numberOfChannels !== null) return this.internalTrack.info.numberOfChannels;
		return this.delegate(() => this.backingAudioTrack.getNumberOfChannels());
	}
	getSampleRate() {
		return this.delegate(() => this.backingAudioTrack.getSampleRate());
	}
	getMetadataCodecParameterString() {
		if (this.backingAudioTrack) return null;
		return this.internalTrack.fullCodecString;
	}
	async getDecoderConfig() {
		await this.hydrate();
		return this.backingAudioTrack.getDecoderConfig();
	}
};
var getMediaTagDefault = (attributes) => {
	const value = attributes.get("default");
	if (value === null) return false;
	const normalized = value.toUpperCase();
	if (normalized === "YES") return true;
	if (normalized === "NO") return false;
	throw new Error(`Invalid M3U8 file; #EXT-X-MEDIA DEFAULT attribute must be YES or NO, got "${value}".`);
};
var getMediaTagAutoselect = (attributes) => {
	const value = attributes.get("autoselect");
	if (value === null) return false;
	const normalized = value.toUpperCase();
	if (normalized === "YES") return true;
	if (normalized === "NO") return false;
	throw new Error(`Invalid M3U8 file; #EXT-X-MEDIA AUTOSELECT attribute must be YES or NO, got "${value}".`);
};
var preprocessLanguageCode = (code) => {
	if (code === null) return "und";
	const languageSubtag = code.split("-")[0];
	if (!languageSubtag) return "und";
	return languageSubtag;
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/input-format.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
/**
* Base class representing an input media file format.
* @group Input formats
* @public
*/
var InputFormat = class {
	constructor() {
		/**
		* Provided for tree-shakable checking.
		* @internal
		*/
		this._isIsobmff = false;
	}
};
/**
* Format representing files compatible with the ISO base media file format (ISOBMFF), like MP4 or MOV files.
*
* This format can make use of {@link InputOptions.initInput}. When the file contents are fragmented but no track
* initialization info is provided (no `moov` atom), then it must be provided via `initInput`.
*
* @group Input formats
* @public
*/
var IsobmffInputFormat = class extends InputFormat {
	constructor() {
		super(...arguments);
		/** @internal */
		this._isIsobmff = true;
	}
	/** @internal */
	async _getMajorBrand(input) {
		let slice = input._reader.requestSlice(0, 12);
		if (isThenable(slice)) slice = await slice;
		if (!slice) return null;
		slice.skip(4);
		const fourCc = readAscii(slice, 4);
		if (fourCc !== "ftyp" && fourCc !== "styp") return null;
		return readAscii(slice, 4);
	}
	/** @internal */
	_createDemuxer(input) {
		return new IsobmffDemuxer(input);
	}
};
/**
* MPEG-4 Part 14 (MP4) file format.
*
* Do not instantiate this class; use the {@link MP4} singleton instead.
*
* @group Input formats
* @public
*/
var Mp4InputFormat = class extends IsobmffInputFormat {
	/** @internal */
	async _canReadInput(input) {
		const majorBrand = await this._getMajorBrand(input);
		if (majorBrand !== null) return majorBrand !== "qt  ";
		let pos = 0;
		for (let iter = 0; iter < 10; iter++) {
			let slice = input._reader.requestSlice(pos, 8);
			if (isThenable(slice)) slice = await slice;
			if (!slice) return false;
			let size = readU32Be(slice);
			let headerSize = 8;
			if (size === 1) {
				let sizeExtensionSlice = input._reader.requestSlice(pos + 8, 8);
				if (isThenable(sizeExtensionSlice)) sizeExtensionSlice = await sizeExtensionSlice;
				if (!sizeExtensionSlice) return false;
				size = readU64Be(sizeExtensionSlice);
				headerSize = 16;
			}
			if (size < headerSize) return false;
			const fourCc = readAscii(slice, 4);
			if (fourCc === "moof" || fourCc === "sidx") return true;
			else if (fourCc === "emsg" || fourCc === "prft" || fourCc === "free") pos += size;
			else return false;
		}
		return false;
	}
	get name() {
		return "MP4";
	}
	get mimeType() {
		return "video/mp4";
	}
};
/**
* QuickTime File Format (QTFF), often called MOV.
*
* Do not instantiate this class; use the {@link QTFF} singleton instead.
*
* @group Input formats
* @public
*/
var QuickTimeInputFormat = class extends IsobmffInputFormat {
	/** @internal */
	async _canReadInput(input) {
		return await this._getMajorBrand(input) === "qt  ";
	}
	get name() {
		return "QuickTime File Format";
	}
	get mimeType() {
		return "video/quicktime";
	}
};
/**
* Matroska file format.
*
* Do not instantiate this class; use the {@link MATROSKA} singleton instead.
*
* @group Input formats
* @public
*/
var MatroskaInputFormat = class extends InputFormat {
	/** @internal */
	async isSupportedEBMLOfDocType(input, desiredDocType) {
		let headerSlice = input._reader.requestSlice(0, 16);
		if (isThenable(headerSlice)) headerSlice = await headerSlice;
		if (!headerSlice) return false;
		const varIntSize = readVarIntSize(headerSlice);
		if (varIntSize === null) return false;
		if (varIntSize < 1 || varIntSize > 8) return false;
		if (readUnsignedInt(headerSlice, varIntSize) !== EBMLId.EBML) return false;
		const dataSize = readElementSize(headerSlice);
		if (typeof dataSize !== "number") return false;
		let dataSlice = input._reader.requestSlice(headerSlice.filePos, dataSize);
		if (isThenable(dataSlice)) dataSlice = await dataSlice;
		if (!dataSlice) return false;
		const startPos = headerSlice.filePos;
		while (dataSlice.filePos <= startPos + dataSize - 2) {
			const header = readElementHeader(dataSlice);
			if (!header) break;
			const { id, size } = header;
			const dataStartPos = dataSlice.filePos;
			if (size === void 0) return false;
			switch (id) {
				case EBMLId.EBMLVersion:
					if (readUnsignedInt(dataSlice, size) !== 1) return false;
					break;
				case EBMLId.EBMLReadVersion:
					if (readUnsignedInt(dataSlice, size) !== 1) return false;
					break;
				case EBMLId.DocType:
					if (readAsciiString(dataSlice, size) !== desiredDocType) return false;
					break;
				case EBMLId.DocTypeVersion: if (readUnsignedInt(dataSlice, size) > 4) return false;
			}
			dataSlice.filePos = dataStartPos + size;
		}
		return true;
	}
	/** @internal */
	_canReadInput(input) {
		return this.isSupportedEBMLOfDocType(input, "matroska");
	}
	/** @internal */
	_createDemuxer(input) {
		return new MatroskaDemuxer(input);
	}
	get name() {
		return "Matroska";
	}
	get mimeType() {
		return "video/x-matroska";
	}
};
/**
* WebM file format, based on Matroska.
*
* Do not instantiate this class; use the {@link WEBM} singleton instead.
*
* @group Input formats
* @public
*/
var WebMInputFormat = class extends MatroskaInputFormat {
	/** @internal */
	_canReadInput(input) {
		return this.isSupportedEBMLOfDocType(input, "webm");
	}
	get name() {
		return "WebM";
	}
	get mimeType() {
		return "video/webm";
	}
};
/**
* MP3 file format.
*
* Do not instantiate this class; use the {@link MP3} singleton instead.
*
* @group Input formats
* @public
*/
var Mp3InputFormat = class extends InputFormat {
	/** @internal */
	async _canReadInput(input) {
		let currentPos = 0;
		while (true) {
			let slice = input._reader.requestSlice(currentPos, 10);
			if (isThenable(slice)) slice = await slice;
			if (!slice) break;
			const id3V2Header = readId3V2Header(slice);
			if (!id3V2Header) break;
			currentPos = slice.filePos + id3V2Header.size;
		}
		const firstResult = await readNextMp3FrameHeader(input._reader, currentPos, currentPos + 4096);
		if (!firstResult) return false;
		const firstHeader = firstResult.header;
		const xingOffset = getXingOffset(firstHeader.mpegVersionId, firstHeader.channel);
		let slice = input._reader.requestSlice(firstResult.startPos + xingOffset, 4);
		if (isThenable(slice)) slice = await slice;
		if (!slice) return false;
		const word = readU32Be(slice);
		if (word === 1483304551 || word === 1231971951) return true;
		currentPos = firstResult.startPos + firstResult.header.totalSize;
		const secondResult = await readNextMp3FrameHeader(input._reader, currentPos, currentPos + 4);
		if (!secondResult) return false;
		const secondHeader = secondResult.header;
		if (firstHeader.channel !== secondHeader.channel || firstHeader.sampleRate !== secondHeader.sampleRate) return false;
		return true;
	}
	/** @internal */
	_createDemuxer(input) {
		return new Mp3Demuxer(input);
	}
	get name() {
		return "MP3";
	}
	get mimeType() {
		return "audio/mpeg";
	}
};
/**
* WAVE file format, based on RIFF.
*
* Do not instantiate this class; use the {@link WAVE} singleton instead.
*
* @group Input formats
* @public
*/
var WaveInputFormat = class extends InputFormat {
	/** @internal */
	async _canReadInput(input) {
		let slice = input._reader.requestSlice(0, 12);
		if (isThenable(slice)) slice = await slice;
		if (!slice) return false;
		const riffType = readAscii(slice, 4);
		if (riffType !== "RIFF" && riffType !== "RIFX" && riffType !== "RF64") return false;
		slice.skip(4);
		return readAscii(slice, 4) === "WAVE";
	}
	/** @internal */
	_createDemuxer(input) {
		return new WaveDemuxer(input);
	}
	get name() {
		return "WAVE";
	}
	get mimeType() {
		return "audio/wav";
	}
};
/**
* Ogg file format.
*
* Do not instantiate this class; use the {@link OGG} singleton instead.
*
* @group Input formats
* @public
*/
var OggInputFormat = class extends InputFormat {
	/** @internal */
	async _canReadInput(input) {
		let slice = input._reader.requestSlice(0, 4);
		if (isThenable(slice)) slice = await slice;
		if (!slice) return false;
		return readAscii(slice, 4) === "OggS";
	}
	/** @internal */
	_createDemuxer(input) {
		return new OggDemuxer(input);
	}
	get name() {
		return "Ogg";
	}
	get mimeType() {
		return "application/ogg";
	}
};
/**
* FLAC file format.
*
* Do not instantiate this class; use the {@link FLAC} singleton instead.
*
* @group Input formats
* @public
*/
var FlacInputFormat = class extends InputFormat {
	/** @internal */
	async _canReadInput(input) {
		let currentPos = 0;
		while (true) {
			let slice = input._reader.requestSlice(currentPos, 10);
			if (isThenable(slice)) slice = await slice;
			if (!slice) break;
			const id3V2Header = readId3V2Header(slice);
			if (!id3V2Header) break;
			currentPos = slice.filePos + id3V2Header.size;
		}
		let slice = input._reader.requestSlice(currentPos, 4);
		if (isThenable(slice)) slice = await slice;
		if (!slice) return false;
		return readAscii(slice, 4) === "fLaC";
	}
	get name() {
		return "FLAC";
	}
	get mimeType() {
		return "audio/flac";
	}
	/** @internal */
	_createDemuxer(input) {
		return new FlacDemuxer(input);
	}
};
/**
* ADTS file format.
*
* Do not instantiate this class; use the {@link ADTS} singleton instead.
*
* @group Input formats
* @public
*/
var AdtsInputFormat = class extends InputFormat {
	/** @internal */
	async _canReadInput(input) {
		let currentPos = 0;
		while (true) {
			let slice = input._reader.requestSlice(currentPos, 10);
			if (isThenable(slice)) slice = await slice;
			if (!slice) break;
			const id3V2Header = readId3V2Header(slice);
			if (!id3V2Header) break;
			currentPos = slice.filePos + id3V2Header.size;
		}
		let slice = input._reader.requestSliceRange(currentPos, 7, 9);
		if (isThenable(slice)) slice = await slice;
		if (!slice) return false;
		const firstHeader = readAdtsFrameHeader(slice);
		if (!firstHeader) return false;
		currentPos += firstHeader.frameLength;
		slice = input._reader.requestSliceRange(currentPos, 7, 9);
		if (isThenable(slice)) slice = await slice;
		if (!slice) return false;
		const secondHeader = readAdtsFrameHeader(slice);
		if (!secondHeader) return false;
		return firstHeader.objectType === secondHeader.objectType && firstHeader.samplingFrequencyIndex === secondHeader.samplingFrequencyIndex && firstHeader.channelConfiguration === secondHeader.channelConfiguration;
	}
	/** @internal */
	_createDemuxer(input) {
		return new AdtsDemuxer(input);
	}
	get name() {
		return "ADTS";
	}
	get mimeType() {
		return "audio/aac";
	}
};
/**
* MPEG Transport Stream (MPEG-TS) file format.
*
* This format can make use of {@link InputOptions.initInput} to initialize track information even when no
* initialization information is provided for the track, for example because it has no key frames. In this case, tracks
* are matched to each other based on their PID.
*
* Do not instantiate this class; use the {@link MPEG_TS} singleton instead.
*
* @group Input formats
* @public
*/
var MpegTsInputFormat = class extends InputFormat {
	/** @internal */
	async _canReadInput(input) {
		const lengthToCheck = 205;
		let slice = input._reader.requestSlice(0, lengthToCheck);
		if (isThenable(slice)) slice = await slice;
		if (!slice) return false;
		const bytes = readBytes(slice, lengthToCheck);
		if (bytes[0] === 71 && bytes[188] === 71) return true;
		else if (bytes[0] === 71 && bytes[204] === 71) return true;
		else if (bytes[4] === 71 && bytes[196] === 71) return true;
		return false;
	}
	/** @internal */
	_createDemuxer(input) {
		return new MpegTsDemuxer(input);
	}
	get name() {
		return "MPEG Transport Stream";
	}
	get mimeType() {
		return "video/MP2T";
	}
};
/**
* Media described using the HTTP Live Streaming (HLS) protocol, with playlists in the M3U8 format.
*
* Do not instantiate this class; use the {@link HLS} singleton instead.
*
* @group Input formats
* @public
*/
var HlsInputFormat = class extends InputFormat {
	/** @internal */
	async _canReadInput(input) {
		let slice = input._reader.requestSlice(0, 7);
		if (isThenable(slice)) slice = await slice;
		if (!slice) return false;
		if (!(readAscii(slice, 7) === "#EXTM3U")) return false;
		if (!(input._rootSource instanceof PathedSource)) throw new TypeError("HLS inputs require `InputOptions.source` to be a PathedSource or a ref to one.");
		input._rootSource._usedForHls = true;
		return true;
	}
	/** @internal */
	_createDemuxer(input) {
		return new HlsDemuxer(input);
	}
	get name() {
		return "HTTP Live Streaming (HLS)";
	}
	get mimeType() {
		return HLS_MIME_TYPE;
	}
};
/**
* List of all input format singletons. If you don't need to support all input formats, you should specify the
* formats individually for better tree shaking.
* @group Input formats
* @public
*/
var ALL_FORMATS = [
	/* @__PURE__ */ new HlsInputFormat(),
	/* @__PURE__ */ new Mp4InputFormat(),
	/* @__PURE__ */ new QuickTimeInputFormat(),
	/* @__PURE__ */ new MatroskaInputFormat(),
	/* @__PURE__ */ new WebMInputFormat(),
	/* @__PURE__ */ new WaveInputFormat(),
	/* @__PURE__ */ new OggInputFormat(),
	/* @__PURE__ */ new FlacInputFormat(),
	/* @__PURE__ */ new Mp3InputFormat(),
	/* @__PURE__ */ new AdtsInputFormat(),
	/* @__PURE__ */ new MpegTsInputFormat()
];
var validateInputFormatOptions = (options, prefix) => {
	if (!options || typeof options !== "object") throw new TypeError(`${prefix}, when provided, must be an object.`);
	if (options.isobmff !== void 0) {
		if (!options.isobmff || typeof options.isobmff !== "object") throw new TypeError(`${prefix}.isobmff, when provided, must be an object.`);
		if (options.isobmff.resolveKeyId !== void 0 && typeof options.isobmff.resolveKeyId !== "function") throw new TypeError(`${prefix}.isobmff.resolveKeyId, when provided, must be a function.`);
	}
	if (options.hls !== void 0) {
		if (!options.hls || typeof options.hls !== "object") throw new TypeError(`${prefix}.hls, when provided, must be an object.`);
		if (options.hls.offsetTimestampsByDateTime !== void 0 && typeof options.hls.offsetTimestampsByDateTime !== "boolean") throw new TypeError(`${prefix}.hls.offsetTimestampsByDateTime, when provided, must be a boolean.`);
	}
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/media-sink.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var validatePacketRetrievalOptions = (options) => {
	if (!options || typeof options !== "object") throw new TypeError("options must be an object.");
	if (options.metadataOnly !== void 0 && typeof options.metadataOnly !== "boolean") throw new TypeError("options.metadataOnly, when defined, must be a boolean.");
	if (options.verifyKeyPackets !== void 0 && typeof options.verifyKeyPackets !== "boolean") throw new TypeError("options.verifyKeyPackets, when defined, must be a boolean.");
	if (options.verifyKeyPackets && options.metadataOnly) throw new TypeError("options.verifyKeyPackets and options.metadataOnly cannot be enabled together.");
	if (options.skipLiveWait !== void 0 && typeof options.skipLiveWait !== "boolean") throw new TypeError("options.skipLiveWait, when defined, must be a boolean.");
};
var validateTimestamp = (timestamp) => {
	if (!isNumber(timestamp)) throw new TypeError("timestamp must be a number.");
};
var maybeFixPacketType = (track, promise, options) => {
	if (options.verifyKeyPackets) return promise.then(async (packet) => {
		if (!packet || packet.type === "delta") return packet;
		const determinedType = await track.determinePacketType(packet);
		if (determinedType) packet.type = determinedType;
		return packet;
	});
	else return promise;
};
/**
* Sink for retrieving encoded packets from an input track.
* @group Media sinks
* @public
*/
var EncodedPacketSink = class {
	/** Creates a new {@link EncodedPacketSink} for the given {@link InputTrack}. */
	constructor(track) {
		if (!(track instanceof InputTrack)) throw new TypeError("track must be an InputTrack.");
		this._track = track;
	}
	/**
	* Retrieves the track's first packet (in decode order), or null if it has no packets. The first packet is very
	* likely to be a key packet, but it doesn't have to be.
	*/
	async getFirstPacket(options = {}) {
		validatePacketRetrievalOptions(options);
		if (this._track.input._disposed) throw new InputDisposedError();
		return maybeFixPacketType(this._track, this._track._backing.getFirstPacket(options), options);
	}
	/** Retrieves the track's first key packet (in decode order), or null if it has no key packets. */
	async getFirstKeyPacket(options = {}) {
		validatePacketRetrievalOptions(options);
		const firstPacket = await this.getFirstPacket(options);
		if (!firstPacket) return null;
		if (firstPacket.type === "key") return firstPacket;
		return this.getNextKeyPacket(firstPacket, options);
	}
	/**
	* Retrieves the packet corresponding to the given timestamp, in seconds. More specifically, returns the last packet
	* (in presentation order) with a start timestamp less than or equal to the given timestamp. This method can be
	* used to retrieve a track's last packet using `getPacket(Infinity)`. The method returns null if the timestamp
	* is before the first packet in the track.
	*
	* @param timestamp - The timestamp used for retrieval, in seconds.
	*/
	async getPacket(timestamp, options = {}) {
		validateTimestamp(timestamp);
		validatePacketRetrievalOptions(options);
		if (this._track.input._disposed) throw new InputDisposedError();
		return maybeFixPacketType(this._track, this._track._backing.getPacket(timestamp, options), options);
	}
	/**
	* Retrieves the packet following the given packet (in decode order), or null if the given packet is the
	* last packet.
	*/
	async getNextPacket(packet, options = {}) {
		if (!(packet instanceof EncodedPacket)) throw new TypeError("packet must be an EncodedPacket.");
		validatePacketRetrievalOptions(options);
		if (this._track.input._disposed) throw new InputDisposedError();
		return maybeFixPacketType(this._track, this._track._backing.getNextPacket(packet, options), options);
	}
	/**
	* Retrieves the key packet corresponding to the given timestamp, in seconds. More specifically, returns the last
	* key packet (in presentation order) with a start timestamp less than or equal to the given timestamp. A key packet
	* is a packet that doesn't require previous packets to be decoded. This method can be used to retrieve a track's
	* last key packet using `getKeyPacket(Infinity)`. The method returns null if the timestamp is before the first
	* key packet in the track.
	*
	* To ensure that the returned packet is guaranteed to be a real key frame, enable `options.verifyKeyPackets`.
	*
	* @param timestamp - The timestamp used for retrieval, in seconds.
	*/
	async getKeyPacket(timestamp, options = {}) {
		validateTimestamp(timestamp);
		validatePacketRetrievalOptions(options);
		if (this._track.input._disposed) throw new InputDisposedError();
		if (!options.verifyKeyPackets) return this._track._backing.getKeyPacket(timestamp, options);
		const packet = await this._track._backing.getKeyPacket(timestamp, options);
		if (!packet) return packet;
		assert(packet.type === "key");
		if (await this._track.determinePacketType(packet) === "delta") return this.getKeyPacket(packet.timestamp - 1 / await this._track.getTimeResolution(), options);
		return packet;
	}
	/**
	* Retrieves the key packet following the given packet (in decode order), or null if the given packet is the last
	* key packet.
	*
	* To ensure that the returned packet is guaranteed to be a real key frame, enable `options.verifyKeyPackets`.
	*/
	async getNextKeyPacket(packet, options = {}) {
		if (!(packet instanceof EncodedPacket)) throw new TypeError("packet must be an EncodedPacket.");
		validatePacketRetrievalOptions(options);
		if (this._track.input._disposed) throw new InputDisposedError();
		if (!options.verifyKeyPackets) return this._track._backing.getNextKeyPacket(packet, options);
		const nextPacket = await this._track._backing.getNextKeyPacket(packet, options);
		if (!nextPacket) return nextPacket;
		assert(nextPacket.type === "key");
		if (await this._track.determinePacketType(nextPacket) === "delta") return this.getNextKeyPacket(nextPacket, options);
		return nextPacket;
	}
	/**
	* Creates an async iterator that yields the packets in this track in decode order. To enable fast iteration, this
	* method will intelligently preload packets based on the speed of the consumer.
	*
	* @param startPacket - (optional) The packet from which iteration should begin. This packet will also be yielded.
	* @param endPacket - (optional) The packet at which iteration should end. This packet will _not_ be yielded.
	*/
	packets(startPacket, endPacket, options = {}) {
		if (startPacket !== void 0 && !(startPacket instanceof EncodedPacket)) throw new TypeError("startPacket must be an EncodedPacket.");
		if (startPacket !== void 0 && startPacket.isMetadataOnly && !options?.metadataOnly) throw new TypeError("startPacket can only be metadata-only if options.metadataOnly is enabled.");
		if (endPacket !== void 0 && !(endPacket instanceof EncodedPacket)) throw new TypeError("endPacket must be an EncodedPacket.");
		validatePacketRetrievalOptions(options);
		if (this._track.input._disposed) throw new InputDisposedError();
		const packetQueue = [];
		let { promise: queueNotEmpty, resolve: onQueueNotEmpty } = promiseWithResolvers();
		let { promise: queueDequeue, resolve: onQueueDequeue } = promiseWithResolvers();
		let ended = false;
		let terminated = false;
		let outOfBandError = null;
		let hasOutOfBandError = false;
		const timestamps = [];
		const maxQueueSize = () => Math.max(2, timestamps.length);
		(async () => {
			let packet = startPacket ?? await this.getFirstPacket(options);
			while (packet && !terminated && !this._track.input._disposed) {
				if (endPacket && packet.sequenceNumber >= endPacket?.sequenceNumber) break;
				if (packetQueue.length > maxQueueSize()) {
					({promise: queueDequeue, resolve: onQueueDequeue} = promiseWithResolvers());
					await queueDequeue;
					continue;
				}
				packetQueue.push(packet);
				onQueueNotEmpty();
				({promise: queueNotEmpty, resolve: onQueueNotEmpty} = promiseWithResolvers());
				packet = await this.getNextPacket(packet, options);
			}
			ended = true;
			onQueueNotEmpty();
		})().catch((error) => {
			if (!hasOutOfBandError) {
				outOfBandError = error;
				hasOutOfBandError = true;
				onQueueNotEmpty();
			}
		});
		const track = this._track;
		return {
			async next() {
				while (true) if (track.input._disposed) throw new InputDisposedError();
				else if (terminated) return {
					value: void 0,
					done: true
				};
				else if (hasOutOfBandError) throw outOfBandError;
				else if (packetQueue.length > 0) {
					const value = packetQueue.shift();
					const now = performance.now();
					timestamps.push(now);
					while (timestamps.length > 0 && now - timestamps[0] >= 1e3) timestamps.shift();
					onQueueDequeue();
					return {
						value,
						done: false
					};
				} else if (ended) return {
					value: void 0,
					done: true
				};
				else await queueNotEmpty;
			},
			async return() {
				terminated = true;
				onQueueDequeue();
				onQueueNotEmpty();
				return {
					value: void 0,
					done: true
				};
			},
			async throw(error) {
				throw error;
			},
			[Symbol.asyncIterator]() {
				return this;
			}
		};
	}
};
var DecoderWrapper = class {
	constructor(onSample, onError) {
		this.onSample = onSample;
		this.onError = onError;
	}
};
/**
* Base class for decoded media sample sinks.
* @group Media sinks
* @public
*/
var BaseMediaSampleSink = class {
	/** @internal */
	mediaSamplesInRange(startTimestamp = -Infinity, endTimestamp = Infinity, options) {
		validateTimestamp(startTimestamp);
		validateTimestamp(endTimestamp);
		const sampleQueue = [];
		let firstSampleQueued = false;
		let lastSample = null;
		let { promise: queueNotEmpty, resolve: onQueueNotEmpty } = promiseWithResolvers();
		let { promise: queueDequeue, resolve: onQueueDequeue } = promiseWithResolvers();
		let decoderIsFlushed = false;
		let ended = false;
		let terminated = false;
		let decoder = null;
		let outOfBandError = null;
		let hasOutOfBandError = false;
		const packetRetrievalOptions = {
			...options,
			verifyKeyPackets: true,
			metadataOnly: false
		};
		(async () => {
			decoder = await this._createDecoder((sample) => {
				onQueueDequeue();
				if (sample.timestamp >= endTimestamp) ended = true;
				if (ended) {
					sample.close();
					return;
				}
				if (lastSample) {
					if (sample.timestamp > startTimestamp) {
						sampleQueue.push(lastSample);
						firstSampleQueued = true;
					} else lastSample.close();
				}
				if (sample.timestamp >= startTimestamp) {
					sampleQueue.push(sample);
					firstSampleQueued = true;
				}
				lastSample = firstSampleQueued ? null : sample;
				if (sampleQueue.length > 0) {
					onQueueNotEmpty();
					({promise: queueNotEmpty, resolve: onQueueNotEmpty} = promiseWithResolvers());
				}
			}, (error) => {
				if (!hasOutOfBandError) {
					outOfBandError = error;
					hasOutOfBandError = true;
					onQueueNotEmpty();
				}
			});
			const packetSink = this._createPacketSink();
			const keyPacket = await packetSink.getKeyPacket(startTimestamp, packetRetrievalOptions) ?? await packetSink.getFirstKeyPacket(packetRetrievalOptions);
			let currentPacket = keyPacket;
			const packets = packetSink.packets(keyPacket ?? void 0, void 0, packetRetrievalOptions);
			await packets.next();
			while (currentPacket && !ended && !this._track.input._disposed) {
				const maxQueueSize = computeMaxQueueSize(sampleQueue.length);
				if (sampleQueue.length + decoder.getDecodeQueueSize() > maxQueueSize) {
					({promise: queueDequeue, resolve: onQueueDequeue} = promiseWithResolvers());
					await queueDequeue;
					continue;
				}
				decoder.decode(currentPacket);
				const packetResult = await packets.next();
				if (packetResult.done) break;
				currentPacket = packetResult.value;
			}
			await packets.return();
			if (!terminated && !this._track.input._disposed) await decoder.flush();
			if (!firstSampleQueued && lastSample) sampleQueue.push(lastSample);
			decoderIsFlushed = true;
			onQueueNotEmpty();
		})().catch((error) => {
			if (!hasOutOfBandError) {
				outOfBandError = error;
				hasOutOfBandError = true;
				onQueueNotEmpty();
			}
		}).finally(() => {
			decoder?.close();
		});
		const track = this._track;
		const closeSamples = () => {
			lastSample?.close();
			for (const sample of sampleQueue) sample.close();
		};
		return {
			async next() {
				while (true) if (track.input._disposed) {
					terminated = true;
					ended = true;
					closeSamples();
					throw new InputDisposedError();
				} else if (terminated) return {
					value: void 0,
					done: true
				};
				else if (hasOutOfBandError) {
					terminated = true;
					ended = true;
					closeSamples();
					throw outOfBandError;
				} else if (sampleQueue.length > 0) {
					const value = sampleQueue.shift();
					onQueueDequeue();
					return {
						value,
						done: false
					};
				} else if (!decoderIsFlushed) await queueNotEmpty;
				else return {
					value: void 0,
					done: true
				};
			},
			async return() {
				terminated = true;
				ended = true;
				onQueueDequeue();
				onQueueNotEmpty();
				closeSamples();
				return {
					value: void 0,
					done: true
				};
			},
			async throw(error) {
				throw error;
			},
			[Symbol.asyncIterator]() {
				return this;
			}
		};
	}
	/** @internal */
	mediaSamplesAtTimestamps(timestamps, options) {
		validateAnyIterable(timestamps);
		const timestampIterator = toAsyncIterator(timestamps);
		const timestampsOfInterest = [];
		const sampleQueue = [];
		let { promise: queueNotEmpty, resolve: onQueueNotEmpty } = promiseWithResolvers();
		let { promise: queueDequeue, resolve: onQueueDequeue } = promiseWithResolvers();
		let decoderIsFlushed = false;
		let terminated = false;
		let decoder = null;
		let outOfBandError = null;
		let hasOutOfBandError = false;
		const pushToQueue = (sample) => {
			sampleQueue.push(sample);
			onQueueNotEmpty();
			({promise: queueNotEmpty, resolve: onQueueNotEmpty} = promiseWithResolvers());
		};
		const retrievalOptions = {
			...options,
			verifyKeyPackets: true,
			metadataOnly: false
		};
		(async () => {
			decoder = await this._createDecoder((sample) => {
				onQueueDequeue();
				if (terminated) {
					sample.close();
					return;
				}
				let sampleUses = 0;
				while (timestampsOfInterest.length > 0 && sample.timestamp - timestampsOfInterest[0] > -1e-10) {
					sampleUses++;
					timestampsOfInterest.shift();
				}
				if (sampleUses > 0) for (let i = 0; i < sampleUses; i++) pushToQueue(i < sampleUses - 1 ? sample.clone() : sample);
				else sample.close();
			}, (error) => {
				if (!hasOutOfBandError) {
					outOfBandError = error;
					hasOutOfBandError = true;
					onQueueNotEmpty();
				}
			});
			const packetSink = this._createPacketSink();
			let lastPacket = null;
			let lastKeyPacket = null;
			let maxSequenceNumber = -1;
			const decodePackets = async () => {
				assert(lastKeyPacket);
				assert(decoder);
				let currentPacket = lastKeyPacket;
				decoder.decode(currentPacket);
				while (currentPacket.sequenceNumber < maxSequenceNumber) {
					const maxQueueSize = computeMaxQueueSize(sampleQueue.length);
					while (sampleQueue.length + decoder.getDecodeQueueSize() > maxQueueSize && !terminated) {
						({promise: queueDequeue, resolve: onQueueDequeue} = promiseWithResolvers());
						await queueDequeue;
					}
					if (terminated) break;
					const nextPacket = await packetSink.getNextPacket(currentPacket, retrievalOptions);
					assert(nextPacket);
					decoder.decode(nextPacket);
					currentPacket = nextPacket;
				}
				maxSequenceNumber = -1;
			};
			const flushDecoder = async () => {
				assert(decoder);
				await decoder.flush();
				for (let i = 0; i < timestampsOfInterest.length; i++) pushToQueue(null);
				timestampsOfInterest.length = 0;
			};
			for await (const timestamp of timestampIterator) {
				validateTimestamp(timestamp);
				if (terminated || this._track.input._disposed) break;
				const targetPacket = await packetSink.getPacket(timestamp, retrievalOptions);
				const keyPacket = targetPacket && await packetSink.getKeyPacket(timestamp, retrievalOptions);
				if (!keyPacket) {
					if (maxSequenceNumber !== -1) {
						await decodePackets();
						await flushDecoder();
					}
					pushToQueue(null);
					lastPacket = null;
					continue;
				}
				if (lastPacket && (keyPacket.sequenceNumber !== lastKeyPacket.sequenceNumber || targetPacket.timestamp < lastPacket.timestamp)) {
					await decodePackets();
					await flushDecoder();
				}
				timestampsOfInterest.push(targetPacket.timestamp);
				maxSequenceNumber = Math.max(targetPacket.sequenceNumber, maxSequenceNumber);
				lastPacket = targetPacket;
				lastKeyPacket = keyPacket;
			}
			if (!terminated && !this._track.input._disposed) {
				if (maxSequenceNumber !== -1) await decodePackets();
				await flushDecoder();
			}
			decoderIsFlushed = true;
			onQueueNotEmpty();
		})().catch((error) => {
			if (!hasOutOfBandError) {
				outOfBandError = error;
				hasOutOfBandError = true;
				onQueueNotEmpty();
			}
		}).finally(() => {
			decoder?.close();
		});
		const track = this._track;
		const closeSamples = () => {
			for (const sample of sampleQueue) sample?.close();
		};
		return {
			async next() {
				while (true) if (track.input._disposed) {
					terminated = true;
					closeSamples();
					throw new InputDisposedError();
				} else if (terminated) return {
					value: void 0,
					done: true
				};
				else if (hasOutOfBandError) {
					terminated = true;
					closeSamples();
					throw outOfBandError;
				} else if (sampleQueue.length > 0) {
					const value = sampleQueue.shift();
					assert(value !== void 0);
					onQueueDequeue();
					return {
						value,
						done: false
					};
				} else if (!decoderIsFlushed) await queueNotEmpty;
				else return {
					value: void 0,
					done: true
				};
			},
			async return() {
				terminated = true;
				onQueueDequeue();
				onQueueNotEmpty();
				closeSamples();
				return {
					value: void 0,
					done: true
				};
			},
			async throw(error) {
				throw error;
			},
			[Symbol.asyncIterator]() {
				return this;
			}
		};
	}
};
var computeMaxQueueSize = (decodedSampleQueueSize) => {
	return decodedSampleQueueSize === 0 ? 40 : 8;
};
var VideoDecoderWrapper = class extends DecoderWrapper {
	constructor(onSample, onError, codec, decoderConfig, rotation, flip, timeResolution) {
		super(onSample, onError);
		this.codec = codec;
		this.decoderConfig = decoderConfig;
		this.rotation = rotation;
		this.flip = flip;
		this.timeResolution = timeResolution;
		this.decoder = null;
		this.customDecoder = null;
		this.customDecoderCallSerializer = new CallSerializer();
		this.customDecoderQueueSize = 0;
		this.inputTimestamps = [];
		this.sampleQueue = [];
		this.currentPacketIndex = 0;
		this.raslSkipped = false;
		this.alphaDecoder = null;
		this.alphaHadKeyframe = false;
		this.colorQueue = [];
		this.alphaQueue = [];
		this.merger = null;
		this.decodedAlphaChunkCount = 0;
		this.alphaDecoderQueueSize = 0;
		/** Each value is the number of decoded alpha chunks at which a null alpha frame should be added. */
		this.nullAlphaFrameQueue = [];
		this.currentAlphaPacketIndex = 0;
		this.alphaRaslSkipped = false;
		this.finalSamples = [];
		this.mergeAlphaPromises = [];
		const MatchingCustomDecoder = customVideoDecoders.find((x) => x.supports(codec, decoderConfig));
		if (MatchingCustomDecoder) {
			this.customDecoder = new MatchingCustomDecoder();
			this.customDecoder.codec = codec;
			this.customDecoder.config = decoderConfig;
			this.customDecoder.onSample = (sample) => {
				if (!(sample instanceof VideoSample)) throw new TypeError("The argument passed to onSample must be a VideoSample.");
				this.finalizeAndEmitSample(sample);
			};
			this.customDecoder.onError = (error) => {
				onError(error);
			};
			this.customDecoderCallSerializer.call(() => this.customDecoder.init()).catch((error) => onError(error));
		} else {
			const colorHandler = (frame) => {
				if (this.alphaQueue.length > 0) {
					const alphaFrame = this.alphaQueue.shift();
					assert(alphaFrame !== void 0);
					this.mergeAlpha(frame, alphaFrame);
				} else this.colorQueue.push(frame);
			};
			if (isChromium()) {
				if (codec === "avc" && this.decoderConfig.description) {
					const record = deserializeAvcDecoderConfigurationRecord(toUint8Array(this.decoderConfig.description));
					if (record && record.sequenceParameterSets.length > 0) {
						const sps = parseAvcSps(record.sequenceParameterSets[0]);
						if (sps) {
							if (sps.frameMbsOnlyFlag === 0) this.decoderConfig = {
								...this.decoderConfig,
								hardwareAcceleration: "prefer-software"
							};
							if (sps.maxDecFrameBuffering !== 0 && sps.bitstreamRestrictionFlag !== 1) {
								record.sequenceParameterSets[0] = addAvcBitstreamRestriction(sps);
								this.decoderConfig = {
									...this.decoderConfig,
									description: serializeAvcDecoderConfigurationRecord(record)
								};
							}
						}
					}
				}
				if (!colorSpaceIsComplete(this.decoderConfig.colorSpace)) this.decoderConfig = {
					...this.decoderConfig,
					colorSpace: {
						primaries: this.decoderConfig.colorSpace?.primaries ?? "bt709",
						matrix: this.decoderConfig.colorSpace?.matrix ?? "bt709",
						transfer: this.decoderConfig.colorSpace?.transfer ?? "bt709",
						fullRange: this.decoderConfig.colorSpace?.fullRange ?? false
					}
				};
			}
			const stack = (/* @__PURE__ */ new Error("Decoding error")).stack;
			this.decoder = new VideoDecoder({
				output: (frame) => {
					try {
						colorHandler(frame);
					} catch (error) {
						this.onError(error);
					}
				},
				error: (error) => {
					error.stack = stack;
					this.onError(error);
				}
			});
			this.decoder.configure(this.decoderConfig);
		}
	}
	getDecodeQueueSize() {
		if (this.customDecoder) return this.customDecoderQueueSize;
		else {
			assert(this.decoder);
			return Math.max(this.decoder.decodeQueueSize, this.alphaDecoder?.decodeQueueSize ?? 0);
		}
	}
	decode(packet) {
		if (this.codec === "hevc" && this.currentPacketIndex > 0 && !this.raslSkipped) {
			if (this.hasHevcRaslPicture(packet.data)) return;
			this.raslSkipped = true;
		}
		if (this.customDecoder) {
			this.customDecoderQueueSize++;
			this.customDecoderCallSerializer.call(() => this.customDecoder.decode(packet)).catch((error) => this.onError(error)).finally(() => this.customDecoderQueueSize--);
		} else {
			assert(this.decoder);
			if (!isWebKit()) insertSorted(this.inputTimestamps, packet.timestamp, (x) => x);
			if (isChromium() && this.currentPacketIndex === 0) {
				if (this.codec === "avc") {
					const filteredNalUnits = [];
					let hasFrameData = false;
					for (const loc of iterateAvcNalUnits(packet.data, this.decoderConfig)) {
						const type = extractNalUnitTypeForAvc(packet.data[loc.offset]);
						hasFrameData ||= type >= 1 && type <= 5;
						if (type === AvcNalUnitType.AUD) {
							if (hasFrameData) break;
							else filteredNalUnits.length = 0;
						}
						if (!(type >= 20 && type <= 31)) filteredNalUnits.push(packet.data.subarray(loc.offset, loc.offset + loc.length));
					}
					if (!this.decoderConfig.description) for (let i = 0; i < filteredNalUnits.length; i++) {
						const nalUnit = filteredNalUnits[i];
						if (extractNalUnitTypeForAvc(nalUnit[0]) !== AvcNalUnitType.SPS) continue;
						const sps = parseAvcSps(nalUnit);
						if (sps && sps.maxDecFrameBuffering !== 0 && sps.bitstreamRestrictionFlag !== 1) filteredNalUnits[i] = addAvcBitstreamRestriction(sps);
						break;
					}
					const newData = concatAvcNalUnits(filteredNalUnits, this.decoderConfig);
					packet = new EncodedPacket(newData, packet.type, packet.timestamp, packet.duration);
				} else if (this.codec === "hevc") {
					const sanitizedData = sanitizeHevcPacketForChromium(packet.data, this.decoderConfig);
					if (sanitizedData) packet = new EncodedPacket(sanitizedData, packet.type, packet.timestamp, packet.duration);
				}
			}
			this.decoder.decode(packet.toEncodedVideoChunk());
			this.decodeAlphaData(packet);
		}
		this.currentPacketIndex++;
	}
	decodeAlphaData(packet) {
		if (!packet.sideData.alpha) {
			this.pushNullAlphaFrame();
			return;
		}
		if (!this.merger) this.merger = new ColorAlphaMerger();
		if (!this.alphaDecoder) {
			const alphaHandler = (frame) => {
				if (this.colorQueue.length > 0) {
					const colorFrame = this.colorQueue.shift();
					assert(colorFrame !== void 0);
					this.mergeAlpha(colorFrame, frame);
				} else this.alphaQueue.push(frame);
				this.decodedAlphaChunkCount++;
				while (this.nullAlphaFrameQueue.length > 0 && this.nullAlphaFrameQueue[0] === this.decodedAlphaChunkCount) {
					this.nullAlphaFrameQueue.shift();
					if (this.colorQueue.length > 0) {
						const colorFrame = this.colorQueue.shift();
						assert(colorFrame !== void 0);
						this.mergeAlpha(colorFrame, null);
					} else this.alphaQueue.push(null);
				}
				this.alphaDecoderQueueSize--;
			};
			const stack = (/* @__PURE__ */ new Error("Decoding error")).stack;
			this.alphaDecoder = new VideoDecoder({
				output: (frame) => {
					try {
						alphaHandler(frame);
					} catch (error) {
						this.onError(error);
					}
				},
				error: (error) => {
					error.stack = stack;
					this.onError(error);
				}
			});
			this.alphaDecoder.configure({
				...this.decoderConfig,
				colorSpace: {
					fullRange: true,
					matrix: "bt709",
					primaries: "bt709",
					transfer: "bt709"
				}
			});
		}
		const type = determineVideoPacketType(this.codec, this.decoderConfig, packet.sideData.alpha);
		if (!this.alphaHadKeyframe) this.alphaHadKeyframe = type === "key";
		if (this.alphaHadKeyframe) {
			if (this.codec === "hevc" && this.currentAlphaPacketIndex > 0 && !this.alphaRaslSkipped) {
				if (this.hasHevcRaslPicture(packet.sideData.alpha)) {
					this.pushNullAlphaFrame();
					return;
				}
				this.alphaRaslSkipped = true;
			}
			this.currentAlphaPacketIndex++;
			this.alphaDecoder.decode(packet.alphaToEncodedVideoChunk(type ?? packet.type));
			this.alphaDecoderQueueSize++;
		} else this.pushNullAlphaFrame();
	}
	pushNullAlphaFrame() {
		if (this.alphaDecoderQueueSize === 0) this.alphaQueue.push(null);
		else this.nullAlphaFrameQueue.push(this.decodedAlphaChunkCount + this.alphaDecoderQueueSize);
	}
	/**
	* If we're using HEVC, we need to make sure to skip any RASL slices that follow a non-IDR key frame such as
	* CRA_NUT. This is because RASL slices cannot be decoded without data before the CRA_NUT. Browsers behave
	* differently here: Chromium drops the packets, Safari throws a decoder error. Either way, it's not good
	* and causes bugs upstream. So, let's take the dropping into our own hands.
	*/
	hasHevcRaslPicture(packetData) {
		for (const loc of iterateHevcNalUnits(packetData, this.decoderConfig)) {
			const type = extractNalUnitTypeForHevc(packetData[loc.offset]);
			if (type === HevcNalUnitType.RASL_N || type === HevcNalUnitType.RASL_R) return true;
		}
		return false;
	}
	/** Handler for the WebCodecs VideoDecoder for ironing out browser differences. */
	sampleHandler(sample) {
		if (isWebKit()) {
			if (this.sampleQueue.length > 0 && sample.timestamp >= last(this.sampleQueue).timestamp) {
				for (const sample of this.sampleQueue) this.finalizeAndEmitSample(sample);
				this.sampleQueue.length = 0;
			}
			insertSorted(this.sampleQueue, sample, (x) => x.timestamp);
		} else {
			const timestamp = this.inputTimestamps.shift();
			assert(timestamp !== void 0);
			sample.setTimestamp(timestamp);
			this.finalizeAndEmitSample(sample);
		}
	}
	finalizeAndEmitSample(sample) {
		sample.setTimestamp(Math.round(sample.timestamp * this.timeResolution) / this.timeResolution);
		sample.setDuration(Math.round(sample.duration * this.timeResolution) / this.timeResolution);
		sample.setRotation(this.rotation);
		sample.setFlip(this.flip);
		this.onSample(sample);
	}
	async mergeAlpha(color, alpha) {
		const resolver = promiseWithResolvers();
		this.mergeAlphaPromises.push(resolver.promise);
		const result = { sample: null };
		this.finalSamples.push(result);
		try {
			if (!alpha) result.sample = new VideoSample(color);
			else {
				assert(this.merger);
				const finalFrame = await this.merger.merge(color, alpha);
				result.sample = new VideoSample(finalFrame);
			}
			while (this.finalSamples.length > 0 && this.finalSamples[0].sample !== null) {
				const next = this.finalSamples.shift();
				this.sampleHandler(next.sample);
			}
		} catch (error) {
			removeItem(this.finalSamples, result);
			this.onError(error);
		} finally {
			removeItem(this.mergeAlphaPromises, resolver.promise);
			resolver.resolve();
		}
	}
	async flush() {
		if (this.customDecoder) await this.customDecoderCallSerializer.call(() => this.customDecoder.flush());
		else {
			assert(this.decoder);
			await Promise.all([this.decoder.flush(), this.alphaDecoder?.flush()]);
			await Promise.all(this.mergeAlphaPromises);
			this.colorQueue.forEach((x) => x.close());
			this.colorQueue.length = 0;
			this.alphaQueue.forEach((x) => x?.close());
			this.alphaQueue.length = 0;
			this.alphaHadKeyframe = false;
			this.decodedAlphaChunkCount = 0;
			this.alphaDecoderQueueSize = 0;
			this.nullAlphaFrameQueue.length = 0;
			this.currentAlphaPacketIndex = 0;
			this.alphaRaslSkipped = false;
		}
		if (isWebKit()) {
			for (const sample of this.sampleQueue) this.finalizeAndEmitSample(sample);
			this.sampleQueue.length = 0;
		}
		this.currentPacketIndex = 0;
		this.raslSkipped = false;
	}
	close() {
		if (this.customDecoder) this.customDecoderCallSerializer.call(() => this.customDecoder.close());
		else {
			assert(this.decoder);
			if (this.decoder.state !== "closed") this.decoder.close();
			if (this.alphaDecoder && this.alphaDecoder.state !== "closed") this.alphaDecoder.close();
			this.colorQueue.forEach((x) => x.close());
			this.colorQueue.length = 0;
			this.alphaQueue.forEach((x) => x?.close());
			this.alphaQueue.length = 0;
			this.merger?.close();
		}
		for (const sample of this.sampleQueue) sample.close();
		this.sampleQueue.length = 0;
	}
};
var mergerWorkerUrl = null;
/** Utility class that merges together color and alpha information on the CPU in a pool of workers. */
var ColorAlphaMerger = class {
	constructor() {
		this.workers = [];
		this.nextWorkerIndex = 0;
		this.pendingRequests = /* @__PURE__ */ new Map();
		this.nextRequestId = 0;
	}
	merge(color, alpha) {
		if (this.workers.length === 0) {
			if (!mergerWorkerUrl) {
				const blob = new Blob([`(${colorAlphaMergerWorkerCode.toString()})()`], { type: "application/javascript" });
				mergerWorkerUrl = URL.createObjectURL(blob);
			}
			const poolSize = clamp(navigator.hardwareConcurrency, 1, 4);
			for (let i = 0; i < poolSize; i++) {
				const worker = new Worker(mergerWorkerUrl);
				worker.addEventListener("message", (event) => {
					const data = event.data;
					const pending = this.pendingRequests.get(data.id);
					if (!pending) return;
					this.pendingRequests.delete(data.id);
					if ("error" in data) pending.reject(new Error(data.error));
					else pending.resolve(data.frame);
				});
				worker.addEventListener("error", (event) => {
					const error = new Error(event.message || "Color/alpha merge worker error.");
					for (const pending of this.pendingRequests.values()) pending.reject(error);
					this.pendingRequests.clear();
				});
				this.workers.push(worker);
			}
		}
		const id = this.nextRequestId++;
		const pending = promiseWithResolvers();
		this.pendingRequests.set(id, pending);
		const worker = this.workers[this.nextWorkerIndex];
		this.nextWorkerIndex = (this.nextWorkerIndex + 1) % this.workers.length;
		worker.postMessage({
			id,
			color,
			alpha
		}, { transfer: [color, alpha] });
		return pending.promise;
	}
	close() {
		for (const worker of this.workers) worker.terminate();
		this.workers.length = 0;
		const error = /* @__PURE__ */ new Error("Color/alpha merger closed.");
		for (const pending of this.pendingRequests.values()) pending.reject(error);
		this.pendingRequests.clear();
	}
};
var colorAlphaMergerWorkerCode = () => {
	let cpuAlphaBuffer = null;
	let cpuColorBuffer = null;
	let chain = Promise.resolve();
	self.addEventListener("message", (event) => {
		const { id, color, alpha } = event.data;
		chain = chain.then(async () => {
			try {
				const frame = await merge(color, alpha);
				self.postMessage({
					id,
					frame
				}, { transfer: [frame] });
			} catch (error) {
				self.postMessage({
					id,
					error: error.message
				});
			} finally {
				color.close();
				alpha.close();
			}
		});
	});
	const merge = async (color, alpha) => {
		const format = color.format;
		const alphaFormat = alpha.format;
		if (!format || !alphaFormat) throw new Error("CPU color/alpha merging requires a known VideoFrame format.");
		const colorIs10 = format.includes("P10");
		const colorIs12 = format.includes("P12");
		const alphaIs10 = alphaFormat.includes("P10");
		const alphaIs12 = alphaFormat.includes("P12");
		if (alphaIs10 !== colorIs10 || alphaIs12 !== colorIs12) throw new Error(`CPU color/alpha merging requires the alpha frame to have the same bit depth as the color frame (color: '${format}', alpha: '${alphaFormat}').`);
		if (format === "RGBX" || format === "RGBA" || format === "BGRX" || format === "BGRA") return await mergeInterleavedRgba(color, alpha, format);
		else if (format === "I420" || format === "I420P10" || format === "I420P12" || format === "I422" || format === "I422P10" || format === "I422P12" || format === "I444" || format === "I444P10" || format === "I444P12") return await mergePlanarYuv(color, alpha, format);
		else if (format === "NV12") return await mergeNv12(color, alpha);
		throw new Error(`CPU color/alpha merging does not support format '${format}'.`);
	};
	const mergeInterleavedRgba = async (color, alpha, format) => {
		const width = color.visibleRect?.width ?? color.codedWidth;
		const height = color.visibleRect?.height ?? color.codedHeight;
		const pixelCount = width * height;
		const output = new Uint8Array(pixelCount * 4);
		await color.copyTo(output);
		const alphaY = await readAlpha(alpha, width, height, 1);
		for (let i = 0, j = 3; i < pixelCount; i++, j += 4) output[j] = alphaY[i];
		const init = {
			format: format === "RGBX" || format === "RGBA" ? "RGBA" : "BGRA",
			codedWidth: width,
			codedHeight: height,
			timestamp: color.timestamp,
			duration: color.duration ?? void 0,
			transfer: [output.buffer]
		};
		return new VideoFrame(output, init);
	};
	const mergePlanarYuv = async (color, alpha, format) => {
		const width = color.visibleRect?.width ?? color.codedWidth;
		const height = color.visibleRect?.height ?? color.codedHeight;
		const is10 = format.includes("P10");
		const is12 = format.includes("P12");
		const bytesPerSample = is10 || is12 ? 2 : 1;
		let chromaW;
		let chromaH;
		if (format.startsWith("I420")) {
			chromaW = Math.ceil(width / 2);
			chromaH = Math.ceil(height / 2);
		} else if (format.startsWith("I422")) {
			chromaW = Math.ceil(width / 2);
			chromaH = height;
		} else {
			chromaW = width;
			chromaH = height;
		}
		const ySamples = width * height;
		const uvSamples = chromaW * chromaH;
		const yBytes = ySamples * bytesPerSample;
		const uvBytes = uvSamples * bytesPerSample;
		const aBytes = ySamples * bytesPerSample;
		const outputBytes = yBytes + 2 * uvBytes + aBytes;
		const output = new Uint8Array(outputBytes);
		await color.copyTo(output);
		const alphaY = await readAlpha(alpha, width, height, bytesPerSample);
		const aOffset = yBytes + 2 * uvBytes;
		output.set(alphaY, aOffset);
		const init = {
			format: format.slice(0, 4) + "A" + format.slice(4),
			codedWidth: width,
			codedHeight: height,
			timestamp: color.timestamp,
			duration: color.duration ?? void 0,
			transfer: [output.buffer]
		};
		return new VideoFrame(output, init);
	};
	const mergeNv12 = async (color, alpha) => {
		const width = color.visibleRect?.width ?? color.codedWidth;
		const height = color.visibleRect?.height ?? color.codedHeight;
		const ySize = width * height;
		const uvSize = Math.ceil(width / 2) * Math.ceil(height / 2);
		const sourceSize = color.allocationSize();
		if (!cpuColorBuffer || cpuColorBuffer.byteLength !== sourceSize) cpuColorBuffer = new Uint8Array(sourceSize);
		await color.copyTo(cpuColorBuffer);
		const output = new Uint8Array(ySize + 2 * uvSize + ySize);
		output.set(cpuColorBuffer.subarray(0, ySize), 0);
		const uOffset = ySize;
		const vOffset = ySize + uvSize;
		const uvStart = ySize;
		for (let i = 0; i < uvSize; i++) {
			output[uOffset + i] = cpuColorBuffer[uvStart + i * 2];
			output[vOffset + i] = cpuColorBuffer[uvStart + i * 2 + 1];
		}
		const alphaY = await readAlpha(alpha, width, height, 1);
		output.set(alphaY, ySize + 2 * uvSize);
		const init = {
			format: "I420A",
			codedWidth: width,
			codedHeight: height,
			timestamp: color.timestamp,
			duration: color.duration ?? void 0,
			transfer: [output.buffer]
		};
		return new VideoFrame(output, init);
	};
	const readAlpha = async (alpha, width, height, bytesPerSample) => {
		const size = alpha.allocationSize();
		if (!cpuAlphaBuffer || cpuAlphaBuffer.byteLength !== size) cpuAlphaBuffer = new Uint8Array(size);
		await alpha.copyTo(cpuAlphaBuffer);
		const format = alpha.format;
		if (format === "RGBA" || format === "BGRA" || format === "RGBX" || format === "BGRX") {
			const rOffset = format === "RGBA" || format === "RGBX" ? 0 : 2;
			const pixelCount = width * height;
			for (let i = 0; i < pixelCount; i++) cpuAlphaBuffer[i] = cpuAlphaBuffer[i * 4 + rOffset];
			return cpuAlphaBuffer.subarray(0, pixelCount);
		} else {
			const yPlane = cpuAlphaBuffer.subarray(0, width * height * bytesPerSample);
			if (alpha.colorSpace.fullRange === false) {
				const bitDepth = format.includes("P12") ? 12 : format.includes("P10") ? 10 : 8;
				const low = 16 << bitDepth - 8;
				const high = 235 << bitDepth - 8;
				const max = (1 << bitDepth) - 1;
				const samples = bytesPerSample === 2 ? new Uint16Array(yPlane.buffer, 0, width * height) : yPlane;
				for (let i = 0; i < samples.length; i++) {
					const value = Math.round((samples[i] - low) * max / (high - low));
					samples[i] = Math.min(Math.max(value, 0), max);
				}
			}
			return yPlane;
		}
	};
};
var validateVideoSinkDecoderOptions = (decoderOptions) => {
	if (!decoderOptions || typeof decoderOptions !== "object") throw new TypeError("decoderOptions must be an object.");
	if (decoderOptions.hardwareAcceleration !== void 0 && ![
		"no-preference",
		"prefer-hardware",
		"prefer-software"
	].includes(decoderOptions.hardwareAcceleration)) throw new TypeError("decoderOptions.hardwareAcceleration, when provided, must be 'no-preference', 'prefer-hardware' or 'prefer-software'.");
	if (decoderOptions.optimizeForLatency !== void 0 && typeof decoderOptions.optimizeForLatency !== "boolean") throw new TypeError("decoderOptions.optimizeForLatency, when provided, must be a boolean.");
};
/**
* A sink that retrieves decoded video samples (video frames) from a video track.
* @group Media sinks
* @public
*/
var VideoSampleSink = class extends BaseMediaSampleSink {
	/** Creates a new {@link VideoSampleSink} for the given {@link InputVideoTrack}. */
	constructor(videoTrack, decoderOptions = {}) {
		if (!(videoTrack instanceof InputVideoTrack)) throw new TypeError("videoTrack must be an InputVideoTrack.");
		validateVideoSinkDecoderOptions(decoderOptions);
		super();
		this._track = videoTrack;
		this._decoderOptions = decoderOptions;
	}
	/** @internal */
	async _createDecoder(onSample, onError) {
		if (!await this._track.canDecode()) {
			if (typeof VideoDecoder === "undefined") throw new Error(missingWebCodecsClassMessage("VideoDecoder"));
			throw new Error("This video track cannot be decoded in this environment. Make sure to check decodability before using a track.");
		}
		const codec = await this._track.getCodec();
		const rotation = await this._track.getRotation();
		const flip = await this._track.getFlip();
		let decoderConfig = await this._track.getDecoderConfig();
		const timeResolution = await this._track.getTimeResolution();
		assert(codec && decoderConfig);
		decoderConfig = {
			...decoderConfig,
			hardwareAcceleration: this._decoderOptions.hardwareAcceleration,
			optimizeForLatency: this._decoderOptions.optimizeForLatency
		};
		return new VideoDecoderWrapper(onSample, onError, codec, decoderConfig, rotation, flip, timeResolution);
	}
	/** @internal */
	_createPacketSink() {
		return new EncodedPacketSink(this._track);
	}
	/**
	* Retrieves the video sample (frame) corresponding to the given timestamp, in seconds. More specifically, returns
	* the last video sample (in presentation order) with a start timestamp less than or equal to the given timestamp.
	* Returns null if the timestamp is before the track's first timestamp.
	*
	* @param timestamp - The timestamp used for retrieval, in seconds.
	* @param options - Options used for the underlying packet retrieval.
	*/
	async getSample(timestamp, options = {}) {
		validateTimestamp(timestamp);
		for await (const sample of this.mediaSamplesAtTimestamps([timestamp], options)) return sample;
		throw new Error("Internal error: Iterator returned nothing.");
	}
	/**
	* Creates an async iterator that yields the video samples (frames) of this track in presentation order. This method
	* will intelligently pre-decode a few frames ahead to enable fast iteration.
	*
	* @param startTimestamp - The timestamp in seconds at which to start yielding samples (inclusive).
	* @param endTimestamp - The timestamp in seconds at which to stop yielding samples (exclusive).
	* @param options - Options used for the underlying packet retrieval.
	*/
	samples(startTimestamp, endTimestamp, options = {}) {
		return this.mediaSamplesInRange(startTimestamp, endTimestamp, options);
	}
	/**
	* Creates an async iterator that yields a video sample (frame) for each timestamp in the argument. This method
	* uses an optimized decoding pipeline if these timestamps are monotonically sorted, decoding each packet at most
	* once, and is therefore more efficient than manually getting the sample for every timestamp. The iterator may
	* yield null if no frame is available for a given timestamp.
	*
	* This method is good for sparse access of media data. If you want primarily sequential media access, prefer
	* {@link VideoSampleSink.samples} instead.
	*
	* @param timestamps - An iterable or async iterable of timestamps in seconds.
	* @param options - Options used for the underlying packet retrieval.
	*/
	samplesAtTimestamps(timestamps, options = {}) {
		return this.mediaSamplesAtTimestamps(timestamps, options);
	}
};
/**
* A sink that renders video samples (frames) of the given video track to canvases. This is often more useful than
* directly retrieving frames, as it comes with common preprocessing steps such as resizing or applying rotation and
* flip metadata.
*
* This sink will yield `HTMLCanvasElement`s when in a DOM context, and `OffscreenCanvas`es otherwise.
*
* @group Media sinks
* @public
*/
var CanvasSink = class {
	/** Creates a new {@link CanvasSink} for the given {@link InputVideoTrack}. */
	constructor(videoTrack, options = {}) {
		/** @internal */
		this._rotation = 0;
		/** @internal */
		this._flip = false;
		/** @internal */
		this._initPromise = null;
		/** @internal */
		this._nextCanvasIndex = 0;
		if (!(videoTrack instanceof InputVideoTrack)) throw new TypeError("videoTrack must be an InputVideoTrack.");
		if (options && typeof options !== "object") throw new TypeError("options must be an object.");
		if (options.alpha !== void 0 && typeof options.alpha !== "boolean") throw new TypeError("options.alpha, when provided, must be a boolean.");
		if (options.width !== void 0 && (!Number.isInteger(options.width) || options.width <= 0)) throw new TypeError("options.width, when defined, must be a positive integer.");
		if (options.height !== void 0 && (!Number.isInteger(options.height) || options.height <= 0)) throw new TypeError("options.height, when defined, must be a positive integer.");
		if (options.fit !== void 0 && ![
			"fill",
			"contain",
			"cover"
		].includes(options.fit)) throw new TypeError("options.fit, when provided, must be one of \"fill\", \"contain\", or \"cover\".");
		if (options.width !== void 0 && options.height !== void 0 && options.fit === void 0) throw new TypeError("When both options.width and options.height are provided, options.fit must also be provided.");
		if (options.rotation !== void 0 && ![
			0,
			90,
			180,
			270
		].includes(options.rotation)) throw new TypeError("options.rotation, when provided, must be 0, 90, 180 or 270.");
		if (options.flip !== void 0 && typeof options.flip !== "boolean") throw new TypeError("options.flip, when provided, must be a boolean.");
		if (options.crop !== void 0) validateCropRectangle(options.crop, "options.");
		if (options.poolSize !== void 0 && (typeof options.poolSize !== "number" || !Number.isInteger(options.poolSize) || options.poolSize < 0)) throw new TypeError("poolSize must be a non-negative integer.");
		if (options.decoderOptions !== void 0) validateVideoSinkDecoderOptions(options.decoderOptions);
		this._videoTrack = videoTrack;
		this._alpha = options.alpha ?? false;
		this._options = options;
		this._fit = options.fit ?? "fill";
		this._videoSampleSink = new VideoSampleSink(videoTrack, options.decoderOptions);
		this._canvasPool = Array.from({ length: options.poolSize ?? 0 }, () => null);
	}
	/** @internal */
	_ensureInit() {
		return this._initPromise ??= (async () => {
			const options = this._options;
			const videoTrack = this._videoTrack;
			const rotation = options.rotation ?? await videoTrack.getRotation();
			const flip = options.flip ?? await videoTrack.getFlip();
			const squarePixelWidth = await videoTrack.getSquarePixelWidth();
			const squarePixelHeight = await videoTrack.getSquarePixelHeight();
			const [rotatedWidth, rotatedHeight] = rotation % 180 === 0 ? [squarePixelWidth, squarePixelHeight] : [squarePixelHeight, squarePixelWidth];
			let crop = options.crop;
			if (crop) crop = clampCropRectangle(crop, rotatedWidth, rotatedHeight);
			let [width, height] = crop ? [crop.width, crop.height] : [rotatedWidth, rotatedHeight];
			const originalAspectRatio = width / height;
			if (options.width !== void 0 && options.height === void 0) {
				width = options.width;
				height = Math.round(width / originalAspectRatio);
			} else if (options.width === void 0 && options.height !== void 0) {
				height = options.height;
				width = Math.round(height * originalAspectRatio);
			} else if (options.width !== void 0 && options.height !== void 0) {
				width = options.width;
				height = options.height;
			}
			this._width = width;
			this._height = height;
			this._rotation = rotation;
			this._flip = flip;
			this._crop = crop;
		})();
	}
	/** @internal */
	_videoSampleToWrappedCanvas(sample) {
		const width = this._width;
		const height = this._height;
		let canvas = this._canvasPool[this._nextCanvasIndex];
		let canvasIsNew = false;
		if (!canvas) {
			if (typeof document !== "undefined") {
				canvas = document.createElement("canvas");
				canvas.width = width;
				canvas.height = height;
			} else canvas = new OffscreenCanvas(width, height);
			if (this._canvasPool.length > 0) this._canvasPool[this._nextCanvasIndex] = canvas;
			canvasIsNew = true;
		}
		if (this._canvasPool.length > 0) this._nextCanvasIndex = (this._nextCanvasIndex + 1) % this._canvasPool.length;
		const context = canvas.getContext("2d", { alpha: this._alpha || isFirefox() });
		assert(context);
		sample._drawWithFitAndMipmapping(canvas, context, {
			fit: this._fit,
			rotation: this._rotation,
			flip: this._flip,
			crop: this._crop,
			targetIsFresh: canvasIsNew,
			fillBlack: !this._alpha && isFirefox()
		});
		const result = {
			canvas,
			timestamp: sample.timestamp,
			duration: sample.duration
		};
		sample.close();
		return result;
	}
	/**
	* Retrieves a canvas with the video frame corresponding to the given timestamp, in seconds. More specifically,
	* returns the last video frame (in presentation order) with a start timestamp less than or equal to the given
	* timestamp. Returns null if the timestamp is before the track's first timestamp.
	*
	* @param timestamp - The timestamp used for retrieval, in seconds.
	* @param options - Options used for the underlying packet retrieval.
	*/
	async getCanvas(timestamp, options) {
		validateTimestamp(timestamp);
		await this._ensureInit();
		const sample = await this._videoSampleSink.getSample(timestamp, options);
		return sample && this._videoSampleToWrappedCanvas(sample);
	}
	/**
	* Creates an async iterator that yields canvases with the video frames of this track in presentation order. This
	* method will intelligently pre-decode a few frames ahead to enable fast iteration.
	*
	* @param startTimestamp - The timestamp in seconds at which to start yielding canvases (inclusive).
	* @param endTimestamp - The timestamp in seconds at which to stop yielding canvases (exclusive).
	* @param options - Options used for the underlying packet retrieval.
	*/
	async *canvases(startTimestamp, endTimestamp, options) {
		await this._ensureInit();
		yield* mapAsyncGenerator(this._videoSampleSink.samples(startTimestamp, endTimestamp, options), (sample) => this._videoSampleToWrappedCanvas(sample));
	}
	/**
	* Creates an async iterator that yields a canvas for each timestamp in the argument. This method uses an optimized
	* decoding pipeline if these timestamps are monotonically sorted, decoding each packet at most once, and is
	* therefore more efficient than manually getting the canvas for every timestamp. The iterator may yield null if
	* no frame is available for a given timestamp.
	*
	* This method is good for sparse access of media data. If you want primarily sequential media access, prefer
	* {@link CanvasSink.canvases} instead.
	*
	* @param timestamps - An iterable or async iterable of timestamps in seconds.
	* @param options - Options used for the underlying packet retrieval.
	*/
	async *canvasesAtTimestamps(timestamps, options) {
		await this._ensureInit();
		yield* mapAsyncGenerator(this._videoSampleSink.samplesAtTimestamps(timestamps, options), (sample) => sample && this._videoSampleToWrappedCanvas(sample));
	}
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/input-track.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
/**
* Represents a media track in an input file.
* @group Input files & tracks
* @public
*/
var InputTrack = class InputTrack {
	/** @internal */
	constructor(input, backing) {
		this.input = input;
		this._backing = backing;
	}
	/** Returns true if and only if this track is a video track. */
	isVideoTrack() {
		return this instanceof InputVideoTrack;
	}
	/** Returns true if and only if this track is an audio track. */
	isAudioTrack() {
		return this instanceof InputAudioTrack;
	}
	/** The unique ID of this track in the input file. */
	get id() {
		return this._backing.getId();
	}
	/**
	* The 1-based index of this track among all tracks of the same type in the input file. For example, the first
	* video track has number 1, the second video track has number 2, and so on. The index refers to the order in
	* which the tracks are returned by {@link Input.getTracks}.
	*/
	get number() {
		return this._backing.getNumber();
	}
	/**
	* Returns the identifier of the codec used internally by the container. It is not homogenized by Mediabunny
	* and depends entirely on the container format.
	*
	* This method can be used to determine the codec of a track in case Mediabunny doesn't know that codec.
	*
	* - For ISOBMFF files, this resolves to the name of the Sample Description Box (e.g. `'avc1'`).
	* - For Matroska files, this resolves to the value of the `CodecID` element.
	* - For WAVE files, this resolves to the value of the format tag in the `'fmt '` chunk.
	* - For ADTS files, this resolves to the `MPEG-4 Audio Object Type`.
	* - For MPEG-TS files, this resolves to the `streamType` value from the Program Map Table.
	* - In all other cases, this resolves to `null`.
	*/
	async getInternalCodecId() {
		return this._backing.getInternalCodecId();
	}
	/**
	* See {@link InputTrack.getInternalCodecId}.
	* @deprecated Use {@link InputTrack.getInternalCodecId} instead.
	*/
	get internalCodecId() {
		return requireSync(this._backing.getInternalCodecId(), "internalCodecId", "getInternalCodecId");
	}
	/**
	* Returns the ISO 639-2/T language code for this track. If the language is unknown, this resolves to `'und'`
	* (undetermined).
	*/
	async getLanguageCode() {
		return this._backing.getLanguageCode();
	}
	/**
	* The ISO 639-2/T language code for this track. If the language is unknown, this field is `'und'` (undetermined).
	* @deprecated Use {@link InputTrack.getLanguageCode} instead.
	*/
	get languageCode() {
		return requireSync(this._backing.getLanguageCode(), "languageCode", "getLanguageCode");
	}
	/** Returns the user-defined name for this track. */
	async getName() {
		return this._backing.getName();
	}
	/**
	* A user-defined name for this track.
	* @deprecated Use {@link InputTrack.getName} instead.
	*/
	get name() {
		return requireSync(this._backing.getName(), "name", "getName");
	}
	/**
	* Returns a positive number x such that all timestamps and durations of all packets of this track are
	* integer multiples of 1/x.
	*/
	async getTimeResolution() {
		return this._backing.getTimeResolution();
	}
	/**
	* A positive number x such that all timestamps and durations of all packets of this track are
	* integer multiples of 1/x.
	* @deprecated Use {@link InputTrack.getTimeResolution} instead.
	*/
	get timeResolution() {
		return requireSync(this._backing.getTimeResolution(), "timeResolution", "getTimeResolution");
	}
	/**
	* Returns whether the timestamps of this track are relative to the Unix epoch (January 1, 1970 00:00:00 UTC).
	* When `true`, each timestamp maps to a definitive point in time.
	*/
	async isRelativeToUnixEpoch() {
		return this._backing.isRelativeToUnixEpoch();
	}
	/**
	* Returns the Unix time (in seconds since January 1, 1970 00:00:00 UTC) that the given track timestamp (in seconds)
	* maps to, or `null` if there is no such mapping. This provides a piecewise-continuous mapping from this track's
	* timestamp space into wall-clock time. Such mapping exists, for example, for HLS playlists with
	* `#EXT-X-PROGRAM-DATE-TIME` tags present.
	*
	* This mapping can be available even when {@link InputTrack.isRelativeToUnixEpoch} is `false`, for example for HLS
	* streams with program date time information but with {@link HlsInputFormatOptions.offsetTimestampsByDateTime}
	* set to `false`.
	*/
	async getUnixTimeForTimestamp(timestamp) {
		return this._backing.getUnixTimeForTimestamp(timestamp);
	}
	/**
	* Whether the track's timestamps can be mapped to Unix wall clock time via
	* {@link InputTrack.getUnixTimeForTimestamp}.
	*/
	async hasUnixTimeMapping() {
		return await this._backing.getUnixTimeForTimestamp(await this.getFirstTimestamp()) !== null;
	}
	/** Returns the track's disposition, i.e. information about its intended usage. */
	async getDisposition() {
		return this._backing.getDisposition();
	}
	/**
	* The track's disposition, i.e. information about its intended usage.
	* @deprecated Use {@link InputTrack.getDisposition} instead.
	*/
	get disposition() {
		return requireSync(this._backing.getDisposition(), "disposition", "getDisposition");
	}
	/**
	* Returns the peak bitrate of the track in bits per second, as specified in the track's metadata. This might not
	* match the actual media data's bitrate.
	*/
	async getBitrate() {
		return this._backing.getBitrate();
	}
	/**
	* Returns the average bitrate of the track in bits per second, as specified in the track's metadata. This might
	* not match the actual media data's bitrate.
	*/
	async getAverageBitrate() {
		return this._backing.getAverageBitrate();
	}
	/**
	* Returns the start timestamp of the first packet of this track, in seconds. While often near zero, this value
	* may be positive or even negative. A negative starting timestamp means the track's timing has been offset. Samples
	* with a negative timestamp should not be presented.
	*/
	async getFirstTimestamp() {
		return (await this._backing.getFirstPacket({ metadataOnly: true }))?.timestamp ?? 0;
	}
	/**
	* Returns the end timestamp of the last packet of this track, in seconds.
	*
	* By default, when the underlying media is live, this method will only resolve once the live stream ends. If you
	* want to query the current end timestamp of the stream, set {@link PacketRetrievalOptions.skipLiveWait} to `true`
	* in the options.
	*/
	async computeDuration(options) {
		const lastPacket = await this._backing.getPacket(Infinity, {
			metadataOnly: true,
			...options
		});
		const result = (lastPacket?.timestamp ?? 0) + (lastPacket?.duration ?? 0);
		return roundToDivisor(result, await this.getTimeResolution());
	}
	/**
	* Gets the duration (end timestamp) in seconds of this track from metadata stored in the file. This value may be
	* approximate or diverge from the actual, precise duration returned by `.computeDuration()`, but compared to that
	* method, this method is cheaper. When the duration cannot be determined from the file metadata, `null`
	* is returned.
	*
	* By default, when the underlying media is live, this method will only resolve once the live stream
	* ends. If you want to query the current duration of the media, set
	* {@link DurationMetadataRequestOptions.skipLiveWait} to `true` in the options.
	*/
	async getDurationFromMetadata(options = {}) {
		return this._backing.getDurationFromMetadata(options);
	}
	/**
	* Computes aggregate packet statistics for this track, such as average packet rate or bitrate.
	*
	* @param targetPacketCount - This optional parameter sets a target for how many packets this method must have
	* looked at before it can return early; this means, you can use it to aggregate only a subset (prefix) of all
	* packets. This is very useful for getting a great estimate of video frame rate without having to scan through the
	* entire file.
	*
	* By default, when the underlying media is live and `targetPacketCount` is not set, this method will only resolve
	* once the live stream ends. If you want to query the current packet statistics of the stream, set
	* {@link PacketRetrievalOptions.skipLiveWait} to `true` in the options.
	*/
	async computePacketStats(targetPacketCount = Infinity, options) {
		const sink = new EncodedPacketSink(this);
		let startTimestamp = Infinity;
		let endTimestamp = -Infinity;
		let packetCount = 0;
		let totalPacketBytes = 0;
		for await (const packet of sink.packets(void 0, void 0, {
			metadataOnly: true,
			...options
		})) {
			if (packetCount >= targetPacketCount && packet.timestamp >= endTimestamp) break;
			startTimestamp = Math.min(startTimestamp, packet.timestamp);
			endTimestamp = Math.max(endTimestamp, packet.timestamp + packet.duration);
			packetCount++;
			totalPacketBytes += packet.byteLength;
		}
		return {
			packetCount,
			averagePacketRate: packetCount ? Number((packetCount / (endTimestamp - startTimestamp)).toPrecision(16)) : 0,
			averageBitrate: packetCount ? Number((8 * totalPacketBytes / (endTimestamp - startTimestamp)).toPrecision(16)) : 0
		};
	}
	/**
	* Whether or not this track is currently live, meaning the media's end is still unknown.
	*
	* The value returned by this method may change over time as the track stops being live. To keep track of the
	* track's live status, poll this method at the track's refresh interval
	* via {@link InputTrack.getLiveRefreshInterval}.
	*/
	async isLive() {
		return await this._backing.getLiveRefreshInterval() !== null;
	}
	/**
	* Returns the track's live refresh interval in seconds, or `null` if the track is not live. This interval describes
	* the time it takes, on average, for new live media data to become available.
	*/
	async getLiveRefreshInterval() {
		return this._backing.getLiveRefreshInterval();
	}
	/**
	* Returns `true` if this track can be paired with the given track. Two tracks being pairable means they can be
	* presented (displayed) together.
	*
	* Returns `false` if `other` equals `this`.
	*/
	canBePairedWith(other) {
		if (!(other instanceof InputTrack)) throw new TypeError("other must be an InputTrack.");
		if (this.input !== other.input || this === other) return false;
		return (this._backing.getPairingMask() & other._backing.getPairingMask()) !== 0n;
	}
	/**
	* Gets the list of other tracks that can be paired with this track. An optional query can be provided to narrow
	* down the results.
	*/
	async getPairableTracks(query) {
		return this.input.getTracks(mergeInputTrackQueries({ filter: (t) => t.canBePairedWith(this) }, query));
	}
	/**
	* Gets the list of other video tracks that can be paired with this track. An optional query can be provided to
	* narrow down the results.
	*/
	async getPairableVideoTracks(query) {
		return this.input.getVideoTracks(mergeInputTrackQueries({ filter: (t) => t.canBePairedWith(this) }, query));
	}
	/**
	* Gets the list of other audio tracks that can be paired with this track. An optional query can be provided to
	* narrow down the results.
	*/
	async getPairableAudioTracks(query) {
		return this.input.getAudioTracks(mergeInputTrackQueries({ filter: (t) => t.canBePairedWith(this) }, query));
	}
	/** Returns the primary track that can be paired with this track, optionally steered by the provided query. */
	async getPrimaryPairableVideoTrack(query) {
		return this.input.getPrimaryVideoTrack(mergeInputTrackQueries({ filter: (t) => t.canBePairedWith(this) }, query));
	}
	/** Returns the primary track that can be paired with this track, optionally steered by the provided query. */
	async getPrimaryPairableAudioTrack(query) {
		return this.input.getPrimaryAudioTrack(mergeInputTrackQueries({ filter: (t) => t.canBePairedWith(this) }, query));
	}
	/** Returns `true` if there is another track that can be paired with this track. */
	async hasPairableTrack(predicate) {
		predicate &&= toValidatedPredicate(predicate);
		const tracks = await this.input.getTracks();
		for (const track of tracks) {
			if (!this.canBePairedWith(track)) continue;
			if (!predicate || await predicate(track)) return true;
		}
		return false;
	}
	/** Returns `true` if there is a video track that can be paired with this track. */
	hasPairableVideoTrack(predicate) {
		predicate &&= toValidatedPredicate(predicate);
		return this.hasPairableTrack(async (x) => x.isVideoTrack() && (!predicate || await predicate(x)));
	}
	/** Returns `true` if there is an audio track that can be paired with this track. */
	hasPairableAudioTrack(predicate) {
		predicate &&= toValidatedPredicate(predicate);
		return this.hasPairableTrack(async (x) => x.isAudioTrack() && (!predicate || await predicate(x)));
	}
};
var requireSync = (value, getterName, asyncName) => {
	if (isThenable(value)) throw new Error(`'${getterName}' is deprecated and not available synchronously for this track. Use the preferred '${asyncName}()' instead.`);
	return value;
};
var toValidatedPredicate = (predicate) => {
	if (predicate !== void 0 && typeof predicate !== "function") throw new TypeError("predicate, when provided, must be a function.");
	return predicate ? (track) => {
		const handle = (result) => {
			if (typeof result !== "boolean") throw new TypeError("predicate must return or resolve to a boolean value.");
			return result;
		};
		const result = predicate(track);
		if (isThenable(result)) return result.then(handle);
		return handle(result);
	} : void 0;
};
/**
* Represents a video track in an input file.
* @group Input files & tracks
* @public
*/
var InputVideoTrack = class extends InputTrack {
	/** @internal */
	constructor(input, backing) {
		super(input, backing);
		/** @internal */
		this._pixelAspectRatioCache = null;
	}
	get type() {
		return "video";
	}
	/** The codec of the track's packets. */
	async getCodec() {
		return this._backing.getCodec();
	}
	/**
	* The codec of the track's packets.
	* @deprecated Use {@link InputVideoTrack.getCodec} instead.
	*/
	get codec() {
		return requireSync(this._backing.getCodec(), "codec", "getCodec");
	}
	async hasOnlyKeyPackets() {
		return await this._backing.getHasOnlyKeyPackets?.() ?? await this._backing.getCodec() === "prores";
	}
	/** Returns the width in pixels of the track's coded samples, before any transformations or rotations. */
	async getCodedWidth() {
		return this._backing.getCodedWidth();
	}
	/**
	* The width in pixels of the track's coded samples, before any transformations or rotations.
	* @deprecated Use {@link InputVideoTrack.getCodedWidth} instead.
	*/
	get codedWidth() {
		return requireSync(this._backing.getCodedWidth(), "codedWidth", "getCodedWidth");
	}
	/** Returns the height in pixels of the track's coded samples, before any transformations or rotations. */
	async getCodedHeight() {
		return this._backing.getCodedHeight();
	}
	/**
	* The height in pixels of the track's coded samples, before any transformations or rotations.
	* @deprecated Use {@link InputVideoTrack.getCodedHeight} instead.
	*/
	get codedHeight() {
		return requireSync(this._backing.getCodedHeight(), "codedHeight", "getCodedHeight");
	}
	/**
	* Returns the row-major 3x3 affine transformation matrix that is used to transform the raw video frames before they
	* are displayed. The raw frames are assumed to be placed with their top-left corner at the origin (0,0).
	*
	* Usually, this matrix models a rotation and a flip. Depending on the file, it may also contain a translation
	* component. When displaying video, you should typically ignore the translation component and display the center of
	* the transformed frame in the center of the viewport.
	*/
	async getTransformationMatrix() {
		return this._backing.getTransformationMatrix();
	}
	/**
	* Returns the angle in degrees by which the track's frames should be rotated (clockwise). The rotation is
	* applied before flipping.
	*/
	async getRotation() {
		return extractRotationFromMatrix(await this._backing.getTransformationMatrix());
	}
	/**
	* The angle in degrees by which the track's frames should be rotated (clockwise).
	* @deprecated Use {@link InputVideoTrack.getRotation} instead.
	*/
	get rotation() {
		return extractRotationFromMatrix(requireSync(this._backing.getTransformationMatrix(), "rotation", "getRotation"));
	}
	/**
	* Returns whether the track's frames should be flipped horizontally (about the vertical axis), after rotation.
	*/
	async getFlip() {
		return matrixIsFlipped(await this._backing.getTransformationMatrix());
	}
	/**
	* Returns the width of the track's frames in square pixels, adjusted for pixel aspect ratio but before rotation.
	*/
	async getSquarePixelWidth() {
		return this._backing.getSquarePixelWidth();
	}
	/**
	* The width of the track's frames in square pixels, adjusted for pixel aspect ratio but before rotation.
	* @deprecated Use {@link InputVideoTrack.getSquarePixelWidth} instead.
	*/
	get squarePixelWidth() {
		return requireSync(this._backing.getSquarePixelWidth(), "squarePixelWidth", "getSquarePixelWidth");
	}
	/**
	* Returns the height of the track's frames in square pixels, adjusted for pixel aspect ratio but before rotation.
	*/
	async getSquarePixelHeight() {
		return this._backing.getSquarePixelHeight();
	}
	/**
	* The height of the track's frames in square pixels, adjusted for pixel aspect ratio but before rotation.
	* @deprecated Use {@link InputVideoTrack.getSquarePixelHeight} instead.
	*/
	get squarePixelHeight() {
		return requireSync(this._backing.getSquarePixelHeight(), "squarePixelHeight", "getSquarePixelHeight");
	}
	/**
	* Returns the pixel aspect ratio of the track's frames as a rational number in its reduced form. Most videos use
	* square pixels (1:1).
	*/
	async getPixelAspectRatio() {
		return this._pixelAspectRatioCache ??= simplifyRational({
			num: await this.getSquarePixelWidth() * await this.getCodedHeight(),
			den: await this.getSquarePixelHeight() * await this.getCodedWidth()
		});
	}
	/**
	* The pixel aspect ratio of the track's frames, as a rational number in its reduced form. Most videos use
	* square pixels (1:1).
	* @deprecated Use {@link InputVideoTrack.getPixelAspectRatio} instead.
	*/
	get pixelAspectRatio() {
		return this._pixelAspectRatioCache ??= simplifyRational({
			num: requireSync(this._backing.getSquarePixelWidth(), "pixelAspectRatio", "getPixelAspectRatio") * requireSync(this._backing.getCodedHeight(), "pixelAspectRatio", "getPixelAspectRatio"),
			den: requireSync(this._backing.getSquarePixelHeight(), "pixelAspectRatio", "getPixelAspectRatio") * requireSync(this._backing.getCodedWidth(), "pixelAspectRatio", "getPixelAspectRatio")
		});
	}
	/** Returns the display width of the track's frames in pixels, after aspect ratio adjustment and rotation. */
	async getDisplayWidth() {
		const metadata = await this._backing.getMetadataDisplayWidth?.();
		if (metadata != null) return metadata;
		return await this.getRotation() % 180 === 0 ? this.getSquarePixelWidth() : this.getSquarePixelHeight();
	}
	/**
	* The display width of the track's frames in pixels, after aspect ratio adjustment and rotation.
	* @deprecated Use {@link InputVideoTrack.getDisplayWidth} instead.
	*/
	get displayWidth() {
		const metadataRaw = this._backing.getMetadataDisplayWidth?.();
		if (metadataRaw !== void 0) {
			const metadata = requireSync(metadataRaw, "displayWidth", "getDisplayWidth");
			if (metadata !== null) return metadata;
		}
		return requireSync(extractRotationFromMatrix(requireSync(this._backing.getTransformationMatrix(), "displayWidth", "getDisplayWidth")) % 180 === 0 ? this._backing.getSquarePixelWidth() : this._backing.getSquarePixelHeight(), "displayWidth", "getDisplayWidth");
	}
	/** Returns the display height of the track's frames in pixels, after aspect ratio adjustment and rotation. */
	async getDisplayHeight() {
		const metadata = await this._backing.getMetadataDisplayHeight?.();
		if (metadata != null) return metadata;
		return await this.getRotation() % 180 === 0 ? this.getSquarePixelHeight() : this.getSquarePixelWidth();
	}
	/**
	* The display height of the track's frames in pixels, after aspect ratio adjustment and rotation.
	* @deprecated Use {@link InputVideoTrack.getDisplayHeight} instead.
	*/
	get displayHeight() {
		const metadataRaw = this._backing.getMetadataDisplayHeight?.();
		if (metadataRaw !== void 0) {
			const metadata = requireSync(metadataRaw, "displayHeight", "getDisplayHeight");
			if (metadata !== null) return metadata;
		}
		return requireSync(extractRotationFromMatrix(requireSync(this._backing.getTransformationMatrix(), "displayHeight", "getDisplayHeight")) % 180 === 0 ? this._backing.getSquarePixelHeight() : this._backing.getSquarePixelWidth(), "displayHeight", "getDisplayHeight");
	}
	/** Returns the color space of the track's samples. */
	async getColorSpace() {
		return this._backing.getColorSpace();
	}
	/** If this method returns true, the track's samples use a high dynamic range (HDR). */
	async hasHighDynamicRange() {
		const colorSpace = await this._backing.getColorSpace();
		return colorSpace.primaries === "bt2020" || colorSpace.primaries === "smpte432" || colorSpace.transfer === "pq" || colorSpace.transfer === "hlg" || colorSpace.matrix === "bt2020-ncl";
	}
	/** Checks if this track may contain transparent samples with alpha data. */
	async canBeTransparent() {
		return this._backing.canBeTransparent();
	}
	/**
	* Returns the [decoder configuration](https://www.w3.org/TR/webcodecs/#video-decoder-config) for decoding the
	* track's packets using a [`VideoDecoder`](https://developer.mozilla.org/en-US/docs/Web/API/VideoDecoder). Returns
	* null if the track's codec is unknown.
	*/
	async getDecoderConfig() {
		return this._backing.getDecoderConfig();
	}
	async getCodecParameterString() {
		const fromMetadata = await this._backing.getMetadataCodecParameterString?.();
		if (fromMetadata != null) return fromMetadata;
		return (await this._backing.getDecoderConfig())?.codec ?? null;
	}
	async canDecode() {
		try {
			const decoderConfig = await this._backing.getDecoderConfig();
			if (!decoderConfig) return false;
			const codec = await this._backing.getCodec();
			assert(codec !== null);
			if (customVideoDecoders.some((x) => x.supports(codec, decoderConfig))) return true;
			if (typeof VideoDecoder === "undefined") return false;
			return (await VideoDecoder.isConfigSupported(decoderConfig)).supported === true;
		} catch (error) {
			Logging._error("Error during decodability check:", error);
			return false;
		}
	}
	async determinePacketType(packet) {
		if (!(packet instanceof EncodedPacket)) throw new TypeError("packet must be an EncodedPacket.");
		if (packet.isMetadataOnly) throw new TypeError("packet must not be metadata-only to determine its type.");
		const codec = await this.getCodec();
		if (codec === null) return null;
		const decoderConfig = await this.getDecoderConfig();
		assert(decoderConfig);
		return determineVideoPacketType(codec, decoderConfig, packet.data);
	}
	/**
	* Computes frame rate metrics for this video track, i.e. estimates the video's frame rate. Frame rate is never
	* determined from file metadata (which is unreliable) but is always deduced directly from the actual frame
	* timestamps.
	*/
	async computeFrameRateMetrics(options = {}) {
		if (!options || typeof options !== "object") throw new TypeError("options must be an object.");
		if (options.targetPacketCount !== void 0 && (!isNumber(options.targetPacketCount) || options.targetPacketCount < 0)) throw new TypeError("options.targetPacketCount must be a non-negative number.");
		const timeResolution = await this.getTimeResolution();
		const targetPacketCount = options.targetPacketCount ?? 256;
		const sink = new EncodedPacketSink(this);
		const timestamps = [];
		let maxTimestamp = -Infinity;
		let probedPacketCount = 0;
		for await (const packet of sink.packets(void 0, void 0, { metadataOnly: true })) {
			if (timestamps.length >= targetPacketCount && packet.timestamp >= maxTimestamp) break;
			timestamps.push(packet.timestamp);
			maxTimestamp = Math.max(maxTimestamp, packet.timestamp);
			probedPacketCount++;
		}
		const ticks = new Float64Array(timestamps.length);
		for (let i = 0; i < timestamps.length; i++) ticks[i] = Math.round(timestamps[i] * timeResolution);
		ticks.sort();
		let n = 1;
		for (let i = 1; i < ticks.length; i++) if (ticks[i] !== ticks[n - 1]) ticks[n++] = ticks[i];
		if (n < 2) return {
			underlyingFrameRate: null,
			bestGuessFrameRate: timeResolution,
			minFrameRate: timeResolution,
			maxFrameRate: timeResolution,
			averageFrameRate: timeResolution,
			medianFrameRate: timeResolution,
			frameRateIsConstant: true,
			probedPacketCount
		};
		const activeTicks = ticks.subarray(0, n);
		const underlyingFrameRate = findUnderlyingFrameRate(activeTicks, timeResolution);
		const unitRate = underlyingFrameRate ?? timeResolution;
		const ticksPerFrame = underlyingFrameRate !== null ? timeResolution / underlyingFrameRate : null;
		const histogram = /* @__PURE__ */ new Map();
		let minDifference = Infinity;
		let maxDifference = -Infinity;
		let totalDifference = 0;
		for (let i = 1; i < n; i++) {
			const tickDifference = activeTicks[i] - activeTicks[i - 1];
			const difference = ticksPerFrame !== null ? Math.max(1, Math.round(tickDifference / ticksPerFrame)) : tickDifference;
			histogram.set(difference, (histogram.get(difference) ?? 0) + 1);
			minDifference = Math.min(minDifference, difference);
			maxDifference = Math.max(maxDifference, difference);
			totalDifference += difference;
		}
		const differenceCount = n - 1;
		const sortedDifferences = [...histogram.keys()].sort((a, b) => a - b);
		const middleA = differenceCount - 1 >> 1;
		const middleB = differenceCount >> 1;
		let medianDifferenceA = 0;
		let medianDifferenceB = 0;
		let cumulativeCount = 0;
		for (const difference of sortedDifferences) {
			cumulativeCount += histogram.get(difference);
			if (medianDifferenceA === 0 && cumulativeCount > middleA) medianDifferenceA = difference;
			if (cumulativeCount > middleB) {
				medianDifferenceB = difference;
				break;
			}
		}
		const medianFrameRate = (unitRate / medianDifferenceA + unitRate / medianDifferenceB) / 2;
		return {
			underlyingFrameRate,
			bestGuessFrameRate: underlyingFrameRate !== null ? underlyingFrameRate : getBestGuessFrameRate(medianFrameRate),
			minFrameRate: unitRate / maxDifference,
			maxFrameRate: unitRate / minDifference,
			averageFrameRate: unitRate * differenceCount / totalDifference,
			medianFrameRate,
			frameRateIsConstant: underlyingFrameRate !== null && minDifference === 1 && maxDifference === 1,
			probedPacketCount
		};
	}
};
/**
* Represents an audio track in an input file.
* @group Input files & tracks
* @public
*/
var InputAudioTrack = class extends InputTrack {
	/** @internal */
	constructor(input, backing) {
		super(input, backing);
	}
	get type() {
		return "audio";
	}
	/** The codec of the track's packets. */
	async getCodec() {
		return this._backing.getCodec();
	}
	/**
	* The codec of the track's packets.
	* @deprecated Use {@link InputAudioTrack.getCodec} instead.
	*/
	get codec() {
		return requireSync(this._backing.getCodec(), "codec", "getCodec");
	}
	async hasOnlyKeyPackets() {
		return await this._backing.getHasOnlyKeyPackets?.() ?? true;
	}
	/** Returns the number of audio channels in the track. */
	async getNumberOfChannels() {
		return this._backing.getNumberOfChannels();
	}
	/**
	* The number of audio channels in the track.
	* @deprecated Use {@link InputAudioTrack.getNumberOfChannels} instead.
	*/
	get numberOfChannels() {
		return requireSync(this._backing.getNumberOfChannels(), "numberOfChannels", "getNumberOfChannels");
	}
	/** Returns the track's audio sample rate in hertz. */
	async getSampleRate() {
		return this._backing.getSampleRate();
	}
	/**
	* The track's audio sample rate in hertz.
	* @deprecated Use {@link InputAudioTrack.getSampleRate} instead.
	*/
	get sampleRate() {
		return requireSync(this._backing.getSampleRate(), "sampleRate", "getSampleRate");
	}
	/**
	* Returns the [decoder configuration](https://www.w3.org/TR/webcodecs/#audio-decoder-config) for decoding the
	* track's packets using an [`AudioDecoder`](https://developer.mozilla.org/en-US/docs/Web/API/AudioDecoder). Returns
	* null if the track's codec is unknown.
	*/
	async getDecoderConfig() {
		return this._backing.getDecoderConfig();
	}
	async getCodecParameterString() {
		const fromMetadata = await this._backing.getMetadataCodecParameterString?.();
		if (fromMetadata != null) return fromMetadata;
		return (await this._backing.getDecoderConfig())?.codec ?? null;
	}
	async canDecode() {
		try {
			const decoderConfig = await this._backing.getDecoderConfig();
			if (!decoderConfig) return false;
			const codec = await this._backing.getCodec();
			assert(codec !== null);
			if (customAudioDecoders.some((x) => x.supports(codec, decoderConfig))) return true;
			if (PCM_AUDIO_CODECS.includes(decoderConfig.codec)) return true;
			else {
				if (typeof AudioDecoder === "undefined") return false;
				return (await AudioDecoder.isConfigSupported(decoderConfig)).supported === true;
			}
		} catch (error) {
			Logging._error("Error during decodability check:", error);
			return false;
		}
	}
	async determinePacketType(packet) {
		if (!(packet instanceof EncodedPacket)) throw new TypeError("packet must be an EncodedPacket.");
		if (await this.getCodec() === null) return null;
		return "key";
	}
};
/**
* Helper function for use in {@link InputTrackQuery.sortBy}, used to describe sorting tracks by a numeric property in
* descending order. `null` and `undefined` are accepted too and are last in the order (sorted to the end).
*
* @group Input files & tracks
* @public
*/
var desc = (value) => {
	return -(value ?? -Infinity);
};
/**
* Helper function for use in {@link InputTrackQuery.sortBy}, used to sort tracks by boolean properties. `true` is
* sorted to the start, `false` to the end. Useful for expressing soft preferences (e.g., "I'd prefer 1080p, but other
* resolutions are fine too") as opposed to {@link InputTrackQuery.filter} which expresses hard requirements for
* tracks.
*
* @group Input files & tracks
* @public
*/
var prefer = (value) => {
	return -value;
};
var toValidatedInputTrackQuery = (query) => {
	if (typeof query !== "object" || !query) throw new TypeError("query must be an object.");
	if (query.filter !== void 0 && typeof query.filter !== "function") throw new TypeError("query.filter, when provided, must be a function.");
	if (query.sortBy !== void 0 && typeof query.sortBy !== "function") throw new TypeError("query.sortBy, when provided, must be a function.");
	return {
		filter: query.filter ? (track) => {
			const handle = (bool) => {
				if (typeof bool !== "boolean") throw new TypeError("query.filter must return or resolve to a boolean.");
				return bool;
			};
			const result = query.filter(track);
			if (isThenable(result)) return result.then(handle);
			else return handle(result);
		} : void 0,
		sortBy: query.sortBy ? (track) => {
			const handle = (value) => {
				if (typeof value !== "number" && (!Array.isArray(value) || !value.every((x) => typeof x === "number"))) throw new TypeError("query.sortBy must return or resolve to a number or an array of numbers.");
				return value;
			};
			const result = query.sortBy(track);
			if (isThenable(result)) return result.then(handle);
			else return handle(result);
		} : void 0
	};
};
var mergeInputTrackQueries = (queryA, queryB) => {
	return {
		filter: queryA?.filter || queryB?.filter ? (track) => {
			const resultA = queryA?.filter?.(track) ?? true;
			const handleResultA = (resultA) => {
				if (resultA === false) return false;
				return queryB?.filter?.(track) ?? true;
			};
			if (isThenable(resultA)) return resultA.then(handleResultA);
			else return handleResultA(resultA);
		} : void 0,
		sortBy: queryA?.sortBy || queryB?.sortBy ? (track) => {
			const resultA = queryA?.sortBy?.(track) ?? [];
			const resultB = queryB?.sortBy?.(track) ?? [];
			const join = (resultA, resultB) => {
				return [...Array.isArray(resultA) ? resultA : [resultA], ...Array.isArray(resultB) ? resultB : [resultB]];
			};
			if (isThenable(resultA) || isThenable(resultB)) return Promise.all([resultA, resultB]).then(([resultA, resultB]) => {
				return join(resultA, resultB);
			});
			else return join(resultA, resultB);
		} : void 0
	};
};
var queryInputTracks = async (tracks, query) => {
	let matched = tracks;
	if (query?.filter) {
		const filterMatches = tracks.map((t) => query.filter(t));
		if (filterMatches.some((x) => isThenable(x))) {
			const resolvedFilterMatches = await Promise.all(filterMatches);
			matched = tracks.filter((_, i) => resolvedFilterMatches[i]);
		} else matched = tracks.filter((_, i) => filterMatches[i]);
	}
	if (!query?.sortBy) return matched;
	const sortValues = matched.map((t) => query.sortBy(t));
	const resolvedSortValues = sortValues.some((x) => isThenable(x)) ? await Promise.all(sortValues) : sortValues;
	return matched.map((track, i) => ({
		track,
		sortValue: resolvedSortValues[i]
	})).sort((a, b) => {
		const aValues = Array.isArray(a.sortValue) ? a.sortValue : [a.sortValue];
		const bValues = Array.isArray(b.sortValue) ? b.sortValue : [b.sortValue];
		const maxLength = Math.max(aValues.length, bValues.length);
		for (let i = 0; i < maxLength; i++) {
			const aValue = aValues[i] ?? 0;
			const bValue = bValues[i] ?? 0;
			if (aValue === bValue) continue;
			return aValue - bValue;
		}
		return 0;
	}).map((x) => x.track);
};
/**
* Estimates the underlying CFR-like frame rate from timestamp deltas.
*
* Each delta is modeled as an integer multiple of one frame period, allowing dropped frames and a small number of
* malformed timestamps.
*/
var findUnderlyingFrameRate = (ticks, resolution) => {
	const MAX_DENOMINATOR = 1e6;
	const MIN_INLIER_RATIO = .98;
	const DELTA_TOLERANCE = 1 + 1e-9;
	const MAX_EFFECTIVE_FRAME_SPAN = 1e3;
	const KNOWN_FRAME_RATES = [
		12,
		15,
		20,
		24e3 / 1001,
		24,
		25,
		3e4 / 1001,
		30,
		48,
		50,
		6e4 / 1001,
		60,
		100,
		12e4 / 1001,
		120,
		144,
		240
	];
	if (ticks.length < 2) return null;
	const gaps = new Float64Array(ticks.length - 1);
	for (let i = 1; i < ticks.length; i++) {
		const gap = ticks[i] - ticks[i - 1];
		if (!(gap > 0)) return null;
		gaps[i - 1] = gap;
	}
	const sortedGaps = gaps.slice();
	sortedGaps.sort();
	let period = sortedGaps[Math.floor(sortedGaps.length * .05)];
	for (let iteration = 0; iteration < 6; iteration++) {
		let totalTicks = 0;
		let totalFrames = 0;
		for (const gap of gaps) {
			const multiple = Math.max(1, Math.round(gap / period));
			if (Math.abs(gap - multiple * period) >= DELTA_TOLERANCE) continue;
			totalTicks += gap;
			totalFrames += multiple;
		}
		if (totalFrames === 0) return null;
		const refinedPeriod = totalTicks / totalFrames;
		if (Math.abs(refinedPeriod - period) <= 1e-12 * Math.max(1, period)) {
			period = refinedPeriod;
			break;
		}
		period = refinedPeriod;
	}
	let inlierCount = 0;
	let totalTicks = 0;
	let totalFrames = 0;
	for (const gap of gaps) {
		const multiple = Math.max(1, Math.round(gap / period));
		if (Math.abs(gap - multiple * period) >= DELTA_TOLERANCE) continue;
		inlierCount++;
		totalTicks += gap;
		totalFrames += multiple;
	}
	if (inlierCount / gaps.length < MIN_INLIER_RATIO) return null;
	period = totalTicks / totalFrames;
	const uncertainty = 1 / Math.min(totalFrames, MAX_EFFECTIVE_FRAME_SPAN);
	const periodLo = Math.max(Number.EPSILON, period - uncertainty);
	const periodHi = period + uncertainty;
	const fpsLo = resolution / periodHi;
	const fpsHi = resolution / periodLo;
	const fittedFps = resolution / period;
	let fps = null;
	let bestKnownError = Infinity;
	for (const candidate of KNOWN_FRAME_RATES) {
		if (candidate < fpsLo || candidate > fpsHi) continue;
		const error = Math.abs(candidate / fittedFps - 1);
		if (error < bestKnownError) {
			fps = candidate;
			bestKnownError = error;
		}
	}
	if (fps === null) {
		const periodFraction = simplestFractionBetween(periodLo, periodHi, MAX_DENOMINATOR);
		const fpsFraction = simplestFractionBetween(fpsLo, fpsHi, MAX_DENOMINATOR);
		if (fpsFraction && (!periodFraction || fpsFraction.den < periodFraction.den || fpsFraction.den === periodFraction.den && fpsFraction.num <= periodFraction.num)) fps = fpsFraction.num / fpsFraction.den;
		else if (periodFraction) fps = resolution * periodFraction.den / periodFraction.num;
		else return null;
	}
	const finalPeriod = resolution / fps;
	let finalInlierCount = 0;
	for (const gap of gaps) {
		const multiple = Math.max(1, Math.round(gap / finalPeriod));
		if (Math.abs(gap - multiple * finalPeriod) < DELTA_TOLERANCE) finalInlierCount++;
	}
	if (finalInlierCount / gaps.length < MIN_INLIER_RATIO) return null;
	return fps;
};
var simplestFractionBetween = (lo, hi, maxDenominator) => {
	for (let den = 1; den <= maxDenominator; den++) {
		const num = Math.floor(lo * den) + 1;
		if (num / den < hi) return simplifyRational({
			num,
			den
		});
	}
	return null;
};
var getBestGuessFrameRate = (frameRate) => {
	const SPECIAL_FRAME_RATES = [
		24 / 1.001,
		30 / 1.001,
		60 / 1.001,
		120 / 1.001
	];
	const COMMON_FRAME_RATES = [
		12,
		15,
		20,
		24,
		25,
		30,
		48,
		50,
		60,
		100,
		120,
		144,
		240
	];
	const SPECIAL_TOLERANCE = 5e-4;
	const COMMON_TOLERANCE = .025;
	for (const candidate of SPECIAL_FRAME_RATES) if (Math.abs(candidate / frameRate - 1) <= SPECIAL_TOLERANCE) return candidate;
	let best = frameRate;
	let bestError = Infinity;
	for (const candidate of COMMON_FRAME_RATES) {
		const error = Math.abs(candidate / frameRate - 1);
		if (error <= COMMON_TOLERANCE && error < bestError) {
			best = candidate;
			bestError = error;
		}
	}
	return best;
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/input.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
polyfillSymbolDispose();
/**
* Represents input media, backed by a single file or multiple files depending on the format.
*
* This is the root object from which all media read operations start.
* @group Input files & tracks
* @public
*/
var Input = class Input extends EventEmitter {
	/** True if the input has been disposed. */
	get disposed() {
		return this._disposed;
	}
	/**
	* Creates a new input file from the specified options. No reading operations will be performed until methods are
	* called on this instance.
	*/
	constructor(options) {
		super();
		/** @internal */
		this._demuxerPromise = null;
		/** @internal */
		this._format = null;
		/** @internal */
		this._trackBackingsCache = null;
		/** @internal */
		this._backingToTrack = /* @__PURE__ */ new Map();
		/** @internal */
		this._disposed = false;
		/** @internal */
		this._nextSourceCacheAge = 0;
		/** @internal */
		this._sourceRefs = [];
		/** @internal */
		this._sourceCache = [];
		/** @internal */
		this._sourceCachePromises = [];
		/** @internal */
		this._onFormatDetermined = null;
		if (!options || typeof options !== "object") throw new TypeError("options must be an object.");
		if (!Array.isArray(options.formats) || options.formats.some((x) => !(x instanceof InputFormat))) throw new TypeError("options.formats must be an array of InputFormat.");
		if (!(options.source instanceof Source || options.source instanceof SourceRef)) throw new TypeError("options.source must be a Source or SourceRef.");
		if (options.source instanceof Source && options.source._disposed) throw new TypeError("options.source must not be a disposed Source.");
		if (options.initInput !== void 0 && !(options.initInput instanceof Input)) throw new TypeError("options.initInput, when provided, must be an Input.");
		if (options.formatOptions !== void 0) validateInputFormatOptions(options.formatOptions, "formatOptions");
		this._formats = options.formats;
		this._initInput = options.initInput ?? null;
		this._formatOptions = options.formatOptions ?? {};
		if (options.source instanceof Source) this._rootRef = options.source.ref();
		else this._rootRef = options.source;
		this._sourceRefs.push(this._rootRef);
	}
	/** @internal */
	get _rootSource() {
		return this._rootRef.source;
	}
	/** @internal */
	async _getSourceUncached(request) {
		assert(this._rootSource instanceof PathedSource);
		const ref = await this._rootSource._resolveRequest(request);
		this._emit("source", {
			source: ref.source,
			request,
			isRoot: request.isRoot
		});
		return ref;
	}
	/** @internal */
	_getSourceCached(request, cacheGroup = 1) {
		const cachedEntry = this._sourceCache.find((x) => x.cacheGroup === cacheGroup && sourceRequestsAreEqual(x.request, request));
		if (cachedEntry) {
			cachedEntry.age++;
			return Promise.resolve(cachedEntry.sourceRef.source.ref());
		}
		const cachedPromiseEntry = this._sourceCachePromises.find((x) => x.cacheGroup === cacheGroup && sourceRequestsAreEqual(x.request, request));
		if (cachedPromiseEntry) return cachedPromiseEntry.promise.then((x) => x.sourceRef.source.ref());
		const promise = (async () => {
			const sourceRef = await this._getSourceUncached(request);
			if (arrayCount(this._sourceCache, (x) => x.cacheGroup === cacheGroup && x.sourceRef.source._refCount === 1) >= 4) {
				const minAgeIndex = arrayArgmin(this._sourceCache, (x) => x.cacheGroup === cacheGroup && x.sourceRef.source._refCount === 1 ? x.age : Infinity);
				assert(minAgeIndex !== -1);
				const entry = this._sourceCache[minAgeIndex];
				this._sourceCache.splice(minAgeIndex, 1);
				entry.sourceRef.free();
				removeItem(this._sourceRefs, entry.sourceRef);
			}
			this._sourceRefs.push(sourceRef);
			const promiseIndex = this._sourceCachePromises.findIndex((x) => x.request === request);
			assert(promiseIndex !== -1);
			this._sourceCachePromises.splice(promiseIndex, 1);
			return {
				request,
				sourceRef,
				age: this._nextSourceCacheAge++,
				cacheGroup
			};
		})();
		this._sourceCachePromises.push({
			request,
			cacheGroup,
			promise
		});
		return promise.then((entry) => {
			const ref = entry.sourceRef.source.ref();
			this._sourceCache.push(entry);
			return ref;
		});
	}
	/** @internal */
	_getDemuxer() {
		return this._demuxerPromise ??= (async () => {
			this._reader = new Reader(this._rootSource);
			this._emit("source", {
				source: this._rootSource,
				request: null,
				isRoot: true
			});
			for (const format of this._formats) if (await format._canReadInput(this)) {
				this._format = format;
				this._onFormatDetermined?.(format);
				return format._createDemuxer(this);
			}
			throw new UnsupportedInputFormatError();
		})();
	}
	/**
	* Returns the source from which this input file reads data for the root path.
	*/
	get source() {
		return this._rootSource;
	}
	/**
	* Returns the format of the input file. You can compare this result directly to the {@link InputFormat} singletons
	* or use `instanceof` checks for subset-aware logic (for example, `format instanceof MatroskaInputFormat` is true
	* for both MKV and WebM).
	*/
	async getFormat() {
		await this._getDemuxer();
		assert(this._format);
		return this._format;
	}
	/** Returns `true` if the format of the input file is known and the file can be read, `false` otherwise. */
	async canRead() {
		try {
			await this._getDemuxer();
			return true;
		} catch (error) {
			if (error instanceof UnsupportedInputFormatError) return false;
			throw error;
		}
	}
	/**
	* Returns the timestamp at which the input file starts. More precisely, returns the smallest starting timestamp
	* among all tracks.
	*
	* Optionally, you can pass in the list of tracks for which you want to compute the starting timestamp.
	*
	* Note that this method is potentially expensive for inputs with many tracks (such as HLS manifests), since it
	* probes every track.
	*/
	async getFirstTimestamp(tracks) {
		tracks ??= await this.getTracks();
		const filtered = tracks.filter((x) => x !== null);
		if (filtered.length === 0) return 0;
		const firstPackets = await Promise.all(filtered.map((x) => x._backing.getFirstPacket({ metadataOnly: true })));
		const result = Math.min(...firstPackets.map((x) => x?.timestamp ?? Infinity));
		return result === Infinity ? 0 : result;
	}
	/**
	* Computes the duration of the input file, in seconds. More precisely, returns the largest end timestamp among
	* all tracks.
	*
	* Optionally, you can pass in the list of tracks for which you want to compute the duration.
	*
	* This method can be potentially expensive depending on the underlying file format, because it returns the most
	* accurate duration possible and must check all tracks. Use {@link Input.getDurationFromMetadata} for a faster but
	* less accurate estimate of duration.
	*
	* By default, when any track in the underlying media is live, this method will only resolve once the live stream
	* ends. If you want to query the current duration of the media, set {@link PacketRetrievalOptions.skipLiveWait}
	* to `true` in the options.
	*/
	async computeDuration(tracks, options) {
		tracks ??= await this.getTracks();
		const filtered = tracks.filter((x) => x !== null);
		if (filtered.length === 0) return 0;
		const tracksDurations = await Promise.all(filtered.map((x) => x.computeDuration(options)));
		return Math.max(...tracksDurations);
	}
	/**
	* Gets the duration (end timestamp) in seconds of the input file from metadata stored in the file. This value may
	* be approximate or diverge from the actual, precise duration returned by `.computeDuration()`, but compared to
	* that method, this method is cheaper. When the duration cannot be determined from the file metadata, `null`
	* is returned.
	*
	* Optionally, you can pass in the list of tracks for which you want to get the duration from metadata.
	*
	* By default, when the underlying media is live, this method will only resolve once the live stream
	* ends. If you want to query the current duration of the media, set
	* {@link DurationMetadataRequestOptions.skipLiveWait} to `true` in the options.
	*/
	async getDurationFromMetadata(tracks, options) {
		tracks ??= await this.getTracks();
		const filtered = tracks.filter((x) => x !== null);
		const nonNullDurations = (await Promise.all(filtered.map((x) => x.getDurationFromMetadata(options)))).filter((x) => x !== null);
		if (nonNullDurations.length === 0) return null;
		return Math.max(...nonNullDurations);
	}
	/**
	* Returns the list of all tracks of this input file in the order in which they appear in the file. An optional
	* query can be provided.
	*/
	async getTracks(query) {
		query &&= toValidatedInputTrackQuery(query);
		return queryInputTracks((await this._getTrackBackings()).map((backing) => this._wrapBackingAsTrack(backing)), query);
	}
	/** Returns the list of all video tracks of this input file. An optional query can be provided. */
	async getVideoTracks(query) {
		query &&= toValidatedInputTrackQuery(query);
		return queryInputTracks((await this.getTracks()).filter((x) => x.isVideoTrack()), query);
	}
	/** Returns the list of all audio tracks of this input file. An optional query can be provided. */
	async getAudioTracks(query) {
		query &&= toValidatedInputTrackQuery(query);
		return queryInputTracks((await this.getTracks()).filter((x) => x.isAudioTrack()), query);
	}
	/**
	* Returns the primary video track of this input file, or null if there are no video tracks.
	*
	* Multiple factors determine which track is considered primary, including its position in the file, disposition,
	* bitrate (higher bitrate is preferred), and if it can be paired with an audio track.
	*/
	async getPrimaryVideoTrack(query) {
		query &&= toValidatedInputTrackQuery(query);
		const merged = mergeInputTrackQueries(query, { sortBy: async (t) => [
			prefer((await t.getDisposition()).default),
			prefer(await t.hasPairableAudioTrack()),
			prefer(!await t.hasOnlyKeyPackets()),
			desc(await t.getBitrate())
		] });
		return (await this.getVideoTracks(merged))[0] ?? null;
	}
	/**
	* Returns the primary audio track of this input file, or null if there are no audio tracks.
	*
	* Multiple factors determine which track is considered primary, including its position in the file, disposition,
	* bitrate (higher bitrate is preferred), and if it can be paired with the primary video track.
	*/
	async getPrimaryAudioTrack(query) {
		query &&= toValidatedInputTrackQuery(query);
		const primaryVideoTrack = await this.getPrimaryVideoTrack();
		const merged = mergeInputTrackQueries(query, { sortBy: async (t) => [
			prefer(!primaryVideoTrack || t.canBePairedWith(primaryVideoTrack)),
			prefer((await t.getDisposition()).default),
			desc(await t.getBitrate())
		] });
		return (await this.getAudioTracks(merged))[0] ?? null;
	}
	/** @internal */
	async _getTrackBackings() {
		const demuxer = await this._getDemuxer();
		return this._trackBackingsCache ??= await demuxer.getTrackBackings();
	}
	/** @internal */
	_wrapBackingAsTrack(backing) {
		const existing = this._backingToTrack.get(backing);
		if (existing) return existing;
		const track = backing.getType() === "video" ? new InputVideoTrack(this, backing) : new InputAudioTrack(this, backing);
		this._backingToTrack.set(backing, track);
		return track;
	}
	/** Returns the full MIME type of this input file, including track codecs. */
	async getMimeType() {
		return (await this._getDemuxer()).getMimeType();
	}
	/**
	* Returns descriptive metadata tags about the media file, such as title, author, date, cover art, or other
	* attached files.
	*/
	async getMetadataTags() {
		return (await this._getDemuxer()).getMetadataTags();
	}
	/**
	* Disposes this input and frees connected resources. When an input is disposed, ongoing read operations will be
	* canceled, all future read operations will fail, any open decoders will be closed, and all ongoing media sink
	* operations will be canceled. Disallowed and canceled operations will throw an {@link InputDisposedError}.
	*
	* You are expected not to use an input after disposing it. While some operations may still work, it is not
	* specified and may change in any future update.
	*/
	dispose() {
		if (this._disposed) return;
		this._disposed = true;
		for (const ref of this._sourceRefs) ref.free();
		this._sourceRefs.length = 0;
		if (this._demuxerPromise) this._demuxerPromise.then((demuxer) => demuxer.dispose()).catch(() => {});
	}
	/**
	* Calls `.dispose()` on the input, implementing the `Disposable` interface for use with
	* JavaScript Explicit Resource Management features.
	*/
	[Symbol.dispose]() {
		this.dispose();
	}
};
/**
* Thrown when trying to operate on an input that has an unsupported or unrecognizable format.
* @group Input files & tracks
* @public
*/
var UnsupportedInputFormatError = class extends Error {
	/** Creates a new {@link UnsupportedInputFormatError}. */
	constructor(message = "Input has an unsupported or unrecognizable format.") {
		super(message);
		this.name = "UnsupportedInputFormatError";
	}
};
/**
* Thrown when an operation was prevented because the corresponding {@link Input} has been disposed.
* @group Input files & tracks
* @public
*/
var InputDisposedError = class extends Error {
	/** Creates a new {@link InputDisposedError}. */
	constructor(message = "Input has been disposed.") {
		super(message);
		this.name = "InputDisposedError";
	}
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/reader.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var Reader = class {
	constructor(source) {
		this.source = source;
	}
	get fileSize() {
		const size = this.source._getFileSize();
		if (size === void 0) throw new Error("Reading file size too early; read required first.");
		return size;
	}
	get fileSizeNonStrict() {
		return this.source._getFileSize() ?? null;
	}
	requestSlice(start, length) {
		if (this.source._disposed) throw new InputDisposedError();
		if (start < 0) return null;
		if (this.fileSizeNonStrict !== null && start + length > this.fileSizeNonStrict) return null;
		if (length === 0) {
			const buffer = /* @__PURE__ */ new Uint8Array(0);
			return new FileSlice(buffer, toDataView(buffer), 0, start, start);
		}
		const end = start + length;
		const result = this.source._read(start, end, 0, DEFAULT_MAX_READ_POSITION);
		if (isThenable(result)) return result.then((x) => {
			if (!x) return null;
			return new FileSlice(x.bytes, x.view, x.offset, start, end);
		});
		else {
			if (!result) return null;
			return new FileSlice(result.bytes, result.view, result.offset, start, end);
		}
	}
	requestSliceRange(start, minLength, maxLength) {
		if (this.source._disposed) throw new InputDisposedError();
		if (start < 0) return null;
		if (this.fileSizeNonStrict !== null) return this.requestSlice(start, clamp(this.fileSizeNonStrict - start, minLength, maxLength));
		else {
			const promisedAttempt = this.requestSlice(start, maxLength);
			const handleAttempt = (attempt) => {
				if (attempt) return attempt;
				assert(this.fileSizeNonStrict !== null);
				return this.requestSlice(start, clamp(this.fileSizeNonStrict - start, minLength, maxLength));
			};
			if (isThenable(promisedAttempt)) return promisedAttempt.then(handleAttempt);
			else return handleAttempt(promisedAttempt);
		}
	}
	requestEntireFile() {
		if (this.fileSizeNonStrict !== null) return this.requestSlice(0, this.fileSizeNonStrict);
		const CHUNK_SIZE = 1024;
		return (async () => {
			const chunks = [];
			let currentSize = 0;
			while (true) {
				if (chunks.length === 1 && this.fileSizeNonStrict !== null) return this.requestSlice(0, this.fileSizeNonStrict);
				let slice = this.requestSliceRange(currentSize, 0, CHUNK_SIZE);
				if (isThenable(slice)) slice = await slice;
				if (!slice || slice.length === 0) break;
				const chunk = readBytes(slice, slice.length);
				chunks.push(chunk);
				currentSize += slice.length;
			}
			const joined = new Uint8Array(currentSize);
			let offset = 0;
			for (const chunk of chunks) {
				joined.set(chunk, offset);
				offset += chunk.length;
			}
			return new FileSlice(joined, toDataView(joined), 0, 0, currentSize);
		})();
	}
};
var FileSlice = class FileSlice {
	constructor(bytes, view, offset, start, end) {
		this.bytes = bytes;
		this.view = view;
		this.offset = offset;
		this.start = start;
		this.end = end;
		this.bufferPos = start - offset;
	}
	static tempFromBytes(bytes) {
		return new FileSlice(bytes, toDataView(bytes), 0, 0, bytes.length);
	}
	get length() {
		return this.end - this.start;
	}
	get filePos() {
		return this.offset + this.bufferPos;
	}
	set filePos(value) {
		this.bufferPos = value - this.offset;
	}
	/** The number of bytes left from the current pos to the end of the slice. */
	get remainingLength() {
		return Math.max(this.end - this.filePos, 0);
	}
	skip(byteCount) {
		this.bufferPos += byteCount;
	}
	/** Creates a new subslice of this slice whose byte range must be contained within this slice. */
	slice(filePos, length = this.end - filePos) {
		if (filePos < this.start || filePos + length > this.end) throw new RangeError("Slicing outside of original slice.");
		return new FileSlice(this.bytes, this.view, this.offset, filePos, filePos + length);
	}
};
var checkIsInRange = (slice, bytesToRead) => {
	if (slice.filePos < slice.start || slice.filePos + bytesToRead > slice.end) throw new RangeError(`Tried reading [${slice.filePos}, ${slice.filePos + bytesToRead}), but slice is [${slice.start}, ${slice.end}). This is likely an internal error, please report it alongside the file that caused it.`);
};
var readBytes = (slice, length) => {
	checkIsInRange(slice, length);
	const bytes = slice.bytes.subarray(slice.bufferPos, slice.bufferPos + length);
	slice.bufferPos += length;
	return bytes;
};
var readU8 = (slice) => {
	checkIsInRange(slice, 1);
	return slice.view.getUint8(slice.bufferPos++);
};
var readU16 = (slice, littleEndian) => {
	checkIsInRange(slice, 2);
	const value = slice.view.getUint16(slice.bufferPos, littleEndian);
	slice.bufferPos += 2;
	return value;
};
var readU16Be = (slice) => {
	checkIsInRange(slice, 2);
	const value = slice.view.getUint16(slice.bufferPos, false);
	slice.bufferPos += 2;
	return value;
};
var readU24Be = (slice) => {
	checkIsInRange(slice, 3);
	const value = getUint24(slice.view, slice.bufferPos, false);
	slice.bufferPos += 3;
	return value;
};
var readI16Be = (slice) => {
	checkIsInRange(slice, 2);
	const value = slice.view.getInt16(slice.bufferPos, false);
	slice.bufferPos += 2;
	return value;
};
var readU32 = (slice, littleEndian) => {
	checkIsInRange(slice, 4);
	const value = slice.view.getUint32(slice.bufferPos, littleEndian);
	slice.bufferPos += 4;
	return value;
};
var readU32Be = (slice) => {
	checkIsInRange(slice, 4);
	const value = slice.view.getUint32(slice.bufferPos, false);
	slice.bufferPos += 4;
	return value;
};
var readU32Le = (slice) => {
	checkIsInRange(slice, 4);
	const value = slice.view.getUint32(slice.bufferPos, true);
	slice.bufferPos += 4;
	return value;
};
var readI32Be = (slice) => {
	checkIsInRange(slice, 4);
	const value = slice.view.getInt32(slice.bufferPos, false);
	slice.bufferPos += 4;
	return value;
};
var readI32Le = (slice) => {
	checkIsInRange(slice, 4);
	const value = slice.view.getInt32(slice.bufferPos, true);
	slice.bufferPos += 4;
	return value;
};
var readU64 = (slice, littleEndian) => {
	let low;
	let high;
	if (littleEndian) {
		low = readU32(slice, true);
		high = readU32(slice, true);
	} else {
		high = readU32(slice, false);
		low = readU32(slice, false);
	}
	return high * 4294967296 + low;
};
var readU64Be = (slice) => {
	const high = readU32Be(slice);
	const low = readU32Be(slice);
	return high * 4294967296 + low;
};
var readI64Be = (slice) => {
	const high = readI32Be(slice);
	const low = readU32Be(slice);
	return high * 4294967296 + low;
};
var readI64Le = (slice) => {
	const low = readU32Le(slice);
	return readI32Le(slice) * 4294967296 + low;
};
var readF32Be = (slice) => {
	checkIsInRange(slice, 4);
	const value = slice.view.getFloat32(slice.bufferPos, false);
	slice.bufferPos += 4;
	return value;
};
var readF64Be = (slice) => {
	checkIsInRange(slice, 8);
	const value = slice.view.getFloat64(slice.bufferPos, false);
	slice.bufferPos += 8;
	return value;
};
var readAscii = (slice, length) => {
	checkIsInRange(slice, length);
	let str = "";
	for (let i = 0; i < length; i++) str += String.fromCharCode(slice.bytes[slice.bufferPos++]);
	return str;
};
var readAllLines = (slice, length, options) => {
	return textDecoder.decode(readBytes(slice, length)).split("\n").map((x) => x.trim()).filter((x) => x.length > 0 && !options?.ignore?.(x));
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/id3.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var Id3V2HeaderFlags;
(function(Id3V2HeaderFlags) {
	Id3V2HeaderFlags[Id3V2HeaderFlags["Unsynchronisation"] = 128] = "Unsynchronisation";
	Id3V2HeaderFlags[Id3V2HeaderFlags["ExtendedHeader"] = 64] = "ExtendedHeader";
	Id3V2HeaderFlags[Id3V2HeaderFlags["ExperimentalIndicator"] = 32] = "ExperimentalIndicator";
	Id3V2HeaderFlags[Id3V2HeaderFlags["Footer"] = 16] = "Footer";
})(Id3V2HeaderFlags || (Id3V2HeaderFlags = {}));
var Id3V2TextEncoding;
(function(Id3V2TextEncoding) {
	Id3V2TextEncoding[Id3V2TextEncoding["ISO_8859_1"] = 0] = "ISO_8859_1";
	Id3V2TextEncoding[Id3V2TextEncoding["UTF_16_WITH_BOM"] = 1] = "UTF_16_WITH_BOM";
	Id3V2TextEncoding[Id3V2TextEncoding["UTF_16_BE_NO_BOM"] = 2] = "UTF_16_BE_NO_BOM";
	Id3V2TextEncoding[Id3V2TextEncoding["UTF_8"] = 3] = "UTF_8";
})(Id3V2TextEncoding || (Id3V2TextEncoding = {}));
var ID3_V1_GENRES = [
	"Blues",
	"Classic rock",
	"Country",
	"Dance",
	"Disco",
	"Funk",
	"Grunge",
	"Hip-hop",
	"Jazz",
	"Metal",
	"New age",
	"Oldies",
	"Other",
	"Pop",
	"Rhythm and blues",
	"Rap",
	"Reggae",
	"Rock",
	"Techno",
	"Industrial",
	"Alternative",
	"Ska",
	"Death metal",
	"Pranks",
	"Soundtrack",
	"Euro-techno",
	"Ambient",
	"Trip-hop",
	"Vocal",
	"Jazz & funk",
	"Fusion",
	"Trance",
	"Classical",
	"Instrumental",
	"Acid",
	"House",
	"Game",
	"Sound clip",
	"Gospel",
	"Noise",
	"Alternative rock",
	"Bass",
	"Soul",
	"Punk",
	"Space",
	"Meditative",
	"Instrumental pop",
	"Instrumental rock",
	"Ethnic",
	"Gothic",
	"Darkwave",
	"Techno-industrial",
	"Electronic",
	"Pop-folk",
	"Eurodance",
	"Dream",
	"Southern rock",
	"Comedy",
	"Cult",
	"Gangsta",
	"Top 40",
	"Christian rap",
	"Pop/funk",
	"Jungle music",
	"Native US",
	"Cabaret",
	"New wave",
	"Psychedelic",
	"Rave",
	"Showtunes",
	"Trailer",
	"Lo-fi",
	"Tribal",
	"Acid punk",
	"Acid jazz",
	"Polka",
	"Retro",
	"Musical",
	"Rock 'n' roll",
	"Hard rock",
	"Folk",
	"Folk rock",
	"National folk",
	"Swing",
	"Fast fusion",
	"Bebop",
	"Latin",
	"Revival",
	"Celtic",
	"Bluegrass",
	"Avantgarde",
	"Gothic rock",
	"Progressive rock",
	"Psychedelic rock",
	"Symphonic rock",
	"Slow rock",
	"Big band",
	"Chorus",
	"Easy listening",
	"Acoustic",
	"Humour",
	"Speech",
	"Chanson",
	"Opera",
	"Chamber music",
	"Sonata",
	"Symphony",
	"Booty bass",
	"Primus",
	"Porn groove",
	"Satire",
	"Slow jam",
	"Club",
	"Tango",
	"Samba",
	"Folklore",
	"Ballad",
	"Power ballad",
	"Rhythmic Soul",
	"Freestyle",
	"Duet",
	"Punk rock",
	"Drum solo",
	"A cappella",
	"Euro-house",
	"Dance hall",
	"Goa music",
	"Drum & bass",
	"Club-house",
	"Hardcore techno",
	"Terror",
	"Indie",
	"Britpop",
	"Negerpunk",
	"Polsk punk",
	"Beat",
	"Christian gangsta rap",
	"Heavy metal",
	"Black metal",
	"Crossover",
	"Contemporary Christian",
	"Christian rock",
	"Merengue",
	"Salsa",
	"Thrash metal",
	"Anime",
	"Jpop",
	"Synthpop",
	"Christmas",
	"Art rock",
	"Baroque",
	"Bhangra",
	"Big beat",
	"Breakbeat",
	"Chillout",
	"Downtempo",
	"Dub",
	"EBM",
	"Eclectic",
	"Electro",
	"Electroclash",
	"Emo",
	"Experimental",
	"Garage",
	"Global",
	"IDM",
	"Illbient",
	"Industro-Goth",
	"Jam Band",
	"Krautrock",
	"Leftfield",
	"Lounge",
	"Math rock",
	"New romantic",
	"Nu-breakz",
	"Post-punk",
	"Post-rock",
	"Psytrance",
	"Shoegaze",
	"Space rock",
	"Trop rock",
	"World music",
	"Neoclassical",
	"Audiobook",
	"Audio theatre",
	"Neue Deutsche Welle",
	"Podcast",
	"Indie rock",
	"G-Funk",
	"Dubstep",
	"Garage rock",
	"Psybient"
];
var parseId3V1Tag = (slice, tags) => {
	const startPos = slice.filePos;
	tags.raw ??= {};
	tags.raw["TAG"] ??= readBytes(slice, 125);
	slice.filePos = startPos;
	const title = readId3V1String(slice, 30);
	if (title) tags.title ??= title;
	const artist = readId3V1String(slice, 30);
	if (artist) tags.artist ??= artist;
	const album = readId3V1String(slice, 30);
	if (album) tags.album ??= album;
	const yearText = readId3V1String(slice, 4);
	const year = Number.parseInt(yearText, 10);
	if (Number.isInteger(year) && year > 0) tags.date ??= new Date(String(year));
	const commentBytes = readBytes(slice, 30);
	let comment;
	if (commentBytes[28] === 0 && commentBytes[29] !== 0) {
		const trackNum = commentBytes[29];
		if (trackNum > 0) tags.trackNumber ??= trackNum;
		slice.skip(-30);
		comment = readId3V1String(slice, 28);
		slice.skip(2);
	} else {
		slice.skip(-30);
		comment = readId3V1String(slice, 30);
	}
	if (comment) tags.comment ??= comment;
	const genreIndex = readU8(slice);
	if (genreIndex < ID3_V1_GENRES.length) tags.genre ??= ID3_V1_GENRES[genreIndex];
};
var readId3V1String = (slice, length) => {
	const bytes = readBytes(slice, length);
	const endIndex = coalesceIndex(bytes.indexOf(0), bytes.length);
	const relevantBytes = bytes.subarray(0, endIndex);
	let str = "";
	for (let i = 0; i < relevantBytes.length; i++) str += String.fromCharCode(relevantBytes[i]);
	return str.trimEnd();
};
var readId3V2Header = (slice) => {
	const startPos = slice.filePos;
	const tag = readAscii(slice, 3);
	const majorVersion = readU8(slice);
	const revision = readU8(slice);
	const flags = readU8(slice);
	const sizeRaw = readU32Be(slice);
	if (tag !== "ID3" || majorVersion === 255 || revision === 255 || (sizeRaw & 2155905152) !== 0) {
		slice.filePos = startPos;
		return null;
	}
	let size = decodeSynchsafe(sizeRaw);
	if (flags & Id3V2HeaderFlags.Footer) size += 10;
	return {
		majorVersion,
		revision,
		flags,
		size
	};
};
var parseId3V2Tag = (slice, header, tags) => {
	if (![
		2,
		3,
		4
	].includes(header.majorVersion)) {
		Logging._warn(`Unsupported ID3v2 major version: ${header.majorVersion}`);
		return;
	}
	const reader = new Id3V2Reader(header, readBytes(slice, header.flags & Id3V2HeaderFlags.Footer ? header.size - 10 : header.size));
	if (header.flags & Id3V2HeaderFlags.Unsynchronisation && header.majorVersion === 3) reader.ununsynchronizeAll();
	if (header.flags & Id3V2HeaderFlags.ExtendedHeader) {
		const extendedHeaderSize = reader.readU32();
		if (header.majorVersion === 3) reader.pos += extendedHeaderSize;
		else reader.pos += extendedHeaderSize - 4;
	}
	while (reader.pos <= reader.bytes.length - reader.frameHeaderSize()) {
		const frame = reader.readId3V2Frame();
		if (!frame) break;
		const frameStartPos = reader.pos;
		const frameEndPos = reader.pos + frame.size;
		let frameEncrypted = false;
		let frameCompressed = false;
		let frameUnsynchronized = false;
		if (header.majorVersion === 3) {
			frameEncrypted = !!(frame.flags & 64);
			frameCompressed = !!(frame.flags & 128);
		} else if (header.majorVersion === 4) {
			frameEncrypted = !!(frame.flags & 4);
			frameCompressed = !!(frame.flags & 8);
			frameUnsynchronized = !!(frame.flags & 2) || !!(header.flags & Id3V2HeaderFlags.Unsynchronisation);
		}
		if (frameEncrypted) {
			Logging._warn(`Skipping encrypted ID3v2 frame ${frame.id}`);
			reader.pos = frameEndPos;
			continue;
		}
		if (frameCompressed) {
			Logging._warn(`Skipping compressed ID3v2 frame ${frame.id}`);
			reader.pos = frameEndPos;
			continue;
		}
		if (frameUnsynchronized) reader.ununsynchronizeRegion(reader.pos, frameEndPos);
		tags.raw ??= {};
		if (frame.id === "TXXX") {
			const txxx = tags.raw["TXXX"] ??= {};
			const encoding = reader.readId3V2TextEncoding();
			const description = reader.readId3V2Text(encoding, frameEndPos);
			const value = reader.readId3V2Text(encoding, frameEndPos);
			txxx[description] ??= value;
		} else if (frame.id[0] === "T") tags.raw[frame.id] ??= reader.readId3V2EncodingAndText(frameEndPos);
		else tags.raw[frame.id] ??= reader.readBytes(frame.size);
		reader.pos = frameStartPos;
		switch (frame.id) {
			case "TIT2":
			case "TT2":
				tags.title ??= reader.readId3V2EncodingAndText(frameEndPos);
				break;
			case "TIT3":
			case "TT3":
				tags.description ??= reader.readId3V2EncodingAndText(frameEndPos);
				break;
			case "TPE1":
			case "TP1":
				tags.artist ??= reader.readId3V2EncodingAndText(frameEndPos);
				break;
			case "TALB":
			case "TAL":
				tags.album ??= reader.readId3V2EncodingAndText(frameEndPos);
				break;
			case "TPE2":
			case "TP2":
				tags.albumArtist ??= reader.readId3V2EncodingAndText(frameEndPos);
				break;
			case "TRCK":
			case "TRK":
				{
					const parts = reader.readId3V2EncodingAndText(frameEndPos).split("/");
					const trackNum = Number.parseInt(parts[0], 10);
					const tracksTotal = parts[1] && Number.parseInt(parts[1], 10);
					if (Number.isInteger(trackNum) && trackNum > 0) tags.trackNumber ??= trackNum;
					if (tracksTotal && Number.isInteger(tracksTotal) && tracksTotal > 0) tags.tracksTotal ??= tracksTotal;
				}
				break;
			case "TPOS":
			case "TPA":
				{
					const parts = reader.readId3V2EncodingAndText(frameEndPos).split("/");
					const discNum = Number.parseInt(parts[0], 10);
					const discsTotal = parts[1] && Number.parseInt(parts[1], 10);
					if (Number.isInteger(discNum) && discNum > 0) tags.discNumber ??= discNum;
					if (discsTotal && Number.isInteger(discsTotal) && discsTotal > 0) tags.discsTotal ??= discsTotal;
				}
				break;
			case "TCON":
			case "TCO":
				{
					const genreText = reader.readId3V2EncodingAndText(frameEndPos);
					let match = /^\((\d+)\)/.exec(genreText);
					if (match) {
						const genreNumber = Number.parseInt(match[1]);
						if (ID3_V1_GENRES[genreNumber] !== void 0) {
							tags.genre ??= ID3_V1_GENRES[genreNumber];
							break;
						}
					}
					match = /^\d+$/.exec(genreText);
					if (match) {
						const genreNumber = Number.parseInt(match[0]);
						if (ID3_V1_GENRES[genreNumber] !== void 0) {
							tags.genre ??= ID3_V1_GENRES[genreNumber];
							break;
						}
					}
					tags.genre ??= genreText;
				}
				break;
			case "TDRC":
			case "TDAT":
				{
					const dateText = reader.readId3V2EncodingAndText(frameEndPos);
					const date = new Date(dateText);
					if (!Number.isNaN(date.getTime())) tags.date ??= date;
				}
				break;
			case "TYER":
			case "TYE":
				{
					const yearText = reader.readId3V2EncodingAndText(frameEndPos);
					const year = Number.parseInt(yearText, 10);
					if (Number.isInteger(year)) tags.date ??= new Date(String(year));
				}
				break;
			case "TBPM":
			case "TBP":
				{
					const bpmText = reader.readId3V2EncodingAndText(frameEndPos);
					const bpm = Number.parseInt(bpmText, 10);
					if (Number.isInteger(bpm)) tags.beatsPerMinute ??= bpm;
				}
				break;
			case "USLT":
			case "ULT":
				{
					const encoding = reader.readU8();
					reader.pos += 3;
					reader.readId3V2Text(encoding, frameEndPos);
					tags.lyrics ??= reader.readId3V2Text(encoding, frameEndPos);
				}
				break;
			case "COMM":
			case "COM":
				{
					const encoding = reader.readU8();
					reader.pos += 3;
					reader.readId3V2Text(encoding, frameEndPos);
					tags.comment ??= reader.readId3V2Text(encoding, frameEndPos);
				}
				break;
			case "APIC":
			case "PIC":
				{
					const encoding = reader.readId3V2TextEncoding();
					let mimeType;
					if (header.majorVersion === 2) {
						const imageFormat = reader.readAscii(3);
						mimeType = imageFormat === "PNG" ? "image/png" : imageFormat === "JPG" ? "image/jpeg" : "image/*";
					} else mimeType = reader.readId3V2Text(encoding, frameEndPos);
					const pictureType = reader.readU8();
					const description = reader.readId3V2Text(encoding, frameEndPos).trimEnd();
					const imageDataSize = frameEndPos - reader.pos;
					if (imageDataSize >= 0) {
						const imageData = reader.readBytes(imageDataSize);
						if (!tags.images) tags.images = [];
						tags.images.push({
							data: imageData,
							mimeType,
							kind: pictureType === 3 ? "coverFront" : pictureType === 4 ? "coverBack" : "unknown",
							description
						});
					}
				}
				break;
			default: reader.pos += frame.size;
		}
		reader.pos = frameEndPos;
	}
};
var Id3V2Reader = class {
	constructor(header, bytes) {
		this.header = header;
		this.bytes = bytes;
		this.pos = 0;
		this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
	}
	frameHeaderSize() {
		return this.header.majorVersion === 2 ? 6 : 10;
	}
	ununsynchronizeAll() {
		const newBytes = [];
		for (let i = 0; i < this.bytes.length; i++) {
			const value1 = this.bytes[i];
			newBytes.push(value1);
			if (value1 === 255 && i !== this.bytes.length - 1) {
				if (this.bytes[i] === 0) i++;
			}
		}
		this.bytes = new Uint8Array(newBytes);
		this.view = new DataView(this.bytes.buffer);
	}
	ununsynchronizeRegion(start, end) {
		const newBytes = [];
		for (let i = start; i < end; i++) {
			const value1 = this.bytes[i];
			newBytes.push(value1);
			if (value1 === 255 && i !== end - 1) {
				if (this.bytes[i + 1] === 0) i++;
			}
		}
		const before = this.bytes.subarray(0, start);
		const after = this.bytes.subarray(end);
		this.bytes = new Uint8Array(before.length + newBytes.length + after.length);
		this.bytes.set(before, 0);
		this.bytes.set(newBytes, before.length);
		this.bytes.set(after, before.length + newBytes.length);
		this.view = new DataView(this.bytes.buffer);
	}
	readBytes(length) {
		const slice = this.bytes.subarray(this.pos, this.pos + length);
		this.pos += length;
		return slice;
	}
	readU8() {
		const value = this.view.getUint8(this.pos);
		this.pos += 1;
		return value;
	}
	readU16() {
		const value = this.view.getUint16(this.pos, false);
		this.pos += 2;
		return value;
	}
	readU24() {
		const high = this.view.getUint16(this.pos, false);
		const low = this.view.getUint8(this.pos + 2);
		this.pos += 3;
		return high * 256 + low;
	}
	readU32() {
		const value = this.view.getUint32(this.pos, false);
		this.pos += 4;
		return value;
	}
	readAscii(length) {
		let str = "";
		for (let i = 0; i < length; i++) str += String.fromCharCode(this.view.getUint8(this.pos + i));
		this.pos += length;
		return str;
	}
	readId3V2Frame() {
		if (this.header.majorVersion === 2) {
			const id = this.readAscii(3);
			if (id === "\0\0\0") return null;
			return {
				id,
				size: this.readU24(),
				flags: 0
			};
		} else {
			const id = this.readAscii(4);
			if (id === "\0\0\0\0") return null;
			const sizeRaw = this.readU32();
			let size = this.header.majorVersion === 4 ? decodeSynchsafe(sizeRaw) : sizeRaw;
			const flags = this.readU16();
			const headerEndPos = this.pos;
			const isSizeValid = (size) => {
				const nextPos = this.pos + size;
				if (nextPos > this.bytes.length) return false;
				if (nextPos <= this.bytes.length - this.frameHeaderSize()) {
					this.pos += size;
					const nextId = this.readAscii(4);
					if (nextId !== "\0\0\0\0" && !/[0-9A-Z]{4}/.test(nextId)) return false;
				}
				return true;
			};
			if (!isSizeValid(size)) {
				const otherSize = this.header.majorVersion === 4 ? sizeRaw : decodeSynchsafe(sizeRaw);
				if (isSizeValid(otherSize)) size = otherSize;
			}
			this.pos = headerEndPos;
			return {
				id,
				size,
				flags
			};
		}
	}
	readId3V2TextEncoding() {
		const number = this.readU8();
		if (number > 3) throw new Error(`Unsupported text encoding: ${number}`);
		return number;
	}
	readId3V2Text(encoding, until) {
		const startPos = this.pos;
		const data = this.readBytes(until - this.pos);
		switch (encoding) {
			case Id3V2TextEncoding.ISO_8859_1: {
				let str = "";
				for (let i = 0; i < data.length; i++) {
					const value = data[i];
					if (value === 0) {
						this.pos = startPos + i + 1;
						break;
					}
					str += String.fromCharCode(value);
				}
				return str;
			}
			case Id3V2TextEncoding.UTF_16_WITH_BOM: if (data[0] === 255 && data[1] === 254) {
				const decoder = new TextDecoder("utf-16le");
				const endIndex = coalesceIndex(data.findIndex((x, i) => x === 0 && data[i + 1] === 0 && i % 2 === 0), data.length);
				this.pos = startPos + Math.min(endIndex + 2, data.length);
				return decoder.decode(data.subarray(2, endIndex));
			} else if (data[0] === 254 && data[1] === 255) {
				const decoder = new TextDecoder("utf-16be");
				const endIndex = coalesceIndex(data.findIndex((x, i) => x === 0 && data[i + 1] === 0 && i % 2 === 0), data.length);
				this.pos = startPos + Math.min(endIndex + 2, data.length);
				return decoder.decode(data.subarray(2, endIndex));
			} else {
				const endIndex = coalesceIndex(data.findIndex((x) => x === 0), data.length);
				this.pos = startPos + Math.min(endIndex + 1, data.length);
				return textDecoder.decode(data.subarray(0, endIndex));
			}
			case Id3V2TextEncoding.UTF_16_BE_NO_BOM: {
				const decoder = new TextDecoder("utf-16be");
				const endIndex = coalesceIndex(data.findIndex((x, i) => x === 0 && data[i + 1] === 0 && i % 2 === 0), data.length);
				this.pos = startPos + Math.min(endIndex + 2, data.length);
				return decoder.decode(data.subarray(0, endIndex));
			}
			case Id3V2TextEncoding.UTF_8: {
				const endIndex = coalesceIndex(data.findIndex((x) => x === 0), data.length);
				this.pos = startPos + Math.min(endIndex + 1, data.length);
				return textDecoder.decode(data.subarray(0, endIndex));
			}
		}
	}
	readId3V2EncodingAndText(until) {
		if (this.pos >= until) return "";
		const encoding = this.readId3V2TextEncoding();
		return this.readId3V2Text(encoding, until);
	}
};
//#endregion
//#region src/engine/backgrounds.ts
var bg = (f) => `./backgrounds/${f}`;
var BACKGROUNDS = [
	{
		id: "mist",
		label: "Mist",
		kind: "video",
		src: bg("mist-loop.mp4"),
		alt: bg("mist-loop.webm"),
		thumb: bg("mist-loop-thumb.webp")
	},
	{
		id: "motes",
		label: "Light",
		kind: "video",
		src: bg("motes-loop.mp4"),
		alt: bg("motes-loop.webm"),
		thumb: bg("motes-loop-thumb.webp")
	},
	{
		id: "dunes",
		label: "Dunes",
		kind: "image",
		src: bg("dusk-dunes.jpg"),
		thumb: bg("dusk-dunes-thumb.webp")
	},
	{
		id: "night",
		label: "Night",
		kind: "image",
		src: bg("night-sky.jpg"),
		thumb: bg("night-sky-thumb.webp")
	},
	{
		id: "kid-moon",
		label: "Moon garden",
		kind: "image",
		src: bg("kid-moon.jpg"),
		thumb: bg("kid-moon-thumb.webp")
	},
	{
		id: "kid-dunes",
		label: "Desert dawn",
		kind: "image",
		src: bg("kid-dunes.jpg"),
		thumb: bg("kid-dunes-thumb.webp")
	},
	{
		id: "kid-clouds",
		label: "Soft clouds",
		kind: "video",
		src: bg("kid-clouds-loop.mp4"),
		alt: bg("kid-clouds-loop.webm"),
		thumb: bg("kid-clouds-loop-thumb.webp")
	},
	{
		id: "midnight",
		label: "Midnight",
		kind: "color",
		color: "#0f1b2d"
	},
	{
		id: "forest",
		label: "Forest",
		kind: "color",
		color: "#12291f"
	},
	{
		id: "charcoal",
		label: "Charcoal",
		kind: "color",
		color: "#1d1d22"
	}
];
/** The 3D light scenes were removed (owner, 2026-10-28): drafts that used one show this preset instead. */
var RETIRED_LIGHT = {
	"light:dawn": "kid-clouds",
	"light:stars": "night",
	"light:aurora": "night",
	"light:lanterns": "motes",
	"light:rays": "motes"
};
/** Backgrounds from the user's library (registered by src/data/library.ts), in library order. */
var library = /* @__PURE__ */ new Map();
var libraryBackgrounds = () => [...library.values()];
function registerBackground(b) {
	library.set(b.id, b);
}
function unregisterBackground(id) {
	library.delete(id);
}
var isBackground = (id) => library.has(id) || BACKGROUNDS.some((b) => b.id === id);
/** A scene whose media was deleted from the library shows a calm colour instead. */
var backgroundById = (id) => library.get(id) ?? BACKGROUNDS.find((b) => b.id === (RETIRED_LIGHT[id] ?? id)) ?? (id.includes(":") ? BACKGROUNDS.find((b) => b.id === "charcoal") : BACKGROUNDS[0]);
/** A seamlessly looping video whose current frame is copied into `canvas` by `prepare(t)`. */
var VideoLoop = class VideoLoop {
	sink;
	duration;
	canvas;
	iter = null;
	next = null;
	shown = -1;
	busy = null;
	constructor(sink, duration, w, h) {
		this.sink = sink;
		this.duration = duration;
		this.canvas = document.createElement("canvas");
		this.canvas.width = w;
		this.canvas.height = h;
	}
	/** Opens the first source this device can decode (H.264 MP4, then VP9 WebM). */
	static async open(...srcs) {
		let track = null;
		for (const src of srcs) {
			const t = await new Input({
				source: typeof src === "string" ? new UrlSource(src) : new BlobSource(src),
				formats: ALL_FORMATS
			}).getPrimaryVideoTrack();
			if (t && await t.canDecode()) {
				track = t;
				break;
			}
		}
		if (!track) throw new Error("This device cannot decode the background video");
		const duration = await track.computeDuration();
		const k = Math.min(1, Math.max(1080 / track.displayWidth, 1920 / track.displayHeight));
		const w = Math.round(track.displayWidth * k), h = Math.round(track.displayHeight * k);
		const loop = new VideoLoop(new CanvasSink(track, {
			width: w,
			height: h,
			fit: "cover",
			poolSize: 3
		}), duration, w, h);
		await loop.prepare(0);
		return loop;
	}
	get isBusy() {
		return this.busy !== null;
	}
	/** Make `canvas` hold the frame for time t (looped). Calls are serialized. Resolves true when the
	*  picture changed (a paused preview need not be redrawn otherwise). */
	prepare(t) {
		if (this.busy) return this.busy.then(() => this.prepare(t));
		this.busy = this.seek((t % this.duration + this.duration) % this.duration).finally(() => this.busy = null);
		return this.busy;
	}
	async seek(lt) {
		const before = this.shown;
		if (!this.iter || lt < this.shown || lt > this.shown + 1) {
			await this.iter?.return();
			this.iter = this.sink.canvases(lt);
			this.next = (await this.iter.next()).value ?? null;
			this.shown = -1;
		}
		let frame = null;
		while (this.next && this.next.timestamp <= lt + 1e-4) {
			frame = this.next;
			this.next = (await this.iter.next()).value ?? null;
		}
		if (frame) {
			this.canvas.getContext("2d").drawImage(frame.canvas, 0, 0, this.canvas.width, this.canvas.height);
			this.shown = frame.timestamp;
		}
		if (!frame && this.shown < 0 && this.next) {
			this.canvas.getContext("2d").drawImage(this.next.canvas, 0, 0, this.canvas.width, this.canvas.height);
			this.shown = this.next.timestamp;
		}
		return this.shown !== before;
	}
	dispose() {
		this.iter?.return();
		this.iter = null;
	}
};
function disposeMedia(m) {
	m.video?.dispose();
}
var images = /* @__PURE__ */ new Map();
async function loadBackground(b) {
	if (b.kind === "image") {
		const src = b.src;
		if (!images.has(src)) {
			const p = (typeof src === "string" ? fetch(src).then((r) => r.blob()) : Promise.resolve(src)).then((blob) => createImageBitmap(blob));
			p.catch(() => images.delete(src));
			images.set(src, p);
		}
		return {
			bg: b,
			image: await images.get(src)
		};
	}
	if (b.kind === "video") return {
		bg: b,
		video: await VideoLoop.open(...b.alt ? [b.src, b.alt] : [b.src])
	};
	return { bg: b };
}
//#endregion
export { EBMLWriter as C, validateMetadataTags as D, RichImageData as E, validateTrackDisposition as O, EBMLUnicodeString as S, AttachedFile as T, CODEC_STRING_MAP as _, isBackground as a, EBMLId as b, registerBackground as c, Input as d, CanvasSink as f, buildMatroskaMimeType as g, readAdtsFrameHeader as h, disposeMedia as i, unregisterBackground as l, BlobSource as m, VideoLoop as n, libraryBackgrounds as o, ALL_FORMATS as p, backgroundById as r, loadBackground as s, BACKGROUNDS as t, FileSlice as u, EBMLFloat32 as v, buildIsobmffMimeType as w, EBMLSignedInt as x, EBMLFloat64 as y };
