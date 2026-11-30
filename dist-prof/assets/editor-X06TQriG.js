const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./mediabunny-aac-encoder-Dg-gMjLn.js","./rolldown-runtime-B-lAHAz2.js","./preload-helper-pLTTlFDv.js","./custom-coder-DKG92Lwu.js","./ayahPicker-CvC2O_U0.js","./i18n-BgKUMknB.js","./dom-DKhyu8gd.js","./quran-B448pIRj.js","./translations-B1_eCan4.js","./prefs-Dousdwez.js","./limits-Cbdo3l4-.js","./tabs-C8ZWIKu0.js","./icons-YSrudWjy.js","./daily-GYgda20i.js","./playerHub-CXBNGFz8.js","./auth-DVcxtb_2.js","./config-CTbKjme1.js","./net-DhTU2aO1.js","./native-CXvNFce-.js","./dist-5ubE-ycm.js","./picker-CsxWZAyG.css","./esm-BL2EH6AX.js"])))=>i.map(i=>d[i]);
import "./rolldown-runtime-B-lAHAz2.js";
import { _ as t, a as fill, b as tr, i as errMsg, l as lang, u as loadStudioStrings, v as tOr, x as uiRef } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { n as h, s as studioLoader, u as toast } from "./dom-DKhyu8gd.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { i as getDraft, o as newDraftId, r as draftHash, s as saveDraft } from "./drafts-BJH7ZU4O.js";
import { _ as setReelLook, d as reelReciter, n as exportQuality, p as setExportQuality, u as reelLook, v as setReelReciter } from "./prefs-Dousdwez.js";
import { a as translationInfo, n as setTranslation, t as currentTranslation } from "./translations-B1_eCan4.js";
import { a as surahTajweed, c as surahWordMeanings, i as surahMeta, n as loadWordMap, o as surahText, r as reference, s as surahTranslation } from "./quran-B448pIRj.js";
import { c as shareFile, d as shareableLink, i as isNative, l as shareFiles, r as isIOS, s as saveVideo, t as exportGuard } from "./native-CXvNFce-.js";
import { i as perfSummary, n as perfRecord, o as feature, r as perfStart, s as setFeature } from "./perf-CSPWCyTq.js";
import { Y as mark, f as addShare, z as reelMade } from "./journey-DH50JNp1.js";
import "./limits-Cbdo3l4-.js";
import { a as setLiteSetting, i as liteSetting, n as liteAuto, r as liteMode } from "./lite-88F_HzYh.js";
import { t as errorReportsOn } from "./errors-AU4yzIgH.js";
import { $n as roundToDivisor, An as isIso639Dash2LanguageCode, At as serializeHevcDecoderConfigurationRecord, Bt as COLOR_PRIMARIES_MAP, Dn as isCodecReclaimedError, E as PCM_AUDIO_CODECS, Fn as isWebKit, Ft as buildAacAudioSpecificConfig, Gn as normalizeRotation, Gt as EventEmitter, Hn as missingWebCodecsClassMessage, Ht as CallSerializer, I as parsePcmCodec, It as parseAacAudioSpecificConfig, Jt as MATRIX_COEFFICIENTS_MAP, L as validateAudioChunkMetadata, Ln as keyValueIterator, Lt as Bitstream, M as extractVideoCodecString, N as generateAv1CodecConfigurationFromCodecString, Nn as isThenable, Nt as aacChannelMap, O as SUBTITLE_CODECS, P as generateVp9CodecConfigurationFromCodecString, Pn as isU32, Pt as aacFrequencyTable, Q as concatNalUnitsInLengthPrefixed, R as validateSubtitleMetadata, Rn as last, Rt as Logging, S as AUDIO_CODECS, St as parseEac3SyncFrame, T as OPUS_SAMPLE_RATE, Tt as parseOpusIdentificationHeader, Un as multiplyMatrices, X as buildDtsSpecificBox, Xt as RAD_TO_DEG, Zn as rotationMatrix, Zt as TRANSFER_CHARACTERISTICS_MAP, a as customVideoEncoders, ar as textEncoder, at as extractHevcDecoderConfigurationRecord, b as EncodedPacket, c as buildQuantizerEncodeOptions, cn as centeredTransformationMatrix, d as resolveQuality, er as scaleMatrix, f as validateAudioEncodingConfig, fr as wait, g as audioSampleToInterleavedFormat, h as VideoSample, hn as extractRotationFromMatrix, ht as parseAc3SyncFrame, jn as isNumber, k as VIDEO_CODECS, kn as isI32, kt as serializeAvcDecoderConfigurationRecord, l as buildVideoEncoderConfigs, ln as clamp, lr as toUint8Array, lt as extractVp9CodecInfoFromPacket, m as AudioSample, mn as computeRationalApproximation, mt as iterateNalUnitsInAnnexB, nn as assert, nr as setUint24, nt as extractAv1CodecInfoFromPacket, on as binarySearchLessOrEqual, or as toArray, p as validateVideoEncodingConfig, pn as colorSpaceIsEmpty, pr as writeBits, qn as promiseWithResolvers, qt as IDENTITY_MATRIX, r as customAudioEncoders, rn as assertNever, rr as simplifyRational, rt as extractAvcDecoderConfigurationRecord, s as buildAudioEncoderConfig, tr as setInt24, tt as determineVideoPacketType, u as canEncodeAudio, ur as uint8ArraysAreEqual, v as toInterleavedAudioFormat, vn as floorToDivisor, w as NON_PCM_AUDIO_CODECS, wn as imageMimeTypeToExtension, yt as parseDtsFrame, z as validateVideoChunkMetadata, zt as AsyncMutex } from "./custom-coder-DKG92Lwu.js";
import { C as EBMLWriter, D as validateMetadataTags, E as RichImageData, O as validateTrackDisposition, S as EBMLUnicodeString, T as AttachedFile, _ as CODEC_STRING_MAP, a as isBackground, b as EBMLId, g as buildMatroskaMimeType, h as readAdtsFrameHeader, i as disposeMedia, o as libraryBackgrounds, r as backgroundById, s as loadBackground, t as BACKGROUNDS, u as FileSlice, v as EBMLFloat32, w as buildIsobmffMimeType, x as EBMLSignedInt, y as EBMLFloat64 } from "./backgrounds-CrMKRQV1.js";
import { t as require___vite_browser_external } from "./__vite-browser-external-CpiEYJs2.js";
import { r as qdcSurah } from "./qdc-DUe5GoDI.js";
import { c as reciterById, d as reciterPickerLabel, i as covers, l as reciterCredit, n as RECITERS, o as groupRecordings, s as hasAlignedWords, u as reciterFor } from "./reciters-CcksF1jw.js";
import { a as mp3quranSurah, n as mp3quranRange, o as alignedWords, t as UncheckedRange } from "./mp3quran-BOK-wKiq.js";
import { n as popularReciters, r as recordReel } from "./popular-BrRDSIaa.js";
import { o as favouritesFirst } from "./reciterDownload-DJDqNRIz.js";
import { a as SCRIM_STRENGTH, c as currentMood, i as MOODS, l as darkK, n as GRADES, o as VIGNETTE_DEFAULT, r as GRAIN_DEFAULT, s as applyMood, t as COLOURS, u as darkOf } from "./moods-BsV8bdyk.js";
import { C as currentVibe, S as currentStyle, _ as storageUsed, a as SOURCE_NAME, b as applyStyle, c as downloadHit, d as stockId, f as stockSources, g as smallImage, h as loadLibrary, l as searchStock, m as importFile, n as takeStarter, o as SOURCE_SITE, p as deleteMedia, r as waitStarter, s as SUGGESTIONS, u as stockEnabled, v as STYLES, w as recommendVibe, x as applyVibe, y as VIBES } from "./starter-UiahCE1Q.js";
import { $ as poseAt, $t as arrangeAudio, A as MARK_FX_LEN, At as FORMATS, B as markKeyAt, Bt as halfUnits, C as drawScenes, Ct as EN_LINE, D as snapPoints, Dt as FONT_EN_SANS, E as sceneSpans, Et as FONT_EN_ROUND, F as defaultMark, Ft as ayahPages, G as registerLogo, Gt as titleBlock, H as markPose, Ht as lineUnits, I as knockedLogo, It as clampArSize, J as addKey, Jt as AMBIENCES, K as validMark, Kt as translationPages, L as logoImage, Lt as fitArabic, M as MARK_POS, Mt as SAFE, N as MARK_SIZE, Nt as TITLE_SIZES, O as videoTime, Ot as FONT_NAME, P as cleanMarkText, Pt as W, Q as placed, Qt as addEcho, R as markAddKey, Rt as fitEnglish, S as clipIn, St as AR_LINE, T as prepareScenes, Tt as FONT_EN, U as markRemoveKey, Ut as nearestTextSize, V as markPlaced, Vt as isFormat, W as markShown, Wt as setFrame, X as fitTextPose, Xt as ECHO_PRESETS, Y as fitBgPose, Yt as addAmbience, Z as keyIndex, Zt as SAMPLE_RATE, _t as snow, a as PAUSES, at as put, b as SLOWMO, bt as gpuPicked, c as cleanDedication, ct as TOUCHES, d as giveEnding, dt as caustics, en as ayahAudio, et as removeKey, ft as leak, g as restoreProject, gt as ripple, h as pacing, ht as rain, it as setTextShadow, j as MARK_KEY_S, jt as H, k as MARK_FX, kt as FONT_UI, lt as bloom, m as newProject, mt as motes, nn as polishAudio, nt as drawText, ot as roundK, p as lookOf, pt as mist, q as IDENTITY, qt as wordUnits, rn as sliceAudio$1, rt as pxScale, s as applyLook, st as sprite, tn as mixdown, tt as TEXT_EFFECTS, u as frameStyle, ut as bokeh, v as CLIP_FITS, vt as gpuFinish, w as planScenes, wt as FONT_AR, x as TRANSITIONS, xt as gpuTrial, y as MIN_RATE, yt as gpuPick, z as markFx, zt as frameLayout } from "./project-DP3A0QDy.js";
import { i as timeEvents, n as parseSpans, o as wordMeanings, r as recitedSpan, t as displayWords } from "./words-hPe8uOS3.js";
import { b as voiceStart, d as audioSpans, f as breathJoins, g as planQdcReel, h as planClipReel, i as LEAD_IN, u as arrangeReel, v as trimLimits, y as voiceOnset } from "./recitation-D_t2XviT.js";
import { n as fpsLog, t as clearFpsLog } from "./fps-CSlqGfIj.js";
import { t as starButton } from "./favStar-CxjTH2AF.js";
import { n as recordingChips, r as sampleButton, t as reciterSearchBox } from "./recordings-CeLF9wbD.js";
import { t as translationList } from "./translationPicker-BqKQghuj.js";
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var VERSIONED_NAME = `Mediabunny v1.61.3`;
//#endregion
//#region node_modules/mediabunny/dist/modules/src/pcm.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var toUlaw = (s16) => {
	const MULAW_MAX = 8191;
	const MULAW_BIAS = 33;
	let number = s16 >> 2;
	let mask = 4096;
	let sign = 0;
	let position = 12;
	let lsb = 0;
	if (number < 0) {
		number = -number;
		sign = 128;
	}
	number += MULAW_BIAS;
	if (number > MULAW_MAX) number = MULAW_MAX;
	while ((number & mask) !== mask && position >= 5) {
		mask >>= 1;
		position--;
	}
	lsb = number >> position - 4 & 15;
	return ~(sign | position - 5 << 4 | lsb) & 255;
};
var toAlaw = (s16) => {
	const ALAW_MAX = 4095;
	let mask = 2048;
	let sign = 0;
	let position = 11;
	let lsb = 0;
	let number = s16 >> 3;
	if (number < 0) number = -number - 1;
	else sign = 128;
	if (number > ALAW_MAX) number = ALAW_MAX;
	while ((number & mask) !== mask && position >= 5) {
		mask >>= 1;
		position--;
	}
	lsb = number >> (position === 4 ? 1 : position - 4) & 15;
	return (sign | position - 4 << 4 | lsb) ^ 85;
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/muxer.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var Muxer = class {
	constructor(output) {
		this.mutex = new AsyncMutex();
		this.trackTimestampInfo = /* @__PURE__ */ new WeakMap();
		this.output = output;
	}
	onTrackClose(track) {}
	validateTimestamp(track, timestampInSeconds, isKeyPacket) {
		let timestampInfo = this.trackTimestampInfo.get(track);
		if (!timestampInfo) {
			if (!isKeyPacket) throw new Error("First packet must be a key packet.");
			timestampInfo = {
				maxTimestamp: timestampInSeconds,
				maxTimestampBeforeLastKeyPacket: null
			};
			this.trackTimestampInfo.set(track, timestampInfo);
		} else {
			if (isKeyPacket) timestampInfo.maxTimestampBeforeLastKeyPacket = timestampInfo.maxTimestamp;
			if (timestampInfo.maxTimestampBeforeLastKeyPacket !== null && timestampInSeconds < timestampInfo.maxTimestampBeforeLastKeyPacket) throw new Error(`Timestamps cannot be smaller than the largest timestamp of the previous GOP (a GOP begins with a key packet and ends right before the next key packet). Got ${timestampInSeconds}s, but largest timestamp is ${timestampInfo.maxTimestampBeforeLastKeyPacket}s.`);
			timestampInfo.maxTimestamp = Math.max(timestampInfo.maxTimestamp, timestampInSeconds);
		}
	}
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/subtitles.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var inlineTimestampRegex = /<(?:(\d{2}):)?(\d{2}):(\d{2}).(\d{3})>/g;
var timestampRegex = /(?:(\d{2}):)?(\d{2}):(\d{2}).(\d{3})/;
var parseSubtitleTimestamp = (string) => {
	const match = timestampRegex.exec(string);
	if (!match) throw new Error("Expected match.");
	return 36e5 * Number(match[1] || "0") + 6e4 * Number(match[2]) + 1e3 * Number(match[3]) + Number(match[4]);
};
var formatSubtitleTimestamp = (timestamp) => {
	const hours = Math.floor(timestamp / 36e5);
	const minutes = Math.floor(timestamp % 36e5 / 6e4);
	const seconds = Math.floor(timestamp % 6e4 / 1e3);
	const milliseconds = timestamp % 1e3;
	return hours.toString().padStart(2, "0") + ":" + minutes.toString().padStart(2, "0") + ":" + seconds.toString().padStart(2, "0") + "." + milliseconds.toString().padStart(3, "0");
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/isobmff/isobmff-boxes.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var IsobmffBoxWriter = class {
	constructor(writer) {
		this.writer = writer;
		this.helper = /* @__PURE__ */ new Uint8Array(8);
		this.helperView = new DataView(this.helper.buffer);
		/**
		* Stores the position from the start of the file to where boxes elements have been written. This is used to
		* rewrite/edit elements that were already added before, and to measure sizes of things.
		*/
		this.offsets = /* @__PURE__ */ new WeakMap();
	}
	writeU32(value) {
		this.helperView.setUint32(0, value, false);
		this.writer.write(this.helper.subarray(0, 4));
	}
	writeU64(value) {
		this.helperView.setUint32(0, Math.floor(value / 2 ** 32), false);
		this.helperView.setUint32(4, value, false);
		this.writer.write(this.helper.subarray(0, 8));
	}
	writeAscii(text) {
		for (let i = 0; i < text.length; i++) {
			this.helperView.setUint8(i % 8, text.charCodeAt(i));
			if (i % 8 === 7) this.writer.write(this.helper);
		}
		if (text.length % 8 !== 0) this.writer.write(this.helper.subarray(0, text.length % 8));
	}
	writeBox(box) {
		this.offsets.set(box, this.writer.getPos());
		if (box.contents && !box.children) {
			this.writeBoxHeader(box, box.size ?? box.contents.byteLength + 8);
			this.writer.write(box.contents);
		} else {
			const startPos = this.writer.getPos();
			this.writeBoxHeader(box, 0);
			if (box.contents) this.writer.write(box.contents);
			if (box.children) {
				for (const child of box.children) if (child) this.writeBox(child);
			}
			const endPos = this.writer.getPos();
			const size = box.size ?? endPos - startPos;
			this.writer.seek(startPos);
			this.writeBoxHeader(box, size);
			this.writer.seek(endPos);
		}
	}
	writeBoxHeader(box, size) {
		this.writeU32(box.largeSize ? 1 : size);
		this.writeAscii(box.type);
		if (box.largeSize) this.writeU64(size);
	}
	measureBoxHeader(box) {
		return 8 + (box.largeSize ? 8 : 0);
	}
	patchBox(box) {
		const boxOffset = this.offsets.get(box);
		assert(boxOffset !== void 0);
		const endPos = this.writer.getPos();
		this.writer.seek(boxOffset);
		this.writeBox(box);
		this.writer.seek(endPos);
	}
	measureBox(box) {
		if (box.contents && !box.children) return this.measureBoxHeader(box) + box.contents.byteLength;
		else {
			let result = this.measureBoxHeader(box);
			if (box.contents) result += box.contents.byteLength;
			if (box.children) {
				for (const child of box.children) if (child) result += this.measureBox(child);
			}
			return result;
		}
	}
};
var bytes = /* #__PURE__ */ new Uint8Array(8);
var view = /* #__PURE__ */ new DataView(bytes.buffer);
var u8 = (value) => {
	return [(value % 256 + 256) % 256];
};
var u16 = (value) => {
	view.setUint16(0, value, false);
	return [bytes[0], bytes[1]];
};
var i16 = (value) => {
	view.setInt16(0, value, false);
	return [bytes[0], bytes[1]];
};
var u24 = (value) => {
	view.setUint32(0, value, false);
	return [
		bytes[1],
		bytes[2],
		bytes[3]
	];
};
var u32 = (value) => {
	view.setUint32(0, value, false);
	return [
		bytes[0],
		bytes[1],
		bytes[2],
		bytes[3]
	];
};
var i32 = (value) => {
	view.setInt32(0, value, false);
	return [
		bytes[0],
		bytes[1],
		bytes[2],
		bytes[3]
	];
};
var u64 = (value) => {
	view.setUint32(0, Math.floor(value / 2 ** 32), false);
	view.setUint32(4, value, false);
	return [
		bytes[0],
		bytes[1],
		bytes[2],
		bytes[3],
		bytes[4],
		bytes[5],
		bytes[6],
		bytes[7]
	];
};
var i64 = (value) => {
	view.setInt32(0, Math.floor(value / 2 ** 32), false);
	view.setUint32(4, value, false);
	return [
		bytes[0],
		bytes[1],
		bytes[2],
		bytes[3],
		bytes[4],
		bytes[5],
		bytes[6],
		bytes[7]
	];
};
var fixed_8_8 = (value) => {
	view.setInt16(0, 256 * value, false);
	return [bytes[0], bytes[1]];
};
var fixed_16_16 = (value) => {
	view.setInt32(0, 2 ** 16 * value, false);
	return [
		bytes[0],
		bytes[1],
		bytes[2],
		bytes[3]
	];
};
var fixed_2_30 = (value) => {
	view.setInt32(0, 2 ** 30 * value, false);
	return [
		bytes[0],
		bytes[1],
		bytes[2],
		bytes[3]
	];
};
var variableUnsignedInt = (value, byteLength) => {
	const bytes = [];
	let remaining = value;
	do {
		let byte = remaining & 127;
		remaining >>= 7;
		if (bytes.length > 0) byte |= 128;
		bytes.push(byte);
		if (byteLength !== void 0) byteLength--;
	} while (remaining > 0 || byteLength);
	return bytes.reverse();
};
var ascii = (text, nullTerminated = false) => {
	const bytes = Array(text.length).fill(null).map((_, i) => text.charCodeAt(i));
	if (nullTerminated) bytes.push(0);
	return bytes;
};
var matrixToBytes = (matrix) => {
	return [
		fixed_16_16(matrix[0]),
		fixed_16_16(matrix[1]),
		fixed_2_30(matrix[2]),
		fixed_16_16(matrix[3]),
		fixed_16_16(matrix[4]),
		fixed_2_30(matrix[5]),
		fixed_16_16(matrix[6]),
		fixed_16_16(matrix[7]),
		fixed_2_30(matrix[8])
	];
};
var box = (type, contents, children) => ({
	type,
	contents: contents && new Uint8Array(contents.flat(10)),
	children
});
/** A FullBox always starts with a version byte, followed by three flag bytes. */
var fullBox = (type, version, flags, contents, children) => box(type, [
	u8(version),
	u24(flags),
	contents ?? []
], children);
/**
* File Type Compatibility Box: Allows the reader to determine whether this is a type of file that the
* reader understands.
*/
var ftyp = (details) => {
	const minorVersion = 512;
	if (details.isQuickTime) return box("ftyp", [
		ascii("qt  "),
		u32(minorVersion),
		ascii("qt  ")
	]);
	if (details.fragmented) {
		if (details.cmaf) return box("ftyp", [
			ascii("iso5"),
			u32(minorVersion),
			ascii("iso5"),
			ascii("iso6"),
			ascii("mp41"),
			ascii("cmfc"),
			ascii("dash")
		]);
		else return box("ftyp", [
			ascii("iso5"),
			u32(minorVersion),
			ascii("iso5"),
			ascii("iso6"),
			ascii("mp41")
		]);
	}
	return box("ftyp", [
		ascii("isom"),
		u32(minorVersion),
		ascii("isom"),
		details.holdsAvc ? ascii("avc1") : [],
		ascii("mp41")
	]);
};
/** Segment Type Box */
var styp = () => box("styp", [
	ascii("iso5"),
	u32(0),
	ascii("iso5"),
	ascii("iso6"),
	ascii("mp41"),
	ascii("cmfc"),
	ascii("dash")
]);
/** Segment Index Box */
var sidx = (muxer, referencedSize) => {
	const earliestPresentationTime = Math.max(0, muxer.minWrittenTimestamp);
	let duration = Math.max(0, muxer.maxWrittenEndTimestamp - earliestPresentationTime);
	if (!Number.isFinite(duration)) duration = 0;
	return fullBox("sidx", 1, 0, [
		u32(1),
		u32(GLOBAL_TIMESCALE),
		u64(intoTimescale(earliestPresentationTime, GLOBAL_TIMESCALE)),
		u64(0),
		u16(0),
		u16(1),
		u32(referencedSize & 2147483647),
		u32(intoTimescale(duration, GLOBAL_TIMESCALE)),
		u32(0)
	]);
};
/** Movie Sample Data Box. Contains the actual frames/samples of the media. */
var mdat = (reserveLargeSize) => ({
	type: "mdat",
	largeSize: reserveLargeSize
});
/** Free Space Box: A box that designates unused space in the movie data file. */
var free = (size) => ({
	type: "free",
	size
});
/**
* Movie Box: Used to specify the information that defines a movie - that is, the information that allows
* an application to interpret the sample data that is stored elsewhere.
*/
var moov = (muxer) => {
	return box("moov", void 0, [
		mvhd(muxer.creationTime, muxer.trackDatas),
		...muxer.trackDatas.map((x) => trak(x, muxer.creationTime)),
		muxer.isFragmented ? mvex(muxer.trackDatas) : null,
		udta(muxer)
	]);
};
/** Movie Header Box: Used to specify the characteristics of the entire movie, such as timescale and duration. */
var mvhd = (creationTime, trackDatas) => {
	const duration = Math.max(0, ...trackDatas.map((trackData) => Math.max(0, intoTimescale(presentationSpan(trackData), GLOBAL_TIMESCALE) + intoTimescale(trackData.startTimestampOffset ?? 0, GLOBAL_TIMESCALE))));
	const nextTrackId = Math.max(0, ...trackDatas.map((x) => x.track.id)) + 1;
	const needsU64 = !isU32(creationTime) || !isU32(duration);
	const u32OrU64 = needsU64 ? u64 : u32;
	return fullBox("mvhd", +needsU64, 0, [
		u32OrU64(creationTime),
		u32OrU64(creationTime),
		u32(GLOBAL_TIMESCALE),
		u32OrU64(duration),
		fixed_16_16(1),
		fixed_8_8(1),
		Array(10).fill(0),
		matrixToBytes(IDENTITY_MATRIX),
		Array(24).fill(0),
		u32(nextTrackId)
	]);
};
/**
* Track Box: Defines a single track of a movie. A movie may consist of one or more tracks. Each track is
* independent of the other tracks in the movie and carries its own temporal and spatial information. Each Track Box
* contains its associated Media Box.
*/
var trak = (trackData, creationTime) => {
	const trackMetadata = getTrackMetadata(trackData);
	const needsEditList = trackData.startTimestampOffset !== null && trackData.startTimestampOffset !== 0;
	return box("trak", void 0, [
		tkhd(trackData, creationTime),
		needsEditList ? edts(trackData) : null,
		mdia(trackData, creationTime),
		trackMetadata.name !== void 0 ? box("udta", void 0, [box("name", [...textEncoder.encode(trackMetadata.name)])]) : null
	]);
};
/** Track Header Box: Specifies the characteristics of a single track within a movie. */
var tkhd = (trackData, creationTime) => {
	const durationInGlobalTimescale = Math.max(0, intoTimescale(presentationSpan(trackData), GLOBAL_TIMESCALE) + intoTimescale(trackData.startTimestampOffset ?? 0, GLOBAL_TIMESCALE));
	const needsU64 = !isU32(creationTime) || !isU32(durationInGlobalTimescale);
	const u32OrU64 = needsU64 ? u64 : u32;
	let matrix;
	if (trackData.type === "video" && trackData.track.metadata.transformationMatrix) matrix = trackData.track.metadata.transformationMatrix;
	else if (trackData.type === "video") {
		const { rotation, flip } = trackData.track.metadata;
		const linear = multiplyMatrices(rotationMatrix(rotation ?? 0), scaleMatrix(flip ? -1 : 1, 1));
		matrix = centeredTransformationMatrix(linear, trackData.info.width, trackData.info.height);
	} else matrix = IDENTITY_MATRIX;
	let flags = 2;
	if (trackData.track.metadata.disposition?.default !== false) flags |= 1;
	const alternateGroup = trackData.type === "video" ? 0 : trackData.type === "audio" ? 1 : trackData.type === "subtitle" ? 2 : assertNever(trackData);
	return fullBox("tkhd", +needsU64, flags, [
		u32OrU64(creationTime),
		u32OrU64(creationTime),
		u32(trackData.track.id),
		u32(0),
		u32OrU64(durationInGlobalTimescale),
		Array(8).fill(0),
		u16(0),
		u16(alternateGroup),
		fixed_8_8(trackData.type === "audio" ? 1 : 0),
		u16(0),
		matrixToBytes(matrix),
		fixed_16_16(trackData.type === "video" ? trackData.info.width : 0),
		fixed_16_16(trackData.type === "video" ? trackData.info.height : 0)
	]);
};
/** Edit Box: Specifies edits to the track's media. */
var edts = (trackData) => {
	const offset = trackData.startTimestampOffset;
	assert(offset !== null);
	if (offset > 0) {
		const startOffset = intoTimescale(offset, GLOBAL_TIMESCALE);
		const mediaDuration = intoTimescale(presentationSpan(trackData), GLOBAL_TIMESCALE);
		const needs64Bits = !isU32(startOffset) || !isU32(mediaDuration);
		const u32OrU64 = needs64Bits ? u64 : u32;
		const i32OrI64 = needs64Bits ? i64 : i32;
		return box("edts", void 0, [fullBox("elst", needs64Bits ? 1 : 0, 0, [
			u32(2),
			u32OrU64(startOffset),
			i32OrI64(-1),
			fixed_16_16(1),
			u32OrU64(mediaDuration),
			i32OrI64(0),
			fixed_16_16(1)
		])]);
	} else {
		const mediaTime = intoTimescale(-offset, trackData.timescale);
		const mediaDuration = Math.max(0, intoTimescale(presentationSpan(trackData), GLOBAL_TIMESCALE) + intoTimescale(offset, GLOBAL_TIMESCALE));
		const needs64Bits = !isI32(mediaTime) || !isU32(mediaDuration);
		const u32OrU64 = needs64Bits ? u64 : u32;
		const i32OrI64 = needs64Bits ? i64 : i32;
		return box("edts", void 0, [fullBox("elst", needs64Bits ? 1 : 0, 0, [
			u32(1),
			u32OrU64(mediaDuration),
			i32OrI64(mediaTime),
			fixed_16_16(1)
		])]);
	}
};
/** Media Box: Describes and define a track's media type and sample data. */
var mdia = (trackData, creationTime) => box("mdia", void 0, [
	mdhd(trackData, creationTime),
	hdlr(true, TRACK_TYPE_TO_COMPONENT_SUBTYPE[trackData.type], TRACK_TYPE_TO_HANDLER_NAME[trackData.type]),
	minf(trackData)
]);
/** Media Header Box: Specifies the characteristics of a media, including timescale and duration. */
var mdhd = (trackData, creationTime) => {
	const localDuration = intoTimescale(presentationSpan(trackData), trackData.timescale);
	const needsU64 = !isU32(creationTime) || !isU32(localDuration);
	const u32OrU64 = needsU64 ? u64 : u32;
	return fullBox("mdhd", +needsU64, 0, [
		u32OrU64(creationTime),
		u32OrU64(creationTime),
		u32(trackData.timescale),
		u32OrU64(localDuration),
		u16(getLanguageCodeInt(trackData.track.metadata.languageCode ?? "und")),
		u16(0)
	]);
};
var TRACK_TYPE_TO_COMPONENT_SUBTYPE = {
	video: "vide",
	audio: "soun",
	subtitle: "text"
};
var TRACK_TYPE_TO_HANDLER_NAME = {
	video: "MediabunnyVideoHandler",
	audio: "MediabunnySoundHandler",
	subtitle: "MediabunnyTextHandler"
};
/** Handler Reference Box. */
var hdlr = (hasComponentType, handlerType, name, manufacturer = "\0\0\0\0") => fullBox("hdlr", 0, 0, [
	hasComponentType ? ascii("mhlr") : u32(0),
	ascii(handlerType),
	ascii(manufacturer),
	u32(0),
	u32(0),
	ascii(name, true)
]);
/**
* Media Information Box: Stores handler-specific information for a track's media data. The media handler uses this
* information to map from media time to media data and to process the media data.
*/
var minf = (trackData) => box("minf", void 0, [
	TRACK_TYPE_TO_HEADER_BOX[trackData.type](),
	dinf(),
	stbl(trackData)
]);
/** Video Media Information Header Box: Defines specific color and graphics mode information. */
var vmhd = () => fullBox("vmhd", 0, 1, [
	u16(0),
	u16(0),
	u16(0),
	u16(0)
]);
/** Sound Media Information Header Box: Stores the sound media's control information, such as balance. */
var smhd = () => fullBox("smhd", 0, 0, [u16(0), u16(0)]);
/** Null Media Header Box. */
var nmhd = () => fullBox("nmhd", 0, 0);
var TRACK_TYPE_TO_HEADER_BOX = {
	video: vmhd,
	audio: smhd,
	subtitle: nmhd
};
/**
* Data Information Box: Contains information specifying the data handler component that provides access to the
* media data. The data handler component uses the Data Information Box to interpret the media's data.
*/
var dinf = () => box("dinf", void 0, [dref()]);
/**
* Data Reference Box: Contains tabular data that instructs the data handler component how to access the media's data.
*/
var dref = () => fullBox("dref", 0, 0, [u32(1)], [url()]);
var url = () => fullBox("url ", 0, 1);
/**
* Sample Table Box: Contains information for converting from media time to sample number to sample location. This box
* also indicates how to interpret the sample (for example, whether to decompress the video data and, if so, how).
*/
var stbl = (trackData) => {
	const needsCtts = trackData.compositionTimeOffsetTable.length > 1 || trackData.compositionTimeOffsetTable.some((x) => x.sampleCompositionTimeOffset !== 0);
	return box("stbl", void 0, [
		stsd(trackData),
		stts(trackData),
		needsCtts ? ctts(trackData) : null,
		needsCtts ? cslg(trackData) : null,
		stsc(trackData),
		stsz(trackData),
		stco(trackData),
		stss(trackData)
	]);
};
/**
* Sample Description Box: Stores information that allows you to decode samples in the media. The data stored in the
* sample description varies, depending on the media type.
*/
var stsd = (trackData) => {
	let sampleDescription;
	if (trackData.type === "video") sampleDescription = videoSampleDescription(videoCodecToBoxName(trackData.track.source._codec, trackData.info.decoderConfig.codec), trackData);
	else if (trackData.type === "audio") {
		const boxName = audioCodecToBoxName(trackData.track.source._codec, trackData.info.decoderConfig.codec, trackData.muxer.isQuickTime);
		assert(boxName);
		sampleDescription = soundSampleDescription(boxName, trackData);
	} else if (trackData.type === "subtitle") sampleDescription = subtitleSampleDescription(SUBTITLE_CODEC_TO_BOX_NAME[trackData.track.source._codec], trackData);
	assert(sampleDescription);
	return fullBox("stsd", 0, 0, [u32(1)], [sampleDescription]);
};
/** Video Sample Description Box: Contains information that defines how to interpret video media data. */
var videoSampleDescription = (compressionType, trackData) => box(compressionType, [
	Array(6).fill(0),
	u16(1),
	u16(0),
	u16(0),
	Array(12).fill(0),
	u16(trackData.info.width),
	u16(trackData.info.height),
	u32(4718592),
	u32(4718592),
	u32(0),
	u16(1),
	u8(VERSIONED_NAME.length),
	ascii(VERSIONED_NAME),
	Array(31 - VERSIONED_NAME.length).fill(0),
	u16(trackData.info.hasAlphaChannel ? 32 : 24),
	i16(65535)
], [
	VIDEO_CODEC_TO_CONFIGURATION_BOX[trackData.track.source._codec]?.(trackData) ?? null,
	pasp(trackData),
	colorSpaceIsEmpty(trackData.info.decoderConfig.colorSpace) ? null : colr(trackData),
	btrt(trackData)
]);
/** Bit Rate Box: Signals the average and peak bitrate of the track. */
var btrt = (trackData) => {
	if (trackData.avgBitrate === 0 && trackData.maxBitrate === 0) return null;
	return box("btrt", [
		u32(0),
		u32(trackData.maxBitrate),
		u32(trackData.avgBitrate)
	]);
};
/** Pixel Aspect Ratio Box: Specifies pixel width:height spacing for non-square pixels. */
var pasp = (trackData) => {
	if (trackData.info.pixelAspectRatio.num === trackData.info.pixelAspectRatio.den) return null;
	return box("pasp", [u32(trackData.info.pixelAspectRatio.num), u32(trackData.info.pixelAspectRatio.den)]);
};
/** Colour Information Box: Specifies the color space of the video. */
var colr = (trackData) => {
	const colorSpace = trackData.info.decoderConfig.colorSpace;
	return box("colr", [
		ascii(trackData.muxer.isQuickTime ? "nclc" : "nclx"),
		u16(colorSpace?.primaries != null ? COLOR_PRIMARIES_MAP[colorSpace.primaries] : 2),
		u16(colorSpace?.transfer != null ? TRANSFER_CHARACTERISTICS_MAP[colorSpace.transfer] : 2),
		u16(colorSpace?.matrix != null ? MATRIX_COEFFICIENTS_MAP[colorSpace.matrix] : 2),
		trackData.muxer.isQuickTime ? [] : u8((colorSpace?.fullRange ? 1 : 0) << 7)
	]);
};
/** AVC Configuration Box: Provides additional information to the decoder. */
var avcC = (trackData) => trackData.info.decoderConfig && box("avcC", [...toUint8Array(trackData.info.decoderConfig.description)]);
/** HEVC Configuration Box: Provides additional information to the decoder. */
var hvcC = (trackData) => trackData.info.decoderConfig && box("hvcC", [...toUint8Array(trackData.info.decoderConfig.description)]);
/** VP Configuration Box: Provides additional information to the decoder. */
var vpcC = (trackData) => {
	if (!trackData.info.decoderConfig) return null;
	const decoderConfig = trackData.info.decoderConfig;
	const parts = decoderConfig.codec.split(".");
	const profile = Number(parts[1]);
	const level = Number(parts[2]);
	const bitDepth = Number(parts[3]);
	const chromaSubsampling = parts[4] ? Number(parts[4]) : 1;
	const videoFullRangeFlag = parts[8] ? Number(parts[8]) : Number(decoderConfig.colorSpace?.fullRange ?? 0);
	const thirdByte = (bitDepth << 4) + (chromaSubsampling << 1) + videoFullRangeFlag;
	const colourPrimaries = parts[5] ? Number(parts[5]) : decoderConfig.colorSpace?.primaries ? COLOR_PRIMARIES_MAP[decoderConfig.colorSpace.primaries] : 1;
	const transferCharacteristics = parts[6] ? Number(parts[6]) : decoderConfig.colorSpace?.transfer ? TRANSFER_CHARACTERISTICS_MAP[decoderConfig.colorSpace.transfer] : 1;
	const matrixCoefficients = parts[7] ? Number(parts[7]) : decoderConfig.colorSpace?.matrix ? MATRIX_COEFFICIENTS_MAP[decoderConfig.colorSpace.matrix] : 1;
	return fullBox("vpcC", 1, 0, [
		u8(profile),
		u8(level),
		u8(thirdByte),
		u8(colourPrimaries),
		u8(transferCharacteristics),
		u8(matrixCoefficients),
		u16(0)
	]);
};
/** AV1 Configuration Box: Provides additional information to the decoder. */
var av1C = (trackData) => {
	return box("av1C", generateAv1CodecConfigurationFromCodecString(trackData.info.decoderConfig.codec));
};
/** Sound Sample Description Box: Contains information that defines how to interpret sound media data. */
var soundSampleDescription = (compressionType, trackData) => {
	let version = 0;
	let contents;
	let sampleSizeInBits = 16;
	const isPcmCodec = PCM_AUDIO_CODECS.includes(trackData.track.source._codec);
	if (isPcmCodec) {
		const codec = trackData.track.source._codec;
		const { sampleSize } = parsePcmCodec(codec);
		sampleSizeInBits = 8 * sampleSize;
		if (sampleSizeInBits > 16) version = 1;
	}
	if (trackData.muxer.isQuickTime) version = 1;
	if (version === 0) contents = [
		Array(6).fill(0),
		u16(1),
		u16(version),
		u16(0),
		u32(0),
		u16(trackData.info.numberOfChannels),
		u16(sampleSizeInBits),
		u16(0),
		u16(0),
		u16(trackData.info.sampleRate < 2 ** 16 ? trackData.info.sampleRate : 0),
		u16(0)
	];
	else {
		const compressionId = isPcmCodec ? 0 : -2;
		contents = [
			Array(6).fill(0),
			u16(1),
			u16(version),
			u16(0),
			u32(0),
			u16(trackData.info.numberOfChannels),
			u16(Math.min(sampleSizeInBits, 16)),
			i16(compressionId),
			u16(0),
			u16(trackData.info.sampleRate < 2 ** 16 ? trackData.info.sampleRate : 0),
			u16(0),
			isPcmCodec ? [
				u32(1),
				u32(sampleSizeInBits / 8),
				u32(trackData.info.numberOfChannels * sampleSizeInBits / 8)
			] : [
				u32(0),
				u32(0),
				u32(0)
			],
			u32(2)
		];
	}
	return box(compressionType, contents, [audioCodecToConfigurationBox(trackData.track.source._codec, trackData.muxer.isQuickTime)?.(trackData) ?? null, btrt(trackData)]);
};
/** MPEG-4 Elementary Stream Descriptor Box. */
var esds = (trackData) => {
	let objectTypeIndication;
	switch (trackData.track.source._codec) {
		case "aac":
			objectTypeIndication = 64;
			break;
		case "mp3":
			objectTypeIndication = 107;
			break;
		case "vorbis":
			objectTypeIndication = 221;
			break;
		default: throw new Error(`Unhandled audio codec: ${trackData.track.source._codec}`);
	}
	let bytes = [
		...u8(objectTypeIndication),
		...u8(21),
		...u24(0),
		...u32(trackData.maxBitrate),
		...u32(trackData.avgBitrate)
	];
	if (trackData.info.decoderConfig.description) {
		const description = toUint8Array(trackData.info.decoderConfig.description);
		bytes = [
			...bytes,
			...u8(5),
			...variableUnsignedInt(description.byteLength),
			...description
		];
	}
	bytes = [
		...u16(1),
		...u8(0),
		...u8(4),
		...variableUnsignedInt(bytes.length),
		...bytes,
		...u8(6),
		...u8(1),
		...u8(2)
	];
	bytes = [
		...u8(3),
		...variableUnsignedInt(bytes.length),
		...bytes
	];
	return fullBox("esds", 0, 0, bytes);
};
var wave = (trackData) => {
	return box("wave", void 0, [
		frma(trackData),
		enda(trackData),
		box("\0\0\0\0")
	]);
};
var frma = (trackData) => {
	return box("frma", [ascii(audioCodecToBoxName(trackData.track.source._codec, trackData.info.decoderConfig.codec, trackData.muxer.isQuickTime))]);
};
var enda = (trackData) => {
	const { littleEndian } = parsePcmCodec(trackData.track.source._codec);
	return box("enda", [u16(+littleEndian)]);
};
/** Opus Specific Box. */
var dOps = (trackData) => {
	let outputChannelCount = trackData.info.numberOfChannels;
	let preSkip = 3840;
	let inputSampleRate = trackData.info.sampleRate;
	let outputGain = 0;
	let channelMappingFamily = 0;
	let channelMappingTable = /* @__PURE__ */ new Uint8Array(0);
	const description = trackData.info.decoderConfig?.description;
	if (description) {
		assert(description.byteLength >= 18);
		const bytes = toUint8Array(description);
		const header = parseOpusIdentificationHeader(bytes);
		outputChannelCount = header.outputChannelCount;
		preSkip = header.preSkip;
		inputSampleRate = header.inputSampleRate;
		outputGain = header.outputGain;
		channelMappingFamily = header.channelMappingFamily;
		if (header.channelMappingTable) channelMappingTable = header.channelMappingTable;
	}
	return box("dOps", [
		u8(0),
		u8(outputChannelCount),
		u16(preSkip),
		u32(inputSampleRate),
		i16(outputGain),
		u8(channelMappingFamily),
		...channelMappingTable
	]);
};
/** FLAC specific box. */
var dfLa = (trackData) => {
	const description = trackData.info.decoderConfig?.description;
	assert(description);
	return fullBox("dfLa", 0, 0, [...toUint8Array(description).subarray(4)]);
};
/** PCM Configuration Box, ISO/IEC 23003-5. */
var pcmC = (trackData) => {
	const { littleEndian, sampleSize } = parsePcmCodec(trackData.track.source._codec);
	return fullBox("pcmC", 0, 0, [u8(+littleEndian), u8(8 * sampleSize)]);
};
/** AC3SpecificBox */
var dac3 = (trackData) => {
	assert(trackData.info.primingPacket);
	const frameInfo = parseAc3SyncFrame(trackData.info.primingPacket.data);
	if (!frameInfo) throw new Error("Couldn't extract AC-3 frame info from the audio packet. Ensure the packets contain valid AC-3 sync frames (as specified in ETSI TS 102 366).");
	const bytes = /* @__PURE__ */ new Uint8Array(3);
	const bitstream = new Bitstream(bytes);
	bitstream.writeBits(2, frameInfo.fscod);
	bitstream.writeBits(5, frameInfo.bsid);
	bitstream.writeBits(3, frameInfo.bsmod);
	bitstream.writeBits(3, frameInfo.acmod);
	bitstream.writeBits(1, frameInfo.lfeon);
	bitstream.writeBits(5, frameInfo.bitRateCode);
	bitstream.writeBits(5, 0);
	return box("dac3", [...bytes]);
};
/** EC3SpecificBox */
var dec3 = (trackData) => {
	assert(trackData.info.primingPacket);
	const frameInfo = parseEac3SyncFrame(trackData.info.primingPacket.data);
	if (!frameInfo) throw new Error("Couldn't extract E-AC-3 frame info from the audio packet. Ensure the packets contain valid E-AC-3 sync frames (as specified in ETSI TS 102 366).");
	let totalBits = 16;
	for (const sub of frameInfo.substreams) {
		totalBits += 23;
		if (sub.numDepSub > 0) totalBits += 9;
		else totalBits += 1;
	}
	const size = Math.ceil(totalBits / 8);
	const bytes = new Uint8Array(size);
	const bitstream = new Bitstream(bytes);
	bitstream.writeBits(13, frameInfo.dataRate);
	bitstream.writeBits(3, frameInfo.substreams.length - 1);
	for (const sub of frameInfo.substreams) {
		bitstream.writeBits(2, sub.fscod);
		bitstream.writeBits(5, sub.bsid);
		bitstream.writeBits(1, 0);
		bitstream.writeBits(1, 0);
		bitstream.writeBits(3, sub.bsmod);
		bitstream.writeBits(3, sub.acmod);
		bitstream.writeBits(1, sub.lfeon);
		bitstream.writeBits(3, 0);
		bitstream.writeBits(4, sub.numDepSub);
		if (sub.numDepSub > 0) bitstream.writeBits(9, sub.chanLoc);
		else bitstream.writeBits(1, 0);
	}
	return box("dec3", [...bytes]);
};
/** DTSSpecificBox */
var ddts = (trackData) => {
	assert(trackData.info.primingPacket);
	const frameInfo = parseDtsFrame(trackData.info.primingPacket.data);
	if (!frameInfo) throw new Error("Couldn't extract DTS frame info from the audio packet. Ensure the packets contain valid DTS frames as specified in ETSI TS 102 114.");
	return box("ddts", [...buildDtsSpecificBox(frameInfo)]);
};
var subtitleSampleDescription = (compressionType, trackData) => box(compressionType, [Array(6).fill(0), u16(1)], [SUBTITLE_CODEC_TO_CONFIGURATION_BOX[trackData.track.source._codec](trackData), btrt(trackData)]);
var vttC = (trackData) => box("vttC", [...textEncoder.encode(trackData.info.config.description)]);
/**
* Time-To-Sample Box: Stores duration information for a media's samples, providing a mapping from a time in a media
* to the corresponding data sample. The table is compact, meaning that consecutive samples with the same time delta
* will be grouped.
*/
var stts = (trackData) => {
	return fullBox("stts", 0, 0, [u32(trackData.timeToSampleTable.length), trackData.timeToSampleTable.map((x) => [u32(x.sampleCount), u32(x.sampleDelta)])]);
};
/** Sync Sample Box: Identifies the key frames in the media, marking the random access points within a stream. */
var stss = (trackData) => {
	if (trackData.samples.every((x) => x.type === "key")) return null;
	const keySamples = [...trackData.samples.entries()].filter(([, sample]) => sample.type === "key");
	return fullBox("stss", 0, 0, [u32(keySamples.length), keySamples.map(([index]) => u32(index + 1))]);
};
/**
* Sample-To-Chunk Box: As samples are added to a media, they are collected into chunks that allow optimized data
* access. A chunk contains one or more samples. Chunks in a media may have different sizes, and the samples within a
* chunk may have different sizes. The Sample-To-Chunk Box stores chunk information for the samples in a media, stored
* in a compactly-coded fashion.
*/
var stsc = (trackData) => {
	return fullBox("stsc", 0, 0, [u32(trackData.compactlyCodedChunkTable.length), trackData.compactlyCodedChunkTable.map((x) => [
		u32(x.firstChunk),
		u32(x.samplesPerChunk),
		u32(1)
	])]);
};
/** Sample Size Box: Specifies the byte size of each sample in the media. */
var stsz = (trackData) => {
	if (trackData.type === "audio" && trackData.info.requiresPcmTransformation) {
		const { sampleSize } = parsePcmCodec(trackData.track.source._codec);
		return fullBox("stsz", 0, 0, [u32(sampleSize * trackData.info.numberOfChannels), u32(trackData.samples.reduce((acc, x) => acc + intoTimescale(x.duration, trackData.timescale), 0))]);
	}
	return fullBox("stsz", 0, 0, [
		u32(0),
		u32(trackData.samples.length),
		trackData.samples.map((x) => u32(x.size))
	]);
};
/** Chunk Offset Box: Identifies the location of each chunk of data in the media's data stream, relative to the file. */
var stco = (trackData) => {
	if (trackData.finalizedChunks.length > 0 && last(trackData.finalizedChunks).offset >= 2 ** 32) return fullBox("co64", 0, 0, [u32(trackData.finalizedChunks.length), trackData.finalizedChunks.map((x) => u64(x.offset))]);
	return fullBox("stco", 0, 0, [u32(trackData.finalizedChunks.length), trackData.finalizedChunks.map((x) => u32(x.offset))]);
};
/**
* Composition Time to Sample Box: Stores composition time offset information (PTS-DTS) for a
* media's samples. The table is compact, meaning that consecutive samples with the same time
* composition time offset will be grouped.
*/
var ctts = (trackData) => {
	return fullBox("ctts", 1, 0, [u32(trackData.compositionTimeOffsetTable.length), trackData.compositionTimeOffsetTable.map((x) => [u32(x.sampleCount), i32(x.sampleCompositionTimeOffset)])]);
};
/**
* Composition to Decode Box: Stores information about the composition and display times of the media samples.
*/
var cslg = (trackData) => {
	let leastDecodeToDisplayDelta = Infinity;
	let greatestDecodeToDisplayDelta = -Infinity;
	let compositionStartTime = Infinity;
	let compositionEndTime = -Infinity;
	assert(trackData.compositionTimeOffsetTable.length > 0);
	assert(trackData.samples.length > 0);
	for (let i = 0; i < trackData.compositionTimeOffsetTable.length; i++) {
		const entry = trackData.compositionTimeOffsetTable[i];
		leastDecodeToDisplayDelta = Math.min(leastDecodeToDisplayDelta, entry.sampleCompositionTimeOffset);
		greatestDecodeToDisplayDelta = Math.max(greatestDecodeToDisplayDelta, entry.sampleCompositionTimeOffset);
	}
	for (let i = 0; i < trackData.samples.length; i++) {
		const sample = trackData.samples[i];
		compositionStartTime = Math.min(compositionStartTime, intoTimescale(sample.timestamp, trackData.timescale));
		compositionEndTime = Math.max(compositionEndTime, intoTimescale(sample.timestamp + sample.duration, trackData.timescale));
	}
	const compositionToDtsShift = Math.max(-leastDecodeToDisplayDelta, 0);
	if (compositionEndTime >= 2 ** 31) return null;
	return fullBox("cslg", 0, 0, [
		i32(compositionToDtsShift),
		i32(leastDecodeToDisplayDelta),
		i32(greatestDecodeToDisplayDelta),
		i32(compositionStartTime),
		i32(compositionEndTime)
	]);
};
/**
* Movie Extends Box: This box signals to readers that the file is fragmented. Contains a single Track Extends Box
* for each track in the movie.
*/
var mvex = (trackDatas) => {
	return box("mvex", void 0, trackDatas.map(trex));
};
/** Track Extends Box: Contains the default values used by the movie fragments. */
var trex = (trackData) => {
	return fullBox("trex", 0, 0, [
		u32(trackData.track.id),
		u32(1),
		u32(0),
		u32(0),
		u32(0)
	]);
};
/**
* Movie Fragment Box: The movie fragments extend the presentation in time. They provide the information that would
* previously have been	in the Movie Box.
*/
var moof = (sequenceNumber, trackDatas) => {
	return box("moof", void 0, [mfhd(sequenceNumber), ...trackDatas.map(traf)]);
};
/** Movie Fragment Header Box: Contains a sequence number as a safety check. */
var mfhd = (sequenceNumber) => {
	return fullBox("mfhd", 0, 0, [u32(sequenceNumber)]);
};
var fragmentSampleFlags = (sample) => {
	let byte1 = 0;
	let byte2 = 0;
	const sampleIsDifferenceSample = sample.type === "delta";
	byte2 |= +sampleIsDifferenceSample;
	if (sampleIsDifferenceSample) byte1 |= 1;
	else byte1 |= 2;
	return byte1 << 24 | byte2 << 16 | 0;
};
/** Track Fragment Box */
var traf = (trackData) => {
	return box("traf", void 0, [
		tfhd(trackData),
		tfdt(trackData),
		trun(trackData)
	]);
};
/** Track Fragment Header Box: Provides a reference to the extended track, and flags. */
var tfhd = (trackData) => {
	assert(trackData.currentChunk);
	let tfFlags = 0;
	tfFlags |= 8;
	tfFlags |= 16;
	tfFlags |= 32;
	tfFlags |= 131072;
	const referenceSample = trackData.currentChunk.samples[1] ?? trackData.currentChunk.samples[0];
	const referenceSampleInfo = {
		duration: referenceSample.timescaleUnitsToNextSample,
		size: referenceSample.size,
		flags: fragmentSampleFlags(referenceSample)
	};
	return fullBox("tfhd", 0, tfFlags, [
		u32(trackData.track.id),
		u32(referenceSampleInfo.duration),
		u32(referenceSampleInfo.size),
		u32(referenceSampleInfo.flags)
	]);
};
/**
* Track Fragment Decode Time Box: Provides the absolute decode time of the first sample of the fragment. This is
* useful for performing random access on the media file.
*/
var tfdt = (trackData) => {
	assert(trackData.currentChunk);
	return fullBox("tfdt", 1, 0, [u64(intoTimescale(trackData.currentChunk.startTimestamp, trackData.timescale))]);
};
/** Track Run Box: Specifies a run of contiguous samples for a given track. */
var trun = (trackData) => {
	assert(trackData.currentChunk);
	const allSampleDurations = trackData.currentChunk.samples.map((x) => x.timescaleUnitsToNextSample);
	const allSampleSizes = trackData.currentChunk.samples.map((x) => x.size);
	const allSampleFlags = trackData.currentChunk.samples.map(fragmentSampleFlags);
	const allSampleCompositionTimeOffsets = trackData.currentChunk.samples.map((x) => intoTimescale(x.timestamp - x.decodeTimestamp, trackData.timescale));
	const uniqueSampleDurations = new Set(allSampleDurations);
	const uniqueSampleSizes = new Set(allSampleSizes);
	const uniqueSampleFlags = new Set(allSampleFlags);
	const uniqueSampleCompositionTimeOffsets = new Set(allSampleCompositionTimeOffsets);
	const firstSampleFlagsPresent = uniqueSampleFlags.size === 2 && allSampleFlags[0] !== allSampleFlags[1];
	const sampleDurationPresent = uniqueSampleDurations.size > 1;
	const sampleSizePresent = uniqueSampleSizes.size > 1;
	const sampleFlagsPresent = !firstSampleFlagsPresent && uniqueSampleFlags.size > 1;
	const sampleCompositionTimeOffsetsPresent = uniqueSampleCompositionTimeOffsets.size > 1 || [...uniqueSampleCompositionTimeOffsets].some((x) => x !== 0);
	let flags = 0;
	flags |= 1;
	flags |= 4 * +firstSampleFlagsPresent;
	flags |= 256 * +sampleDurationPresent;
	flags |= 512 * +sampleSizePresent;
	flags |= 1024 * +sampleFlagsPresent;
	flags |= 2048 * +sampleCompositionTimeOffsetsPresent;
	return fullBox("trun", 1, flags, [
		u32(trackData.currentChunk.samples.length),
		u32(trackData.currentChunk.offset - trackData.currentChunk.moofOffset || 0),
		firstSampleFlagsPresent ? u32(allSampleFlags[0]) : [],
		trackData.currentChunk.samples.map((_, i) => [
			sampleDurationPresent ? u32(allSampleDurations[i]) : [],
			sampleSizePresent ? u32(allSampleSizes[i]) : [],
			sampleFlagsPresent ? u32(allSampleFlags[i]) : [],
			sampleCompositionTimeOffsetsPresent ? i32(allSampleCompositionTimeOffsets[i]) : []
		])
	]);
};
/**
* Movie Fragment Random Access Box: For each track, provides pointers to sync samples within the file
* for random access.
*/
var mfra = (trackDatas) => {
	return box("mfra", void 0, [...trackDatas.map(tfra), mfro()]);
};
/** Track Fragment Random Access Box: Provides pointers to sync samples within the file for random access. */
var tfra = (trackData) => {
	return fullBox("tfra", 1, 0, [
		u32(trackData.track.id),
		u32(63),
		u32(trackData.finalizedChunks.length),
		trackData.finalizedChunks.map((chunk) => [
			u64(intoTimescale(chunk.samples[0].timestamp, trackData.timescale)),
			u64(chunk.moofOffset),
			u32(chunk.trafIndex + 1),
			u32(1),
			u32(1)
		])
	]);
};
/**
* Movie Fragment Random Access Offset Box: Provides the size of the enclosing mfra box. This box can be used by readers
* to quickly locate the mfra box by searching from the end of the file.
*/
var mfro = () => {
	return fullBox("mfro", 0, 0, [u32(0)]);
};
/** VTT Empty Cue Box */
var vtte = () => box("vtte");
/** VTT Cue Box */
var vttc = (payload, timestamp, identifier, settings, sourceId) => box("vttc", void 0, [
	sourceId !== null ? box("vsid", [i32(sourceId)]) : null,
	identifier !== null ? box("iden", [...textEncoder.encode(identifier)]) : null,
	timestamp !== null ? box("ctim", [...textEncoder.encode(formatSubtitleTimestamp(timestamp))]) : null,
	settings !== null ? box("sttg", [...textEncoder.encode(settings)]) : null,
	box("payl", [...textEncoder.encode(payload)])
]);
/** VTT Additional Text Box */
var vtta = (notes) => box("vtta", [...textEncoder.encode(notes)]);
/** User Data Box */
var udta = (muxer) => {
	const boxes = [];
	const metadataFormat = muxer.format._options.metadataFormat ?? "auto";
	const metadataTags = muxer.output._metadataTags;
	if (metadataFormat === "mdir" || metadataFormat === "auto" && !muxer.isQuickTime) {
		const metaBox = metaMdir(metadataTags);
		if (metaBox) boxes.push(metaBox);
	} else if (metadataFormat === "mdta") {
		const metaBox = metaMdta(metadataTags);
		if (metaBox) boxes.push(metaBox);
	} else if (metadataFormat === "udta" || metadataFormat === "auto" && muxer.isQuickTime) addQuickTimeMetadataTagBoxes(boxes, muxer.output._metadataTags);
	if (boxes.length === 0) return null;
	return box("udta", void 0, boxes);
};
var addQuickTimeMetadataTagBoxes = (boxes, tags) => {
	for (const { key, value } of keyValueIterator(tags)) switch (key) {
		case "title":
			boxes.push(metadataTagStringBoxShort("©nam", value));
			break;
		case "description":
			boxes.push(metadataTagStringBoxShort("©des", value));
			break;
		case "artist":
			boxes.push(metadataTagStringBoxShort("©ART", value));
			break;
		case "album":
			boxes.push(metadataTagStringBoxShort("©alb", value));
			break;
		case "albumArtist":
			boxes.push(metadataTagStringBoxShort("albr", value));
			break;
		case "genre":
			boxes.push(metadataTagStringBoxShort("©gen", value));
			break;
		case "date":
			boxes.push(metadataTagStringBoxShort("©day", value.toISOString().slice(0, 10)));
			break;
		case "comment":
			boxes.push(metadataTagStringBoxShort("©cmt", value));
			break;
		case "lyrics":
			boxes.push(metadataTagStringBoxShort("©lyr", value));
			break;
		case "raw": break;
		case "discNumber":
		case "discsTotal":
		case "trackNumber":
		case "tracksTotal":
		case "beatsPerMinute":
		case "images": break;
		default: assertNever(key);
	}
	if (tags.raw) for (const key in tags.raw) {
		const value = tags.raw[key];
		if (value == null || key.length !== 4 || boxes.some((x) => x.type === key)) continue;
		if (typeof value === "string") boxes.push(metadataTagStringBoxShort(key, value));
		else if (value instanceof Uint8Array) boxes.push(box(key, Array.from(value)));
	}
};
var metadataTagStringBoxShort = (name, value) => {
	const encoded = textEncoder.encode(value);
	return box(name, [
		u16(encoded.length),
		u16(getLanguageCodeInt("und")),
		Array.from(encoded)
	]);
};
var DATA_BOX_MIME_TYPE_MAP = {
	"image/jpeg": 13,
	"image/png": 14,
	"image/bmp": 27
};
/**
* Generates key-value metadata for inclusion in the "meta" box.
*/
var generateMetadataPairs = (tags, isMdta) => {
	const pairs = [];
	for (const { key, value } of keyValueIterator(tags)) switch (key) {
		case "title":
			pairs.push({
				key: isMdta ? "title" : "©nam",
				value: dataStringBoxLong(value)
			});
			break;
		case "description":
			pairs.push({
				key: isMdta ? "description" : "©des",
				value: dataStringBoxLong(value)
			});
			break;
		case "artist":
			pairs.push({
				key: isMdta ? "artist" : "©ART",
				value: dataStringBoxLong(value)
			});
			break;
		case "album":
			pairs.push({
				key: isMdta ? "album" : "©alb",
				value: dataStringBoxLong(value)
			});
			break;
		case "albumArtist":
			pairs.push({
				key: isMdta ? "album_artist" : "aART",
				value: dataStringBoxLong(value)
			});
			break;
		case "comment":
			pairs.push({
				key: isMdta ? "comment" : "©cmt",
				value: dataStringBoxLong(value)
			});
			break;
		case "genre":
			pairs.push({
				key: isMdta ? "genre" : "©gen",
				value: dataStringBoxLong(value)
			});
			break;
		case "beatsPerMinute":
			if (!isMdta) pairs.push({
				key: "tmpo",
				value: box("data", [
					u32(21),
					u32(0),
					u16(value)
				])
			});
			break;
		case "lyrics":
			pairs.push({
				key: isMdta ? "lyrics" : "©lyr",
				value: dataStringBoxLong(value)
			});
			break;
		case "date":
			pairs.push({
				key: isMdta ? "date" : "©day",
				value: dataStringBoxLong(value.toISOString().slice(0, 10))
			});
			break;
		case "images":
			for (const image of value) {
				if (image.kind !== "coverFront") continue;
				pairs.push({
					key: "covr",
					value: box("data", [
						u32(DATA_BOX_MIME_TYPE_MAP[image.mimeType] ?? 0),
						u32(0),
						Array.from(image.data)
					])
				});
			}
			break;
		case "trackNumber":
			if (isMdta) {
				const string = tags.tracksTotal !== void 0 ? `${value}/${tags.tracksTotal}` : value.toString();
				pairs.push({
					key: "track",
					value: dataStringBoxLong(string)
				});
			} else pairs.push({
				key: "trkn",
				value: box("data", [
					u32(0),
					u32(0),
					u16(0),
					u16(value),
					u16(tags.tracksTotal ?? 0),
					u16(0)
				])
			});
			break;
		case "discNumber":
			if (!isMdta) pairs.push({
				key: "disc",
				value: box("data", [
					u32(0),
					u32(0),
					u16(0),
					u16(value),
					u16(tags.discsTotal ?? 0),
					u16(0)
				])
			});
			break;
		case "tracksTotal":
		case "discsTotal": break;
		case "raw": break;
		default: assertNever(key);
	}
	if (tags.raw) for (const key in tags.raw) {
		const value = tags.raw[key];
		if (value == null || !isMdta && key.length !== 4 || pairs.some((x) => x.key === key)) continue;
		if (typeof value === "string") pairs.push({
			key,
			value: dataStringBoxLong(value)
		});
		else if (value instanceof Uint8Array) pairs.push({
			key,
			value: box("data", [
				u32(0),
				u32(0),
				Array.from(value)
			])
		});
		else if (value instanceof RichImageData) pairs.push({
			key,
			value: box("data", [
				u32(DATA_BOX_MIME_TYPE_MAP[value.mimeType] ?? 0),
				u32(0),
				Array.from(value.data)
			])
		});
	}
	return pairs;
};
/** Metadata Box (mdir format) */
var metaMdir = (tags) => {
	const pairs = generateMetadataPairs(tags, false);
	if (pairs.length === 0) return null;
	return fullBox("meta", 0, 0, void 0, [hdlr(false, "mdir", "", "appl"), box("ilst", void 0, pairs.map((pair) => box(pair.key, void 0, [pair.value])))]);
};
/** Metadata Box (mdta format with keys box) */
var metaMdta = (tags) => {
	const pairs = generateMetadataPairs(tags, true);
	if (pairs.length === 0) return null;
	return box("meta", void 0, [
		hdlr(false, "mdta", ""),
		fullBox("keys", 0, 0, [u32(pairs.length)], pairs.map((pair) => box("mdta", [...textEncoder.encode(pair.key)]))),
		box("ilst", void 0, pairs.map((pair, i) => {
			return box(String.fromCharCode(...u32(i + 1)), void 0, [pair.value]);
		}))
	]);
};
var dataStringBoxLong = (value) => {
	return box("data", [
		u32(1),
		u32(0),
		...textEncoder.encode(value)
	]);
};
var videoCodecToBoxName = (codec, fullCodecString) => {
	switch (codec) {
		case "avc": return fullCodecString.startsWith("avc3") ? "avc3" : "avc1";
		case "hevc": return "hvc1";
		case "vp8": return "vp08";
		case "vp9": return "vp09";
		case "av1": return "av01";
		case "prores": return fullCodecString;
	}
};
var VIDEO_CODEC_TO_CONFIGURATION_BOX = {
	avc: avcC,
	hevc: hvcC,
	vp8: vpcC,
	vp9: vpcC,
	av1: av1C,
	prores: null
};
var audioCodecToBoxName = (codec, fullCodecString, isQuickTime) => {
	switch (codec) {
		case "aac": return "mp4a";
		case "mp3": return "mp4a";
		case "opus": return "Opus";
		case "vorbis": return "mp4a";
		case "flac": return "fLaC";
		case "ulaw": return "ulaw";
		case "alaw": return "alaw";
		case "pcm-u8": return "raw ";
		case "pcm-s8": return "sowt";
		case "ac3": return "ac-3";
		case "eac3": return "ec-3";
		case "dts": return fullCodecString;
	}
	if (isQuickTime) switch (codec) {
		case "pcm-s16": return "sowt";
		case "pcm-s16be": return "twos";
		case "pcm-s24": return "in24";
		case "pcm-s24be": return "in24";
		case "pcm-s32": return "in32";
		case "pcm-s32be": return "in32";
		case "pcm-f32": return "fl32";
		case "pcm-f32be": return "fl32";
		case "pcm-f64": return "fl64";
		case "pcm-f64be": return "fl64";
	}
	else switch (codec) {
		case "pcm-s16": return "ipcm";
		case "pcm-s16be": return "ipcm";
		case "pcm-s24": return "ipcm";
		case "pcm-s24be": return "ipcm";
		case "pcm-s32": return "ipcm";
		case "pcm-s32be": return "ipcm";
		case "pcm-f32": return "fpcm";
		case "pcm-f32be": return "fpcm";
		case "pcm-f64": return "fpcm";
		case "pcm-f64be": return "fpcm";
	}
};
var audioCodecToConfigurationBox = (codec, isQuickTime) => {
	switch (codec) {
		case "aac": return esds;
		case "mp3": return esds;
		case "opus": return dOps;
		case "vorbis": return esds;
		case "flac": return dfLa;
		case "ac3": return dac3;
		case "eac3": return dec3;
		case "dts": return ddts;
	}
	if (isQuickTime) switch (codec) {
		case "pcm-s24": return wave;
		case "pcm-s24be": return wave;
		case "pcm-s32": return wave;
		case "pcm-s32be": return wave;
		case "pcm-f32": return wave;
		case "pcm-f32be": return wave;
		case "pcm-f64": return wave;
		case "pcm-f64be": return wave;
	}
	else switch (codec) {
		case "pcm-s16": return pcmC;
		case "pcm-s16be": return pcmC;
		case "pcm-s24": return pcmC;
		case "pcm-s24be": return pcmC;
		case "pcm-s32": return pcmC;
		case "pcm-s32be": return pcmC;
		case "pcm-f32": return pcmC;
		case "pcm-f32be": return pcmC;
		case "pcm-f64": return pcmC;
		case "pcm-f64be": return pcmC;
	}
	return null;
};
var SUBTITLE_CODEC_TO_BOX_NAME = { webvtt: "wvtt" };
var SUBTITLE_CODEC_TO_CONFIGURATION_BOX = { webvtt: vttC };
var getLanguageCodeInt = (code) => {
	assert(code.length === 3);
	let language = 0;
	for (let i = 0; i < 3; i++) {
		language <<= 5;
		language += code.charCodeAt(i) - 96;
	}
	return language;
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/writer.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var Writer = class {
	constructor(target, isMonotonic) {
		this.finalized = false;
		this.started = false;
		this.pos = 0;
		this.trackedWrites = null;
		this.trackedStart = -1;
		this.trackedEnd = -1;
		if (target._writerAcquired) throw new Error("Can't have multiple Writers for the same Target.");
		this.target = target;
		target._setMonotonicity(isMonotonic);
		target._writerAcquired = true;
	}
	start() {
		assert(!this.started);
		this.target._start();
		this.started = true;
	}
	/** Writes the given data to the target, at the current position. */
	write(data) {
		assert(this.started && !this.finalized);
		this.maybeTrackWrites(data);
		this.target._write(data, this.pos);
		this.pos += data.byteLength;
	}
	/** Sets the current position for future writes to a new one. */
	seek(newPos) {
		this.pos = newPos;
	}
	/** Returns the current position. */
	getPos() {
		return this.pos;
	}
	/** Signals to the writer that it may be time to flush. */
	async flush() {
		assert(this.started && !this.finalized);
		return this.target._flush();
	}
	/** Called after muxing has finished. */
	async finalize() {
		assert(this.started && !this.finalized);
		await this.target._finalize();
		this.finalized = true;
	}
	maybeTrackWrites(data) {
		if (!this.trackedWrites) return;
		let pos = this.getPos();
		if (pos < this.trackedStart) {
			if (pos + data.byteLength <= this.trackedStart) return;
			data = data.subarray(this.trackedStart - pos);
			pos = 0;
		}
		const neededSize = pos + data.byteLength - this.trackedStart;
		let newLength = this.trackedWrites.byteLength;
		while (newLength < neededSize) newLength *= 2;
		if (newLength !== this.trackedWrites.byteLength) {
			const copy = new Uint8Array(newLength);
			copy.set(this.trackedWrites, 0);
			this.trackedWrites = copy;
		}
		this.trackedWrites.set(data, pos - this.trackedStart);
		this.trackedEnd = Math.max(this.trackedEnd, pos + data.byteLength);
	}
	startTrackingWrites() {
		this.trackedWrites = /* @__PURE__ */ new Uint8Array(1024);
		this.trackedStart = this.getPos();
		this.trackedEnd = this.trackedStart;
	}
	stopTrackingWrites() {
		if (!this.trackedWrites) throw new Error("Internal error: Can't get tracked writes since nothing was tracked.");
		const result = {
			data: this.trackedWrites.subarray(0, this.trackedEnd - this.trackedStart),
			start: this.trackedStart,
			end: this.trackedEnd
		};
		this.trackedWrites = null;
		return result;
	}
};
require___vite_browser_external();
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
/**
* Base class for targets, specifying where output files are written.
* @group Output targets
* @public
*/
var Target = class extends EventEmitter {
	constructor() {
		super(...arguments);
		/** @internal */
		this._writerAcquired = false;
		/** @internal */
		this._monotonicity = null;
		/**
		* Called each time data is written to the target. Will be called with the byte range into which data was written.
		*
		* Use this callback to track the size of the output file as it grows. But be warned, this function is chatty and
		* gets called *extremely* often.
		*
		* @deprecated Use `target.on('write', ({ start, end }) => ...)` instead.
		*/
		this.onwrite = null;
	}
	/** @internal */
	_setMonotonicity(monotonicity) {
		if (this._monotonicity !== false) this._monotonicity = monotonicity;
	}
	/** @internal */
	_dispatchWrite(start, end) {
		this.onwrite?.(start, end);
		this._emit("write", {
			start,
			end
		});
	}
	/**
	* Returns a new {@link RangedTarget} that writes data to this target using the given offset.
	*
	* Useful for writing a file into a section of a larger file.
	*/
	slice(offset) {
		if (!Number.isInteger(offset) || offset < 0) throw new TypeError("offset must be a non-negative integer.");
		return new RangedTarget(this, offset);
	}
};
var ARRAY_BUFFER_INITIAL_SIZE = 2 ** 16;
var ARRAY_BUFFER_MAX_SIZE = 2 ** 32;
/**
* A target that writes data directly into an ArrayBuffer in memory. Great for performance, but not suitable for very
* large files. The buffer will be available once the output has been finalized.
* @group Output targets
* @public
*/
var BufferTarget = class extends Target {
	/** Creates a new {@link BufferTarget}. The buffer holding the data will be created and managed internally. */
	constructor(options = {}) {
		super();
		/** Stores the final output buffer. Until the output is finalized, this will be `null`. */
		this.buffer = null;
		/** @internal */
		this._maxPos = 0;
		if (!options || typeof options !== "object") throw new TypeError("BufferTarget options, when provided, must be an object.");
		if (options.onFinalize !== void 0 && typeof options.onFinalize !== "function") throw new TypeError("options.onFinalize, when provided, must be a function.");
		this._options = options;
		this._supportsResize = "resize" in /* @__PURE__ */ new ArrayBuffer(0);
		if (this._supportsResize) try {
			this._buffer = new ArrayBuffer(ARRAY_BUFFER_INITIAL_SIZE, { maxByteLength: ARRAY_BUFFER_MAX_SIZE });
		} catch {
			this._buffer = new ArrayBuffer(ARRAY_BUFFER_INITIAL_SIZE);
			this._supportsResize = false;
		}
		else this._buffer = new ArrayBuffer(ARRAY_BUFFER_INITIAL_SIZE);
		this._bytes = new Uint8Array(this._buffer);
	}
	/** @internal */
	_ensureSize(size) {
		let newLength = this._buffer.byteLength;
		while (newLength < size) newLength *= 2;
		if (newLength === this._buffer.byteLength) return;
		if (newLength > ARRAY_BUFFER_MAX_SIZE) throw new Error(`ArrayBuffer exceeded maximum size of ${ARRAY_BUFFER_MAX_SIZE} bytes. Please consider using another target.`);
		if (this._supportsResize) this._buffer.resize(newLength);
		else {
			const newBuffer = new ArrayBuffer(newLength);
			const newBytes = new Uint8Array(newBuffer);
			newBytes.set(this._bytes, 0);
			this._buffer = newBuffer;
			this._bytes = newBytes;
		}
	}
	/** @internal */
	_start() {}
	/** @internal */
	_write(data, pos) {
		this._ensureSize(pos + data.byteLength);
		this._bytes.set(data, pos);
		this._maxPos = Math.max(this._maxPos, pos + data.byteLength);
		this._dispatchWrite(pos, pos + data.byteLength);
	}
	/** @internal */
	async _flush() {}
	/** @internal */
	async _finalize() {
		this.buffer = this._buffer.slice(0, this._maxPos);
		if (this._options.onFinalize) await this._options.onFinalize(this.buffer);
		this._emit("finalized");
	}
	/** @internal */
	async _close() {}
	/** @internal */
	_getSlice(start, end) {
		return this._bytes.slice(start, end);
	}
};
var DEFAULT_CHUNK_SIZE = 2 ** 24;
var MAX_CHUNKS_AT_ONCE = 2;
/**
* This target writes data to a [`WritableStream`](https://developer.mozilla.org/en-US/docs/Web/API/WritableStream),
* making it a general-purpose target for writing data anywhere. It is also compatible with
* [`FileSystemWritableFileStream`](https://developer.mozilla.org/en-US/docs/Web/API/FileSystemWritableFileStream) for
* use with the [File System Access API](https://developer.mozilla.org/en-US/docs/Web/API/File_System_API). The
* `WritableStream` can also apply backpressure, which will propagate to the output and throttle the encoders.
* @group Output targets
* @public
*/
var StreamTarget = class extends Target {
	/** Creates a new {@link StreamTarget} which writes to the specified `writable`. */
	constructor(writable, options = {}) {
		super();
		/** @internal */
		this._sections = [];
		/** @internal */
		this._lastWriteEnd = 0;
		/** @internal */
		this._lastFlushEnd = 0;
		/** @internal */
		this._streamWriter = null;
		/** @internal */
		this._writeError = null;
		/**
		* The data is divided up into fixed-size chunks, whose contents are first filled in RAM and then flushed out.
		* A chunk is flushed if all of its contents have been written.
		*/
		/** @internal */
		this._chunks = [];
		if (!(writable instanceof WritableStream)) throw new TypeError("StreamTarget requires a WritableStream instance.");
		if (options != null && typeof options !== "object") throw new TypeError("StreamTarget options, when provided, must be an object.");
		if (options.chunked !== void 0 && typeof options.chunked !== "boolean") throw new TypeError("options.chunked, when provided, must be a boolean.");
		if (options.chunkSize !== void 0 && (!Number.isInteger(options.chunkSize) || options.chunkSize < 1024)) throw new TypeError("options.chunkSize, when provided, must be an integer and not smaller than 1024.");
		this._writable = writable;
		this._options = options;
		this._chunked = options.chunked ?? false;
		this._chunkSize = options.chunkSize ?? DEFAULT_CHUNK_SIZE;
	}
	/** @internal */
	_start() {
		this._streamWriter = this._writable.getWriter();
	}
	/** @internal */
	_write(data, pos) {
		if (pos > this._lastWriteEnd) {
			const paddingBytesNeeded = pos - this._lastWriteEnd;
			this._write(new Uint8Array(paddingBytesNeeded), this._lastWriteEnd);
		}
		this._sections.push({
			data: data.slice(),
			start: pos
		});
		this._lastWriteEnd = Math.max(this._lastWriteEnd, pos + data.byteLength);
		this._dispatchWrite(pos, pos + data.byteLength);
	}
	/** @internal */
	async _flush() {
		if (this._writeError !== null) throw this._writeError;
		assert(this._streamWriter);
		if (this._sections.length === 0) return;
		const chunks = [];
		const sorted = [...this._sections].sort((a, b) => a.start - b.start);
		chunks.push({
			start: sorted[0].start,
			size: sorted[0].data.byteLength
		});
		for (let i = 1; i < sorted.length; i++) {
			const lastChunk = chunks[chunks.length - 1];
			const section = sorted[i];
			if (section.start <= lastChunk.start + lastChunk.size) lastChunk.size = Math.max(lastChunk.size, section.start + section.data.byteLength - lastChunk.start);
			else chunks.push({
				start: section.start,
				size: section.data.byteLength
			});
		}
		for (const chunk of chunks) {
			chunk.data = new Uint8Array(chunk.size);
			for (const section of this._sections) if (chunk.start <= section.start && section.start < chunk.start + chunk.size) chunk.data.set(section.data, section.start - chunk.start);
			if (this._streamWriter.desiredSize !== null && this._streamWriter.desiredSize <= 0) await this._streamWriter.ready;
			if (this._chunked) {
				this._writeDataIntoChunks(chunk.data, chunk.start);
				this._tryToFlushChunks();
			} else {
				if (this._monotonicity === true && chunk.start !== this._lastFlushEnd) throw new Error("Internal error: Monotonicity violation.");
				this._streamWriter.write({
					type: "write",
					data: chunk.data,
					position: chunk.start
				}).catch((error) => {
					this._writeError ??= error;
				});
				this._lastFlushEnd = chunk.start + chunk.data.byteLength;
			}
		}
		this._sections.length = 0;
	}
	/** @internal */
	_writeDataIntoChunks(data, position) {
		let chunkIndex = this._chunks.findIndex((x) => x.start <= position && position < x.start + this._chunkSize);
		if (chunkIndex === -1) chunkIndex = this._createChunk(position);
		const chunk = this._chunks[chunkIndex];
		const relativePosition = position - chunk.start;
		const toWrite = data.subarray(0, Math.min(this._chunkSize - relativePosition, data.byteLength));
		chunk.data.set(toWrite, relativePosition);
		const section = {
			start: relativePosition,
			end: relativePosition + toWrite.byteLength
		};
		this._insertSectionIntoChunk(chunk, section);
		if (chunk.written[0].start === 0 && chunk.written[0].end === this._chunkSize) chunk.shouldFlush = true;
		if (this._chunks.length > MAX_CHUNKS_AT_ONCE) {
			for (let i = 0; i < this._chunks.length - 1; i++) this._chunks[i].shouldFlush = true;
			this._tryToFlushChunks();
		}
		if (toWrite.byteLength < data.byteLength) this._writeDataIntoChunks(data.subarray(toWrite.byteLength), position + toWrite.byteLength);
	}
	/** @internal */
	_insertSectionIntoChunk(chunk, section) {
		let low = 0;
		let high = chunk.written.length - 1;
		let index = -1;
		while (low <= high) {
			const mid = Math.floor(low + (high - low + 1) / 2);
			if (chunk.written[mid].start <= section.start) {
				low = mid + 1;
				index = mid;
			} else high = mid - 1;
		}
		chunk.written.splice(index + 1, 0, section);
		if (index === -1 || chunk.written[index].end < section.start) index++;
		while (index < chunk.written.length - 1 && chunk.written[index].end >= chunk.written[index + 1].start) {
			chunk.written[index].end = Math.max(chunk.written[index].end, chunk.written[index + 1].end);
			chunk.written.splice(index + 1, 1);
		}
	}
	/** @internal */
	_createChunk(includesPosition) {
		const chunk = {
			start: Math.floor(includesPosition / this._chunkSize) * this._chunkSize,
			data: new Uint8Array(this._chunkSize),
			written: [],
			shouldFlush: false
		};
		this._chunks.push(chunk);
		this._chunks.sort((a, b) => a.start - b.start);
		return this._chunks.indexOf(chunk);
	}
	/** @internal */
	_tryToFlushChunks(force = false) {
		assert(this._streamWriter);
		for (let i = 0; i < this._chunks.length; i++) {
			const chunk = this._chunks[i];
			if (!chunk.shouldFlush && !force) continue;
			for (const section of chunk.written) {
				const position = chunk.start + section.start;
				if (this._monotonicity === true && position !== this._lastFlushEnd) throw new Error("Internal error: Monotonicity violation.");
				const isPartialView = section.start !== 0 || section.end !== chunk.data.byteLength;
				let data;
				if (isPartialView && isWebKit()) data = chunk.data.slice(section.start, section.end);
				else data = chunk.data.subarray(section.start, section.end);
				this._streamWriter.write({
					type: "write",
					data,
					position
				}).catch((error) => {
					this._writeError ??= error;
				});
				this._lastFlushEnd = chunk.start + section.end;
			}
			this._chunks.splice(i--, 1);
		}
	}
	/** @internal */
	async _finalize() {
		if (this._chunked) this._tryToFlushChunks(true);
		if (this._writeError !== null) throw this._writeError;
		assert(this._streamWriter);
		await this._streamWriter.ready;
		await this._streamWriter.close();
		this._emit("finalized");
	}
	/** @internal */
	async _close() {
		return this._streamWriter?.close();
	}
};
/**
* A target that writes to a subrange (defined by an offset) of another, underlying target. Useful for writing a file
* into a section of a larger file.
* @group Output targets
* @public
*/
var RangedTarget = class extends Target {
	/** @internal */
	constructor(baseTarget, offset) {
		super();
		this._baseTarget = baseTarget;
		this._offset = offset;
	}
	/** @internal */
	_start() {}
	/** @internal */
	_write(data, pos) {
		this._baseTarget._write(data, this._offset + pos);
		this._dispatchWrite(pos, pos + data.byteLength);
	}
	/** @internal */
	_flush() {
		return this._baseTarget._flush();
	}
	/** @internal */
	async _finalize() {
		this._emit("finalized");
	}
	/** @internal */
	async _close() {}
	/** @internal */
	_setMonotonicity(monotonicity) {
		super._setMonotonicity(monotonicity);
		this._baseTarget._setMonotonicity(monotonicity);
	}
};
/**
* A special target for writing multi-file media where each file is uniquely identified by a path.
* @group Output targets
* @public
*/
var PathedTarget = class {
	/** Creates a new {@link PathedTarget} from a root path and a callback. */
	constructor(rootPath, getTarget) {
		this.rootPath = rootPath;
		this.getTarget = getTarget;
		if (typeof rootPath !== "string") throw new TypeError("rootPath must be a string.");
		if (typeof getTarget !== "function") throw new TypeError("getTarget must be a function.");
	}
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/isobmff/isobmff-muxer.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var GLOBAL_TIMESCALE = 57600;
var TIMESTAMP_OFFSET = 2082844800;
var getTrackMetadata = (trackData) => {
	const metadata = {};
	const track = trackData.track;
	if (track.metadata.name !== void 0) metadata.name = track.metadata.name;
	return metadata;
};
var intoTimescale = (timeInSeconds, timescale, round = true) => {
	const value = timeInSeconds * timescale;
	return round ? Math.round(value) : value;
};
var presentationSpan = (trackData) => {
	if (trackData.samples.length === 0) return 0;
	let minTimestamp = Infinity;
	let maxEndTimestamp = -Infinity;
	for (let i = 0; i < trackData.samples.length; i++) {
		const sample = trackData.samples[i];
		if (sample.timestamp < minTimestamp) minTimestamp = sample.timestamp;
		if (sample.timestamp + sample.duration > maxEndTimestamp) maxEndTimestamp = sample.timestamp + sample.duration;
	}
	if (minTimestamp === Infinity) return 0;
	return maxEndTimestamp - minTimestamp;
};
var IsobmffMuxer = class extends Muxer {
	constructor(output, format) {
		super(output);
		this.writer = null;
		this.boxWriter = null;
		this.initWriter = null;
		this.initBoxWriter = null;
		this.auxTarget = new BufferTarget();
		this.auxWriter = new Writer(this.auxTarget, false);
		this.auxBoxWriter = new IsobmffBoxWriter(this.auxWriter);
		this.mdat = null;
		this.ftypSize = null;
		this.trackDatas = [];
		this.allTracksKnown = promiseWithResolvers();
		this.creationTime = Math.floor(Date.now() / 1e3) + TIMESTAMP_OFFSET;
		this.finalizedChunks = [];
		this.wroteFragmentedHeader = false;
		this.nextFragmentNumber = 1;
		this.maxWrittenTimestamp = -Infinity;
		this.minWrittenTimestamp = Infinity;
		this.maxWrittenEndTimestamp = -Infinity;
		this.segmentHeaderSize = null;
		this.format = format;
		this.formatOptions = { ...format._options };
		this.isQuickTime = format instanceof MovOutputFormat;
		this.isCmaf = format instanceof CmafOutputFormat;
		this.minimumFragmentDuration = this.formatOptions.minimumFragmentDuration ?? (format instanceof CmafOutputFormat ? Infinity : 1);
		this.auxWriter.start();
	}
	async start() {
		const release = await this.mutex.acquire();
		if (!this.isCmaf) {
			this.writer = await this.output._getRootWriter((target) => this.formatOptions.fastStart !== void 0 ? this.formatOptions.fastStart === "fragmented" : target instanceof BufferTarget);
			this.boxWriter = new IsobmffBoxWriter(this.writer);
			this.fastStart = this.formatOptions.fastStart ?? (this.writer.target instanceof BufferTarget ? "in-memory" : false);
			this.isFragmented = this.fastStart === "fragmented";
		} else {
			this.fastStart = "fragmented";
			this.isFragmented = true;
		}
		if (this.isCmaf) {
			if (!this.output._hasInitTarget()) throw new Error("CMAF outputs require the initTarget field in OutputOptions to be set; the init segment will be written to it.");
			const initWriter = new Writer(await this.output._getInitTarget(), true);
			initWriter.start();
			this.initWriter = initWriter;
			this.initBoxWriter = new IsobmffBoxWriter(initWriter);
		}
		const holdsAvc = this.output.tracks.some((x) => x.isVideoTrack() && x.source._codec === "avc");
		{
			const boxWriter = this.initBoxWriter ?? this.boxWriter;
			assert(boxWriter);
			if (this.formatOptions.onFtyp) boxWriter.writer.startTrackingWrites();
			boxWriter.writeBox(ftyp({
				isQuickTime: this.isQuickTime,
				holdsAvc,
				fragmented: this.isFragmented,
				cmaf: this.isCmaf
			}));
			if (this.formatOptions.onFtyp) {
				const { data, start } = boxWriter.writer.stopTrackingWrites();
				this.formatOptions.onFtyp(data, start);
			}
			this.ftypSize = boxWriter.writer.getPos();
			if (this.isCmaf) await this.initWriter.flush();
		}
		if (this.fastStart === "in-memory") {} else if (this.fastStart === "reserve") {
			for (const track of this.output.tracks) if (track.metadata.maximumPacketCount === void 0) throw new Error("All tracks must specify maximumPacketCount in their metadata when using fastStart: 'reserve'.");
		} else if (this.isFragmented) {} else {
			assert(this.writer);
			assert(this.boxWriter);
			if (this.formatOptions.onMdat) this.writer.startTrackingWrites();
			this.mdat = mdat(true);
			this.boxWriter.writeBox(this.mdat);
		}
		await this.writer?.flush();
		for (const track of this.output.tracks) if (track.isVideoTrack() && track.metadata.decoderConfig) this.getVideoTrackData(track, track.metadata.primingPacket ?? null, { decoderConfig: track.metadata.decoderConfig });
		else if (track.isAudioTrack() && track.metadata.decoderConfig) this.getAudioTrackData(track, track.metadata.primingPacket ?? null, { decoderConfig: track.metadata.decoderConfig });
		release();
	}
	allTracksAreKnown() {
		for (const track of this.output.tracks) if (!track.source._closed && !this.trackDatas.some((x) => x.track === track)) return false;
		return true;
	}
	async getMimeType() {
		await this.allTracksKnown.promise;
		const codecStrings = this.trackDatas.map((trackData) => {
			if (trackData.type === "video") return trackData.info.decoderConfig.codec;
			else if (trackData.type === "audio") return trackData.info.decoderConfig.codec;
			else return { webvtt: "wvtt" }[trackData.track.source._codec];
		});
		return buildIsobmffMimeType({
			isQuickTime: this.isQuickTime,
			hasVideo: this.trackDatas.some((x) => x.type === "video"),
			hasAudio: this.trackDatas.some((x) => x.type === "audio"),
			codecStrings
		});
	}
	getVideoTrackData(track, packet, meta) {
		const existingTrackData = this.trackDatas.find((x) => x.track === track);
		if (existingTrackData) return existingTrackData;
		validateVideoChunkMetadata(meta, track.source._codec);
		assert(meta);
		assert(meta.decoderConfig);
		const decoderConfig = { ...meta.decoderConfig };
		assert(decoderConfig.codedWidth !== void 0);
		assert(decoderConfig.codedHeight !== void 0);
		let requiresAnnexBTransformation = false;
		if (track.source._codec === "avc" && !decoderConfig.description) {
			if (!packet) throw new Error("No AVC description provided; you must therefore provide a priming packet.");
			const decoderConfigurationRecord = extractAvcDecoderConfigurationRecord(packet.data);
			if (!decoderConfigurationRecord) throw new Error("Couldn't extract an AVCDecoderConfigurationRecord from the AVC packet. Make sure the packets are in Annex B format (as specified in ITU-T-REC-H.264) when not providing a description, or provide a description (must be an AVCDecoderConfigurationRecord as specified in ISO 14496-15) and ensure the packets are in AVCC format.");
			decoderConfig.description = serializeAvcDecoderConfigurationRecord(decoderConfigurationRecord);
			requiresAnnexBTransformation = true;
		} else if (track.source._codec === "hevc" && !decoderConfig.description) {
			if (!packet) throw new Error("No HEVC description provided; you must therefore provide a priming packet.");
			const decoderConfigurationRecord = extractHevcDecoderConfigurationRecord(packet.data);
			if (!decoderConfigurationRecord) throw new Error("Couldn't extract an HEVCDecoderConfigurationRecord from the HEVC packet. Make sure the packets are in Annex B format (as specified in ITU-T-REC-H.265) when not providing a description, or provide a description (must be an HEVCDecoderConfigurationRecord as specified in ISO 14496-15) and ensure the packets are in HEVC format.");
			decoderConfig.description = serializeHevcDecoderConfigurationRecord(decoderConfigurationRecord);
			requiresAnnexBTransformation = true;
		}
		const timescale = computeRationalApproximation(1 / (track.metadata.frameRate ?? 57600), 1e6).den;
		const displayAspectWidth = decoderConfig.displayAspectWidth;
		const displayAspectHeight = decoderConfig.displayAspectHeight;
		const pixelAspectRatio = displayAspectWidth === void 0 || displayAspectHeight === void 0 ? {
			num: 1,
			den: 1
		} : simplifyRational({
			num: displayAspectWidth * decoderConfig.codedHeight,
			den: displayAspectHeight * decoderConfig.codedWidth
		});
		const hasAlphaChannel = decoderConfig.codec === "ap4h" || decoderConfig.codec === "ap4x";
		const newTrackData = {
			muxer: this,
			track,
			type: "video",
			info: {
				width: decoderConfig.codedWidth,
				height: decoderConfig.codedHeight,
				pixelAspectRatio,
				decoderConfig,
				requiresAnnexBTransformation,
				hasAlphaChannel
			},
			timescale,
			samples: [],
			sampleQueue: [],
			timestampProcessingQueue: [],
			timeToSampleTable: [],
			compositionTimeOffsetTable: [],
			lastTimescaleUnits: null,
			lastSample: null,
			startTimestampOffset: null,
			finalizedChunks: [],
			currentChunk: null,
			compactlyCodedChunkTable: [],
			closed: false,
			avgBitrate: track.source._nominalBitrate ?? track.metadata.averageBitrate ?? 0,
			maxBitrate: track.source._nominalBitrate ?? track.metadata.bitrate ?? 0
		};
		this.trackDatas.push(newTrackData);
		this.trackDatas.sort((a, b) => a.track.id - b.track.id);
		if (this.allTracksAreKnown()) this.allTracksKnown.resolve();
		return newTrackData;
	}
	getAudioTrackData(track, packet, meta) {
		const existingTrackData = this.trackDatas.find((x) => x.track === track);
		if (existingTrackData) return existingTrackData;
		validateAudioChunkMetadata(meta, track.source._codec);
		assert(meta);
		assert(meta.decoderConfig);
		const decoderConfig = { ...meta.decoderConfig };
		let requiresAdtsStripping = false;
		if (track.source._codec === "aac" && !decoderConfig.description) {
			if (!packet) throw new Error("No AAC description provided; you must therefore provide a priming packet.");
			const adtsFrame = readAdtsFrameHeader(FileSlice.tempFromBytes(packet.data));
			if (!adtsFrame) throw new Error("Couldn't parse ADTS header from the AAC packet. Make sure the packets are in ADTS format (as specified in ISO 13818-7) when not providing a description, or provide a description (must be an AudioSpecificConfig as specified in ISO 14496-3) and ensure the packets are raw AAC data.");
			const sampleRate = aacFrequencyTable[adtsFrame.samplingFrequencyIndex];
			const numberOfChannels = aacChannelMap[adtsFrame.channelConfiguration];
			if (sampleRate === void 0 || numberOfChannels === void 0) throw new Error("Invalid ADTS frame header.");
			decoderConfig.description = buildAacAudioSpecificConfig({
				objectType: adtsFrame.objectType,
				outputSampleRate: sampleRate,
				outputNumberOfChannels: numberOfChannels
			});
			requiresAdtsStripping = true;
		}
		if (!packet) {
			if (track.source._codec === "ac3" || track.source._codec === "eac3") throw new Error("AC-3/E-AC-3 require a priming packet.");
			if (track.source._codec === "dts") throw new Error("DTS requires a priming packet.");
		}
		const newTrackData = {
			muxer: this,
			track,
			type: "audio",
			info: {
				numberOfChannels: meta.decoderConfig.numberOfChannels,
				sampleRate: meta.decoderConfig.sampleRate,
				decoderConfig,
				requiresPcmTransformation: !this.isFragmented && PCM_AUDIO_CODECS.includes(track.source._codec),
				expectedNextPcmPacketTimestamp: null,
				requiresAdtsStripping,
				primingPacket: packet
			},
			timescale: decoderConfig.sampleRate,
			samples: [],
			sampleQueue: [],
			timestampProcessingQueue: [],
			timeToSampleTable: [],
			compositionTimeOffsetTable: [],
			lastTimescaleUnits: null,
			lastSample: null,
			startTimestampOffset: null,
			finalizedChunks: [],
			currentChunk: null,
			compactlyCodedChunkTable: [],
			closed: false,
			avgBitrate: track.source._nominalBitrate ?? track.metadata.averageBitrate ?? 0,
			maxBitrate: track.source._nominalBitrate ?? track.metadata.bitrate ?? 0
		};
		this.trackDatas.push(newTrackData);
		this.trackDatas.sort((a, b) => a.track.id - b.track.id);
		if (this.allTracksAreKnown()) this.allTracksKnown.resolve();
		return newTrackData;
	}
	getSubtitleTrackData(track, meta) {
		const existingTrackData = this.trackDatas.find((x) => x.track === track);
		if (existingTrackData) return existingTrackData;
		validateSubtitleMetadata(meta);
		assert(meta);
		assert(meta.config);
		const newTrackData = {
			muxer: this,
			track,
			type: "subtitle",
			info: { config: meta.config },
			timescale: 1e3,
			samples: [],
			sampleQueue: [],
			timestampProcessingQueue: [],
			timeToSampleTable: [],
			compositionTimeOffsetTable: [],
			lastTimescaleUnits: null,
			lastSample: null,
			startTimestampOffset: null,
			finalizedChunks: [],
			currentChunk: null,
			compactlyCodedChunkTable: [],
			closed: false,
			avgBitrate: track.source._nominalBitrate ?? track.metadata.averageBitrate ?? 0,
			maxBitrate: track.source._nominalBitrate ?? track.metadata.bitrate ?? 0,
			lastCueEndTimestamp: null,
			cueQueue: [],
			nextSourceId: 0,
			cueToSourceId: /* @__PURE__ */ new WeakMap()
		};
		this.trackDatas.push(newTrackData);
		this.trackDatas.sort((a, b) => a.track.id - b.track.id);
		if (this.allTracksAreKnown()) this.allTracksKnown.resolve();
		return newTrackData;
	}
	async addEncodedVideoPacket(track, packet, meta) {
		const release = await this.mutex.acquire();
		try {
			const trackData = this.getVideoTrackData(track, packet, meta);
			let packetData = packet.data;
			if (trackData.info.requiresAnnexBTransformation) {
				const nalUnits = [...iterateNalUnitsInAnnexB(packetData)].map((loc) => packetData.subarray(loc.offset, loc.offset + loc.length));
				if (nalUnits.length === 0) throw new Error("Failed to transform packet data. Make sure all packets are provided in Annex B format, as specified in ITU-T-REC-H.264 and ITU-T-REC-H.265.");
				packetData = concatNalUnitsInLengthPrefixed(nalUnits, 4);
			}
			this.validateTimestamp(trackData.track, packet.timestamp, packet.type === "key");
			const internalSample = this.createSampleForTrack(trackData, packetData, packet.timestamp, packet.duration, packet.type);
			await this.registerSample(trackData, internalSample);
		} finally {
			release();
		}
	}
	async addEncodedAudioPacket(track, packet, meta) {
		const release = await this.mutex.acquire();
		try {
			const trackData = this.getAudioTrackData(track, packet, meta);
			let packetData = packet.data;
			if (trackData.info.requiresAdtsStripping) {
				const adtsFrame = readAdtsFrameHeader(FileSlice.tempFromBytes(packetData));
				if (!adtsFrame) throw new Error("Expected ADTS frame, didn't get one.");
				const headerLength = adtsFrame.crcCheck === null ? 7 : 9;
				packetData = packetData.subarray(headerLength);
			}
			this.validateTimestamp(trackData.track, packet.timestamp, packet.type === "key");
			let timestamp = packet.timestamp;
			let duration = packet.duration;
			if (trackData.info.requiresPcmTransformation) {
				const frameSize = parsePcmCodec(trackData.info.decoderConfig.codec).sampleSize * trackData.info.numberOfChannels;
				duration = packetData.byteLength / frameSize / trackData.info.sampleRate;
				if (trackData.info.expectedNextPcmPacketTimestamp !== null) {
					const diff = timestamp - trackData.info.expectedNextPcmPacketTimestamp;
					if (diff < .01) timestamp = trackData.info.expectedNextPcmPacketTimestamp;
					else {
						const paddedDuration = await this.padWithSilence(trackData, trackData.info.expectedNextPcmPacketTimestamp, diff);
						timestamp = trackData.info.expectedNextPcmPacketTimestamp + paddedDuration;
					}
				}
				trackData.info.expectedNextPcmPacketTimestamp = timestamp + duration;
			}
			const internalSample = this.createSampleForTrack(trackData, packetData, timestamp, duration, packet.type);
			await this.registerSample(trackData, internalSample);
		} finally {
			release();
		}
	}
	async padWithSilence(trackData, timestamp, duration) {
		const deltaInTimescale = intoTimescale(duration, trackData.timescale);
		duration = deltaInTimescale / trackData.timescale;
		if (deltaInTimescale > 0) {
			const { sampleSize, silentValue } = parsePcmCodec(trackData.info.decoderConfig.codec);
			const samplesNeeded = deltaInTimescale * trackData.info.numberOfChannels;
			const data = new Uint8Array(sampleSize * samplesNeeded).fill(silentValue);
			const paddingSample = this.createSampleForTrack(trackData, new Uint8Array(data.buffer), timestamp, duration, "key");
			await this.registerSample(trackData, paddingSample);
		}
		return duration;
	}
	async addSubtitleCue(track, cue, meta) {
		const release = await this.mutex.acquire();
		try {
			const trackData = this.getSubtitleTrackData(track, meta);
			this.validateTimestamp(trackData.track, cue.timestamp, true);
			if (track.source._codec === "webvtt") {
				trackData.cueQueue.push(cue);
				await this.processWebVTTCues(trackData, cue.timestamp);
			}
		} finally {
			release();
		}
	}
	async processWebVTTCues(trackData, until) {
		while (trackData.cueQueue.length > 0) {
			trackData.lastCueEndTimestamp ??= Math.min(0, trackData.cueQueue[0].timestamp);
			const timestamps = /* @__PURE__ */ new Set([]);
			for (const cue of trackData.cueQueue) {
				assert(cue.timestamp <= until);
				assert(trackData.lastCueEndTimestamp <= cue.timestamp + cue.duration);
				timestamps.add(Math.max(cue.timestamp, trackData.lastCueEndTimestamp));
				timestamps.add(cue.timestamp + cue.duration);
			}
			const sortedTimestamps = [...timestamps].sort((a, b) => a - b);
			const sampleStart = sortedTimestamps[0];
			const sampleEnd = sortedTimestamps[1] ?? sampleStart;
			if (until < sampleEnd) break;
			if (trackData.lastCueEndTimestamp < sampleStart) {
				this.auxWriter.seek(0);
				const box = vtte();
				this.auxBoxWriter.writeBox(box);
				const body = this.auxTarget._getSlice(0, this.auxWriter.getPos());
				const sample = this.createSampleForTrack(trackData, body, trackData.lastCueEndTimestamp, sampleStart - trackData.lastCueEndTimestamp, "key");
				await this.registerSample(trackData, sample);
				trackData.lastCueEndTimestamp = sampleStart;
			}
			this.auxWriter.seek(0);
			for (let i = 0; i < trackData.cueQueue.length; i++) {
				const cue = trackData.cueQueue[i];
				if (cue.timestamp >= sampleEnd) break;
				inlineTimestampRegex.lastIndex = 0;
				const containsTimestamp = inlineTimestampRegex.test(cue.text);
				const endTimestamp = cue.timestamp + cue.duration;
				let sourceId = trackData.cueToSourceId.get(cue);
				if (sourceId === void 0 && sampleEnd < endTimestamp) {
					sourceId = trackData.nextSourceId++;
					trackData.cueToSourceId.set(cue, sourceId);
				}
				if (cue.notes) {
					const box = vtta(cue.notes);
					this.auxBoxWriter.writeBox(box);
				}
				const box = vttc(cue.text, containsTimestamp ? sampleStart : null, cue.identifier ?? null, cue.settings ?? null, sourceId ?? null);
				this.auxBoxWriter.writeBox(box);
				if (endTimestamp === sampleEnd) trackData.cueQueue.splice(i--, 1);
			}
			const body = this.auxTarget._getSlice(0, this.auxWriter.getPos());
			const sample = this.createSampleForTrack(trackData, body, sampleStart, sampleEnd - sampleStart, "key");
			await this.registerSample(trackData, sample);
			trackData.lastCueEndTimestamp = sampleEnd;
		}
	}
	createSampleForTrack(trackData, data, timestamp, duration, type) {
		return {
			timestamp,
			decodeTimestamp: timestamp,
			duration,
			data,
			size: data.byteLength,
			type,
			timescaleUnitsToNextSample: intoTimescale(duration, trackData.timescale)
		};
	}
	processTimestamps(trackData, nextSample) {
		if (trackData.timestampProcessingQueue.length === 0) return;
		if (trackData.type === "audio" && trackData.info.requiresPcmTransformation) {
			assert(!this.isFragmented);
			trackData.startTimestampOffset ??= trackData.timestampProcessingQueue[0].timestamp;
			let totalDuration = 0;
			for (let i = 0; i < trackData.timestampProcessingQueue.length; i++) {
				const sample = trackData.timestampProcessingQueue[i];
				const duration = intoTimescale(sample.duration, trackData.timescale);
				totalDuration += duration;
			}
			if (trackData.timeToSampleTable.length === 0) trackData.timeToSampleTable.push({
				sampleCount: totalDuration,
				sampleDelta: 1
			});
			else {
				const lastEntry = last(trackData.timeToSampleTable);
				lastEntry.sampleCount += totalDuration;
			}
			trackData.timestampProcessingQueue.length = 0;
			return;
		}
		const sortedTimestamps = trackData.timestampProcessingQueue.map((x) => x.timestamp).sort((a, b) => a - b);
		if (this.isFragmented) trackData.startTimestampOffset ??= Math.min(sortedTimestamps[0], 0);
		else trackData.startTimestampOffset ??= sortedTimestamps[0];
		for (let i = 0; i < trackData.timestampProcessingQueue.length; i++) {
			const sample = trackData.timestampProcessingQueue[i];
			sample.decodeTimestamp = sortedTimestamps[i];
			const sampleCompositionTimeOffset = intoTimescale(sample.timestamp - sample.decodeTimestamp, trackData.timescale);
			const durationInTimescale = intoTimescale(sample.duration, trackData.timescale);
			if (trackData.lastTimescaleUnits !== null) {
				assert(trackData.lastSample);
				const timescaleUnits = intoTimescale(sample.decodeTimestamp, trackData.timescale, false);
				const delta = Math.round(timescaleUnits - trackData.lastTimescaleUnits);
				assert(delta >= 0);
				trackData.lastTimescaleUnits += delta;
				trackData.lastSample.timescaleUnitsToNextSample = delta;
				if (!this.isFragmented) {
					let lastTableEntry = last(trackData.timeToSampleTable);
					assert(lastTableEntry);
					if (lastTableEntry.sampleCount === 1) {
						lastTableEntry.sampleDelta = delta;
						const entryBefore = trackData.timeToSampleTable[trackData.timeToSampleTable.length - 2];
						if (entryBefore && entryBefore.sampleDelta === delta) {
							entryBefore.sampleCount++;
							trackData.timeToSampleTable.pop();
							lastTableEntry = entryBefore;
						}
					} else if (lastTableEntry.sampleDelta !== delta) {
						lastTableEntry.sampleCount--;
						trackData.timeToSampleTable.push(lastTableEntry = {
							sampleCount: 1,
							sampleDelta: delta
						});
					}
					if (lastTableEntry.sampleDelta === durationInTimescale) lastTableEntry.sampleCount++;
					else trackData.timeToSampleTable.push({
						sampleCount: 1,
						sampleDelta: durationInTimescale
					});
					const lastCompositionTimeOffsetTableEntry = last(trackData.compositionTimeOffsetTable);
					assert(lastCompositionTimeOffsetTableEntry);
					if (lastCompositionTimeOffsetTableEntry.sampleCompositionTimeOffset === sampleCompositionTimeOffset) lastCompositionTimeOffsetTableEntry.sampleCount++;
					else trackData.compositionTimeOffsetTable.push({
						sampleCount: 1,
						sampleCompositionTimeOffset
					});
				}
			} else {
				trackData.lastTimescaleUnits = intoTimescale(sample.decodeTimestamp, trackData.timescale, false);
				if (!this.isFragmented) {
					trackData.timeToSampleTable.push({
						sampleCount: 1,
						sampleDelta: durationInTimescale
					});
					trackData.compositionTimeOffsetTable.push({
						sampleCount: 1,
						sampleCompositionTimeOffset
					});
				}
			}
			trackData.lastSample = sample;
		}
		trackData.timestampProcessingQueue.length = 0;
		assert(trackData.lastSample);
		assert(trackData.lastTimescaleUnits !== null);
		if (nextSample !== void 0 && trackData.lastSample.timescaleUnitsToNextSample === 0) {
			assert(nextSample.type === "key");
			const timescaleUnits = intoTimescale(nextSample.timestamp, trackData.timescale, false);
			const delta = Math.round(timescaleUnits - trackData.lastTimescaleUnits);
			trackData.lastSample.timescaleUnitsToNextSample = delta;
		}
	}
	async registerSample(trackData, sample) {
		if (sample.type === "key") this.processTimestamps(trackData, sample);
		trackData.timestampProcessingQueue.push(sample);
		if (this.isFragmented) {
			trackData.sampleQueue.push(sample);
			await this.interleaveSamples();
		} else if (this.fastStart === "reserve") await this.registerSampleFastStartReserve(trackData, sample);
		else await this.addSampleToTrack(trackData, sample);
	}
	async addSampleToTrack(trackData, sample) {
		if (!this.isFragmented) {
			trackData.samples.push(sample);
			if (this.fastStart === "reserve") {
				const maximumPacketCount = trackData.track.metadata.maximumPacketCount;
				assert(maximumPacketCount !== void 0);
				if (trackData.samples.length > maximumPacketCount) throw new Error(`Track #${trackData.track.id} has already reached the maximum packet count (${maximumPacketCount}). Either add less packets or increase the maximum packet count.`);
			}
		}
		let beginNewChunk = false;
		if (!trackData.currentChunk) beginNewChunk = true;
		else {
			trackData.currentChunk.startTimestamp = Math.min(trackData.currentChunk.startTimestamp, sample.timestamp);
			const currentChunkDuration = sample.timestamp - trackData.currentChunk.startTimestamp;
			if (this.isFragmented) {
				const keyFrameQueuedEverywhere = this.trackDatas.every((otherTrackData) => {
					if (trackData === otherTrackData) return sample.type === "key";
					const firstQueuedSample = otherTrackData.sampleQueue[0];
					if (firstQueuedSample) return firstQueuedSample.type === "key";
					return otherTrackData.closed;
				});
				if (currentChunkDuration >= this.minimumFragmentDuration && keyFrameQueuedEverywhere && sample.timestamp > this.maxWrittenTimestamp) {
					beginNewChunk = true;
					await this.finalizeFragment();
				}
			} else beginNewChunk = currentChunkDuration >= .5;
		}
		if (beginNewChunk) {
			if (trackData.currentChunk) await this.finalizeCurrentChunk(trackData);
			trackData.currentChunk = {
				startTimestamp: sample.timestamp,
				samples: [],
				offset: null,
				moofOffset: null,
				trafIndex: null
			};
		}
		assert(trackData.currentChunk);
		trackData.currentChunk.samples.push(sample);
		if (this.isFragmented) {
			this.maxWrittenTimestamp = Math.max(this.maxWrittenTimestamp, sample.timestamp);
			this.maxWrittenEndTimestamp = Math.max(this.maxWrittenEndTimestamp, sample.timestamp + sample.duration);
			this.minWrittenTimestamp = Math.min(this.minWrittenTimestamp, sample.timestamp);
		}
	}
	async finalizeCurrentChunk(trackData) {
		assert(!this.isFragmented);
		assert(this.writer);
		if (!trackData.currentChunk) return;
		trackData.finalizedChunks.push(trackData.currentChunk);
		this.finalizedChunks.push(trackData.currentChunk);
		let sampleCount = trackData.currentChunk.samples.length;
		if (trackData.type === "audio" && trackData.info.requiresPcmTransformation) sampleCount = trackData.currentChunk.samples.reduce((acc, sample) => acc + intoTimescale(sample.duration, trackData.timescale), 0);
		if (trackData.compactlyCodedChunkTable.length === 0 || last(trackData.compactlyCodedChunkTable).samplesPerChunk !== sampleCount) trackData.compactlyCodedChunkTable.push({
			firstChunk: trackData.finalizedChunks.length,
			samplesPerChunk: sampleCount
		});
		if (this.fastStart === "in-memory") {
			trackData.currentChunk.offset = 0;
			return;
		}
		trackData.currentChunk.offset = this.writer.getPos();
		for (const sample of trackData.currentChunk.samples) {
			assert(sample.data);
			this.writer.write(sample.data);
			sample.data = null;
		}
		await this.writer.flush();
	}
	async interleaveSamples(isFinalCall = false) {
		assert(this.isFragmented);
		if (!isFinalCall && !this.allTracksAreKnown()) return;
		outer: while (true) {
			let trackWithMinTimestamp = null;
			let minTimestamp = Infinity;
			for (const trackData of this.trackDatas) {
				if (!isFinalCall && trackData.sampleQueue.length === 0 && !trackData.closed) break outer;
				if (trackData.sampleQueue.length > 0 && trackData.sampleQueue[0].timestamp < minTimestamp) {
					trackWithMinTimestamp = trackData;
					minTimestamp = trackData.sampleQueue[0].timestamp;
				}
			}
			if (!trackWithMinTimestamp) break;
			const sample = trackWithMinTimestamp.sampleQueue.shift();
			await this.addSampleToTrack(trackWithMinTimestamp, sample);
		}
	}
	async finalizeFragment(flushWriter = !this.isCmaf) {
		assert(this.isFragmented);
		if (!this.wroteFragmentedHeader) {
			this.wroteFragmentedHeader = true;
			const boxWriter = this.initBoxWriter ?? this.boxWriter;
			assert(boxWriter);
			if (this.formatOptions.onMoov) boxWriter.writer.startTrackingWrites();
			this.ensureOneEnabledTrack();
			const movieBox = moov(this);
			boxWriter.writeBox(movieBox);
			if (this.formatOptions.onMoov) {
				const { data, start } = boxWriter.writer.stopTrackingWrites();
				this.formatOptions.onMoov(data, start);
			}
			if (this.isCmaf) {
				assert(this.initWriter);
				await this.initWriter.flush();
				await this.initWriter.finalize();
				this.writer = await this.output._getRootWriter(true);
				this.boxWriter = new IsobmffBoxWriter(this.writer);
				const stypSize = this.boxWriter.measureBox(styp());
				const sidxSize = this.boxWriter.measureBox(sidx(this, 0));
				this.segmentHeaderSize = stypSize + sidxSize;
				this.writer.seek(this.segmentHeaderSize);
			}
		}
		assert(this.writer);
		assert(this.boxWriter);
		const tracksInFragment = this.trackDatas.filter((x) => x.currentChunk);
		if (tracksInFragment.length === 0) {
			if (flushWriter) await this.writer.flush();
			return;
		}
		const fragmentNumber = this.nextFragmentNumber++;
		const moofBox = moof(fragmentNumber, tracksInFragment);
		const moofOffset = this.writer.getPos();
		const mdatStartPos = moofOffset + this.boxWriter.measureBox(moofBox);
		let currentPos = mdatStartPos + 8;
		let fragmentStartTimestamp = Infinity;
		for (let i = 0; i < tracksInFragment.length; i++) {
			const trackData = tracksInFragment[i];
			assert(trackData.currentChunk);
			assert(trackData.startTimestampOffset !== null);
			trackData.currentChunk.offset = currentPos;
			trackData.currentChunk.moofOffset = moofOffset;
			trackData.currentChunk.trafIndex = i;
			trackData.currentChunk.startTimestamp -= trackData.startTimestampOffset;
			for (const sample of trackData.currentChunk.samples) {
				currentPos += sample.size;
				sample.timestamp -= trackData.startTimestampOffset;
				sample.decodeTimestamp -= trackData.startTimestampOffset;
			}
			fragmentStartTimestamp = Math.min(fragmentStartTimestamp, trackData.currentChunk.startTimestamp);
		}
		const mdatSize = currentPos - mdatStartPos;
		const needsLargeMdatSize = mdatSize >= 2 ** 32;
		if (needsLargeMdatSize) for (const trackData of tracksInFragment) trackData.currentChunk.offset += 8;
		if (this.formatOptions.onMoof) this.writer.startTrackingWrites();
		const newMoofBox = moof(fragmentNumber, tracksInFragment);
		this.boxWriter.writeBox(newMoofBox);
		if (this.formatOptions.onMoof) {
			const { data, start } = this.writer.stopTrackingWrites();
			this.formatOptions.onMoof(data, start, fragmentStartTimestamp);
		}
		assert(this.writer.getPos() === mdatStartPos);
		if (this.formatOptions.onMdat) this.writer.startTrackingWrites();
		const mdatBox = mdat(needsLargeMdatSize);
		mdatBox.size = mdatSize;
		this.boxWriter.writeBox(mdatBox);
		this.writer.seek(mdatStartPos + (needsLargeMdatSize ? 16 : 8));
		for (const trackData of tracksInFragment) for (const sample of trackData.currentChunk.samples) {
			this.writer.write(sample.data);
			sample.data = null;
		}
		if (this.formatOptions.onMdat) {
			const { data, start } = this.writer.stopTrackingWrites();
			this.formatOptions.onMdat(data, start);
		}
		for (const trackData of tracksInFragment) {
			trackData.finalizedChunks.push(trackData.currentChunk);
			this.finalizedChunks.push(trackData.currentChunk);
			trackData.currentChunk = null;
		}
		if (flushWriter) await this.writer.flush();
	}
	async registerSampleFastStartReserve(trackData, sample) {
		if (this.allTracksAreKnown()) {
			if (!this.mdat) await this.createFastStartReserveMdat();
			await this.addSampleToTrack(trackData, sample);
		} else trackData.sampleQueue.push(sample);
	}
	async createFastStartReserveMdat() {
		assert(this.writer);
		assert(this.boxWriter);
		this.ensureOneEnabledTrack();
		const moovBox = moov(this);
		const reservedSize = this.boxWriter.measureBox(moovBox) + this.computeSampleTableSizeUpperBound() + 4096;
		assert(this.ftypSize !== null);
		this.writer.seek(this.ftypSize + reservedSize);
		if (this.formatOptions.onMdat) this.writer.startTrackingWrites();
		this.mdat = mdat(true);
		this.boxWriter.writeBox(this.mdat);
		for (const trackData of this.trackDatas) {
			for (const sample of trackData.sampleQueue) await this.addSampleToTrack(trackData, sample);
			trackData.sampleQueue.length = 0;
		}
	}
	computeSampleTableSizeUpperBound() {
		assert(this.fastStart === "reserve");
		let upperBound = 0;
		for (const trackData of this.trackDatas) {
			const n = trackData.track.metadata.maximumPacketCount;
			assert(n !== void 0);
			upperBound += 8 * Math.ceil(2 / 3 * n);
			upperBound += 4 * n;
			upperBound += 8 * Math.ceil(2 / 3 * n);
			upperBound += 12 * Math.ceil(2 / 3 * n);
			upperBound += 4 * n;
			upperBound += 8 * n;
		}
		return upperBound;
	}
	async onTrackClose(track) {
		const release = await this.mutex.acquire();
		const trackData = this.trackDatas.find((x) => x.track === track);
		if (trackData) {
			trackData.closed = true;
			if (trackData.type === "subtitle" && track.source._codec === "webvtt") await this.processWebVTTCues(trackData, Infinity);
			this.processTimestamps(trackData);
		}
		if (this.allTracksAreKnown()) this.allTracksKnown.resolve();
		if (this.isFragmented) await this.interleaveSamples();
		release();
	}
	ensureOneEnabledTrack() {
		for (const type of [
			"video",
			"audio",
			"subtitle"
		]) {
			const tracks = this.trackDatas.filter((t) => t.type === type);
			if (tracks.length === 0) continue;
			if (!tracks.some((t) => t.track.metadata.disposition?.default !== false)) {
				const firstTrack = tracks[0];
				firstTrack.track.metadata.disposition = {
					...firstTrack.track.metadata.disposition,
					default: true
				};
			}
		}
	}
	/** Internal function for external callers who want to full control fragment boundaries. */
	async forceFragmentFinalization() {
		assert(this.isFragmented);
		const release = await this.mutex.acquire();
		try {
			for (const trackData of this.trackDatas) {
				if (trackData.type === "subtitle" && trackData.track.source._codec === "webvtt") await this.processWebVTTCues(trackData, Infinity);
				this.processTimestamps(trackData);
			}
			await this.interleaveSamples(true);
			await this.finalizeFragment();
		} finally {
			release();
		}
	}
	/** Finalizes the file, making it ready for use. Must be called after all video and audio chunks have been added. */
	async finalize() {
		const release = await this.mutex.acquire();
		this.allTracksKnown.resolve();
		this.ensureOneEnabledTrack();
		if (!this.mdat && this.fastStart === "reserve") await this.createFastStartReserveMdat();
		for (const trackData of this.trackDatas) {
			trackData.closed = true;
			if (trackData.type === "subtitle" && trackData.track.source._codec === "webvtt") await this.processWebVTTCues(trackData, Infinity);
			this.processTimestamps(trackData);
		}
		if (this.isFragmented) {
			await this.interleaveSamples(true);
			await this.finalizeFragment(false);
		} else for (const trackData of this.trackDatas) {
			await this.finalizeCurrentChunk(trackData);
			const span = presentationSpan(trackData);
			if (span > 0) {
				let totalBytes = 0;
				for (const sample of trackData.samples) totalBytes += sample.size;
				trackData.avgBitrate = Math.round(8 * totalBytes / span);
			} else trackData.avgBitrate = 0;
			let windowStart = 0;
			let windowBytes = 0;
			let maxWindowBytes = 0;
			for (let i = 0; i < trackData.samples.length; i++) {
				const sample = trackData.samples[i];
				windowBytes += sample.size;
				while (sample.decodeTimestamp - trackData.samples[windowStart].decodeTimestamp >= 1) {
					windowBytes -= trackData.samples[windowStart].size;
					windowStart++;
				}
				maxWindowBytes = Math.max(maxWindowBytes, windowBytes);
			}
			trackData.maxBitrate = 8 * maxWindowBytes;
			if (trackData.startTimestampOffset !== null) for (let i = 0; i < trackData.samples.length; i++) {
				const sample = trackData.samples[i];
				sample.timestamp -= trackData.startTimestampOffset;
				sample.decodeTimestamp -= trackData.startTimestampOffset;
			}
		}
		assert(this.writer);
		assert(this.boxWriter);
		if (this.fastStart === "in-memory") {
			this.mdat = mdat(false);
			let mdatSize;
			for (let i = 0; i < 2; i++) {
				const movieBox = moov(this);
				const movieBoxSize = this.boxWriter.measureBox(movieBox);
				mdatSize = this.boxWriter.measureBox(this.mdat);
				let currentChunkPos = this.writer.getPos() + movieBoxSize + mdatSize;
				for (const chunk of this.finalizedChunks) {
					chunk.offset = currentChunkPos;
					for (const { data } of chunk.samples) {
						assert(data);
						currentChunkPos += data.byteLength;
						mdatSize += data.byteLength;
					}
				}
				if (currentChunkPos < 2 ** 32) break;
				if (mdatSize >= 2 ** 32) this.mdat.largeSize = true;
			}
			if (this.formatOptions.onMoov) this.writer.startTrackingWrites();
			const movieBox = moov(this);
			this.boxWriter.writeBox(movieBox);
			if (this.formatOptions.onMoov) {
				const { data, start } = this.writer.stopTrackingWrites();
				this.formatOptions.onMoov(data, start);
			}
			if (this.formatOptions.onMdat) this.writer.startTrackingWrites();
			this.mdat.size = mdatSize;
			this.boxWriter.writeBox(this.mdat);
			for (const chunk of this.finalizedChunks) for (const sample of chunk.samples) {
				assert(sample.data);
				this.writer.write(sample.data);
				sample.data = null;
			}
			if (this.formatOptions.onMdat) {
				const { data, start } = this.writer.stopTrackingWrites();
				this.formatOptions.onMdat(data, start);
			}
		} else if (this.isFragmented) {
			if (this.isCmaf) {
				const contentSize = this.segmentHeaderSize !== null ? this.writer.getPos() - this.segmentHeaderSize : 0;
				this.writer.seek(0);
				this.boxWriter.writeBox(styp());
				this.boxWriter.writeBox(sidx(this, contentSize));
			} else {
				const startPos = this.writer.getPos();
				const mfraBox = mfra(this.trackDatas);
				this.boxWriter.writeBox(mfraBox);
				const mfraBoxSize = this.writer.getPos() - startPos;
				this.writer.seek(this.writer.getPos() - 4);
				this.boxWriter.writeU32(mfraBoxSize);
			}
		} else {
			assert(this.mdat);
			const mdatPos = this.boxWriter.offsets.get(this.mdat);
			assert(mdatPos !== void 0);
			const mdatSize = this.writer.getPos() - mdatPos;
			this.mdat.size = mdatSize;
			this.mdat.largeSize = mdatSize >= 2 ** 32;
			this.boxWriter.patchBox(this.mdat);
			if (this.formatOptions.onMdat) {
				const { data, start } = this.writer.stopTrackingWrites();
				this.formatOptions.onMdat(data, start);
			}
			const movieBox = moov(this);
			if (this.fastStart === "reserve") {
				assert(this.ftypSize !== null);
				this.writer.seek(this.ftypSize);
				if (this.formatOptions.onMoov) this.writer.startTrackingWrites();
				this.boxWriter.writeBox(movieBox);
				const remainingSpace = this.boxWriter.offsets.get(this.mdat) - this.writer.getPos();
				this.boxWriter.writeBox(free(remainingSpace));
			} else {
				if (this.formatOptions.onMoov) this.writer.startTrackingWrites();
				this.boxWriter.writeBox(movieBox);
			}
			if (this.formatOptions.onMoov) {
				const { data, start } = this.writer.stopTrackingWrites();
				this.formatOptions.onMoov(data, start);
			}
		}
		release();
	}
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/matroska/matroska-muxer.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
var MIN_CLUSTER_TIMESTAMP_MS = -(2 ** 15);
var MAX_CLUSTER_TIMESTAMP_MS = 2 ** 15 - 1;
var SEGMENT_SIZE_BYTES = 6;
var CLUSTER_SIZE_BYTES = 5;
var TRACK_TYPE_MAP = {
	video: 1,
	audio: 2,
	subtitle: 17
};
var MatroskaMuxer = class extends Muxer {
	constructor(output, format) {
		super(output);
		this.trackDatas = [];
		this.allTracksKnown = promiseWithResolvers();
		this.segment = null;
		this.segmentInfo = null;
		this.seekHead = null;
		this.tracksElement = null;
		this.tagsElement = null;
		this.attachmentsElement = null;
		this.segmentDuration = null;
		this.cues = null;
		this.currentCluster = null;
		this.currentClusterStartMsTimestamp = null;
		this.currentClusterMaxMsTimestamp = null;
		this.trackDatasInCurrentCluster = /* @__PURE__ */ new Map();
		this.startTimestamp = Infinity;
		this.endTimestamp = -Infinity;
		this.warnedAboutTooNegativeTimestamp = false;
		this.format = format;
	}
	async start() {
		const release = await this.mutex.acquire();
		this.writer = await this.output._getRootWriter(!!this.format._options.appendOnly);
		this.ebmlWriter = new EBMLWriter(this.writer);
		this.writeEBMLHeader();
		this.createSegmentInfo();
		this.createCues();
		await this.writer.flush();
		for (const track of this.output.tracks) if (track.isVideoTrack() && track.metadata.decoderConfig) this.getVideoTrackData(track, track.metadata.primingPacket ?? null, { decoderConfig: track.metadata.decoderConfig });
		else if (track.isAudioTrack() && track.metadata.decoderConfig) this.getAudioTrackData(track, track.metadata.primingPacket ?? null, { decoderConfig: track.metadata.decoderConfig });
		release();
	}
	writeEBMLHeader() {
		if (this.format._options.onEbmlHeader) this.writer.startTrackingWrites();
		const ebmlHeader = {
			id: EBMLId.EBML,
			data: [
				{
					id: EBMLId.EBMLVersion,
					data: 1
				},
				{
					id: EBMLId.EBMLReadVersion,
					data: 1
				},
				{
					id: EBMLId.EBMLMaxIDLength,
					data: 4
				},
				{
					id: EBMLId.EBMLMaxSizeLength,
					data: 8
				},
				{
					id: EBMLId.DocType,
					data: this.format instanceof WebMOutputFormat ? "webm" : "matroska"
				},
				{
					id: EBMLId.DocTypeVersion,
					data: 4
				},
				{
					id: EBMLId.DocTypeReadVersion,
					data: 2
				}
			]
		};
		this.ebmlWriter.writeEBML(ebmlHeader);
		if (this.format._options.onEbmlHeader) {
			const { data, start } = this.writer.stopTrackingWrites();
			this.format._options.onEbmlHeader(data, start);
		}
	}
	/**
	* Creates a SeekHead element which is positioned near the start of the file and allows the media player to seek to
	* relevant sections more easily. Since we don't know the positions of those sections yet, we'll set them later.
	*/
	maybeCreateSeekHead(writeOffsets) {
		if (this.format._options.appendOnly) return;
		const kaxCues = new Uint8Array([
			28,
			83,
			187,
			107
		]);
		const kaxInfo = new Uint8Array([
			21,
			73,
			169,
			102
		]);
		const kaxTracks = new Uint8Array([
			22,
			84,
			174,
			107
		]);
		const kaxAttachments = new Uint8Array([
			25,
			65,
			164,
			105
		]);
		const kaxTags = new Uint8Array([
			18,
			84,
			195,
			103
		]);
		const seekHead = {
			id: EBMLId.SeekHead,
			data: [
				{
					id: EBMLId.Seek,
					data: [{
						id: EBMLId.SeekID,
						data: kaxInfo
					}, {
						id: EBMLId.SeekPosition,
						size: 5,
						data: writeOffsets ? this.ebmlWriter.offsets.get(this.segmentInfo) - this.segmentDataOffset : 0
					}]
				},
				{
					id: EBMLId.Seek,
					data: [{
						id: EBMLId.SeekID,
						data: kaxTracks
					}, {
						id: EBMLId.SeekPosition,
						size: 5,
						data: writeOffsets ? this.ebmlWriter.offsets.get(this.tracksElement) - this.segmentDataOffset : 0
					}]
				},
				this.attachmentsElement ? {
					id: EBMLId.Seek,
					data: [{
						id: EBMLId.SeekID,
						data: kaxAttachments
					}, {
						id: EBMLId.SeekPosition,
						size: 5,
						data: writeOffsets ? this.ebmlWriter.offsets.get(this.attachmentsElement) - this.segmentDataOffset : 0
					}]
				} : null,
				this.tagsElement ? {
					id: EBMLId.Seek,
					data: [{
						id: EBMLId.SeekID,
						data: kaxTags
					}, {
						id: EBMLId.SeekPosition,
						size: 5,
						data: writeOffsets ? this.ebmlWriter.offsets.get(this.tagsElement) - this.segmentDataOffset : 0
					}]
				} : null,
				{
					id: EBMLId.Seek,
					data: [{
						id: EBMLId.SeekID,
						data: kaxCues
					}, {
						id: EBMLId.SeekPosition,
						size: 5,
						data: writeOffsets ? this.ebmlWriter.offsets.get(this.cues) - this.segmentDataOffset : 0
					}]
				}
			]
		};
		this.seekHead = seekHead;
	}
	createSegmentInfo() {
		const segmentDuration = {
			id: EBMLId.Duration,
			data: new EBMLFloat64(0)
		};
		this.segmentDuration = segmentDuration;
		const segmentInfo = {
			id: EBMLId.Info,
			data: [
				{
					id: EBMLId.TimestampScale,
					data: 1e6
				},
				{
					id: EBMLId.MuxingApp,
					data: VERSIONED_NAME
				},
				{
					id: EBMLId.WritingApp,
					data: VERSIONED_NAME
				},
				!this.format._options.appendOnly ? segmentDuration : null
			]
		};
		this.segmentInfo = segmentInfo;
	}
	createTracks() {
		const tracksElement = {
			id: EBMLId.Tracks,
			data: []
		};
		this.tracksElement = tracksElement;
		for (const trackData of this.trackDatas) {
			let codecId = CODEC_STRING_MAP[trackData.track.source._codec];
			assert(codecId);
			if (trackData.type === "audio" && trackData.track.source._codec === "dts") {
				if (trackData.info.decoderConfig.codec === "dtse") codecId = "A_DTS/EXPRESS";
				else if (trackData.info.decoderConfig.codec === "dtsl") codecId = "A_DTS/LOSSLESS";
			}
			let seekPreRollNs = 0;
			if (trackData.type === "audio" && trackData.track.source._codec === "opus") {
				seekPreRollNs = 8e7;
				const description = trackData.info.decoderConfig.description;
				if (description) {
					const bytes = toUint8Array(description);
					const header = parseOpusIdentificationHeader(bytes);
					seekPreRollNs = Math.round(1e9 * (header.preSkip / OPUS_SAMPLE_RATE));
				}
			}
			tracksElement.data.push({
				id: EBMLId.TrackEntry,
				data: [
					{
						id: EBMLId.TrackNumber,
						data: trackData.track.id
					},
					{
						id: EBMLId.TrackUID,
						data: trackData.track.id
					},
					{
						id: EBMLId.TrackType,
						data: TRACK_TYPE_MAP[trackData.type]
					},
					trackData.track.metadata.disposition?.default === false ? {
						id: EBMLId.FlagDefault,
						data: 0
					} : null,
					trackData.track.metadata.disposition?.forced ? {
						id: EBMLId.FlagForced,
						data: 1
					} : null,
					trackData.track.metadata.disposition?.hearingImpaired ? {
						id: EBMLId.FlagHearingImpaired,
						data: 1
					} : null,
					trackData.track.metadata.disposition?.visuallyImpaired ? {
						id: EBMLId.FlagVisualImpaired,
						data: 1
					} : null,
					trackData.track.metadata.disposition?.original ? {
						id: EBMLId.FlagOriginal,
						data: 1
					} : null,
					trackData.track.metadata.disposition?.commentary ? {
						id: EBMLId.FlagCommentary,
						data: 1
					} : null,
					{
						id: EBMLId.FlagLacing,
						data: 0
					},
					{
						id: EBMLId.Language,
						data: trackData.track.metadata.languageCode ?? "und"
					},
					{
						id: EBMLId.CodecID,
						data: codecId
					},
					trackData.codecPrivate ? {
						id: EBMLId.CodecPrivate,
						data: toUint8Array(trackData.codecPrivate)
					} : null,
					seekPreRollNs > 0 ? {
						id: EBMLId.SeekPreRoll,
						data: seekPreRollNs
					} : null,
					trackData.track.metadata.name !== void 0 ? {
						id: EBMLId.Name,
						data: new EBMLUnicodeString(trackData.track.metadata.name)
					} : null,
					trackData.type === "video" ? this.videoSpecificTrackInfo(trackData) : null,
					trackData.type === "audio" ? this.audioSpecificTrackInfo(trackData) : null,
					trackData.type === "subtitle" ? this.subtitleSpecificTrackInfo(trackData) : null
				]
			});
		}
	}
	videoSpecificTrackInfo(trackData) {
		const { frameRate, transformationMatrix } = trackData.track.metadata;
		const elements = [frameRate ? {
			id: EBMLId.DefaultDuration,
			data: 1e9 / frameRate
		} : null];
		let rotation;
		let horizontalScale;
		let verticalScale;
		if (transformationMatrix) {
			rotation = extractRotationFromMatrix(transformationMatrix);
			const unrotated = multiplyMatrices(rotationMatrix(-rotation), transformationMatrix);
			horizontalScale = Math.sign(unrotated[0]);
			verticalScale = Math.sign(unrotated[4]);
			if (verticalScale === -1) {
				verticalScale = 1;
				horizontalScale = -horizontalScale;
				rotation = normalizeRotation(rotation + 180);
			}
		} else {
			rotation = trackData.track.metadata.rotation ?? 0;
			horizontalScale = trackData.track.metadata.flip ? -1 : 1;
			verticalScale = 1;
		}
		const roll = rotation ? normalizeRotation(horizontalScale === -1 ? rotation : -rotation) : 0;
		const yaw = Math.round(Math.acos(horizontalScale) * RAD_TO_DEG);
		const pitch = Math.round(Math.acos(verticalScale) * RAD_TO_DEG);
		const hasNonSquarePixelAspectRatio = !!trackData.info.aspectRatio && trackData.info.aspectRatio.num * trackData.info.height !== trackData.info.aspectRatio.den * trackData.info.width;
		const colorSpace = trackData.info.decoderConfig.colorSpace;
		const videoElement = {
			id: EBMLId.Video,
			data: [
				{
					id: EBMLId.PixelWidth,
					data: trackData.info.width
				},
				{
					id: EBMLId.PixelHeight,
					data: trackData.info.height
				},
				hasNonSquarePixelAspectRatio ? {
					id: EBMLId.DisplayWidth,
					data: trackData.info.aspectRatio.num
				} : null,
				hasNonSquarePixelAspectRatio ? {
					id: EBMLId.DisplayHeight,
					data: trackData.info.aspectRatio.den
				} : null,
				hasNonSquarePixelAspectRatio ? {
					id: EBMLId.DisplayUnit,
					data: 3
				} : null,
				trackData.info.alphaMode ? {
					id: EBMLId.AlphaMode,
					data: 1
				} : null,
				colorSpaceIsEmpty(colorSpace) ? null : {
					id: EBMLId.Colour,
					data: [
						{
							id: EBMLId.MatrixCoefficients,
							data: colorSpace?.matrix != null ? MATRIX_COEFFICIENTS_MAP[colorSpace.matrix] : 2
						},
						{
							id: EBMLId.TransferCharacteristics,
							data: colorSpace?.transfer != null ? TRANSFER_CHARACTERISTICS_MAP[colorSpace.transfer] : 2
						},
						{
							id: EBMLId.Primaries,
							data: colorSpace?.primaries != null ? COLOR_PRIMARIES_MAP[colorSpace.primaries] : 2
						},
						{
							id: EBMLId.Range,
							data: colorSpace?.fullRange != null ? colorSpace.fullRange ? 2 : 1 : 0
						}
					]
				},
				roll || yaw || pitch ? {
					id: EBMLId.Projection,
					data: [
						{
							id: EBMLId.ProjectionType,
							data: 0
						},
						yaw ? {
							id: EBMLId.ProjectionPoseYaw,
							data: new EBMLFloat32(yaw)
						} : null,
						pitch ? {
							id: EBMLId.ProjectionPosePitch,
							data: new EBMLFloat32(pitch)
						} : null,
						roll ? {
							id: EBMLId.ProjectionPoseRoll,
							data: new EBMLFloat32((roll + 180) % 360 - 180)
						} : null
					]
				} : null
			]
		};
		elements.push(videoElement);
		return elements;
	}
	audioSpecificTrackInfo(trackData) {
		const pcmInfo = PCM_AUDIO_CODECS.includes(trackData.track.source._codec) ? parsePcmCodec(trackData.track.source._codec) : null;
		return [{
			id: EBMLId.Audio,
			data: [
				{
					id: EBMLId.SamplingFrequency,
					data: new EBMLFloat32(trackData.info.sampleRate)
				},
				{
					id: EBMLId.Channels,
					data: trackData.info.numberOfChannels
				},
				pcmInfo ? {
					id: EBMLId.BitDepth,
					data: 8 * pcmInfo.sampleSize
				} : null
			]
		}];
	}
	subtitleSpecificTrackInfo(trackData) {
		return [];
	}
	maybeCreateTags() {
		const simpleTags = [];
		const addSimpleTag = (key, value) => {
			simpleTags.push({
				id: EBMLId.SimpleTag,
				data: [{
					id: EBMLId.TagName,
					data: new EBMLUnicodeString(key)
				}, typeof value === "string" ? {
					id: EBMLId.TagString,
					data: new EBMLUnicodeString(value)
				} : {
					id: EBMLId.TagBinary,
					data: value
				}]
			});
		};
		const metadataTags = this.output._metadataTags;
		const writtenTags = /* @__PURE__ */ new Set();
		for (const { key, value } of keyValueIterator(metadataTags)) switch (key) {
			case "title":
				addSimpleTag("TITLE", value);
				writtenTags.add("TITLE");
				break;
			case "description":
				addSimpleTag("DESCRIPTION", value);
				writtenTags.add("DESCRIPTION");
				break;
			case "artist":
				addSimpleTag("ARTIST", value);
				writtenTags.add("ARTIST");
				break;
			case "album":
				addSimpleTag("ALBUM", value);
				writtenTags.add("ALBUM");
				break;
			case "albumArtist":
				addSimpleTag("ALBUM_ARTIST", value);
				writtenTags.add("ALBUM_ARTIST");
				break;
			case "genre":
				addSimpleTag("GENRE", value);
				writtenTags.add("GENRE");
				break;
			case "beatsPerMinute":
				addSimpleTag("BPM", value.toString());
				writtenTags.add("BPM");
				break;
			case "comment":
				addSimpleTag("COMMENT", value);
				writtenTags.add("COMMENT");
				break;
			case "lyrics":
				addSimpleTag("LYRICS", value);
				writtenTags.add("LYRICS");
				break;
			case "date":
				addSimpleTag("DATE", value.toISOString().slice(0, 10));
				writtenTags.add("DATE");
				break;
			case "trackNumber":
				addSimpleTag("PART_NUMBER", metadataTags.tracksTotal !== void 0 ? `${value}/${metadataTags.tracksTotal}` : value.toString());
				writtenTags.add("PART_NUMBER");
				break;
			case "discNumber":
				addSimpleTag("DISC", metadataTags.discsTotal !== void 0 ? `${value}/${metadataTags.discsTotal}` : value.toString());
				writtenTags.add("DISC");
				break;
			case "tracksTotal":
			case "discsTotal": break;
			case "images":
			case "raw": break;
			default: assertNever(key);
		}
		if (metadataTags.raw) for (const key in metadataTags.raw) {
			const value = metadataTags.raw[key];
			if (value == null || writtenTags.has(key)) continue;
			if (typeof value === "string" || value instanceof Uint8Array) addSimpleTag(key, value);
		}
		if (simpleTags.length === 0) return;
		this.tagsElement = {
			id: EBMLId.Tags,
			data: [{
				id: EBMLId.Tag,
				data: [{
					id: EBMLId.Targets,
					data: [{
						id: EBMLId.TargetTypeValue,
						data: 50
					}, {
						id: EBMLId.TargetType,
						data: "MOVIE"
					}]
				}, ...simpleTags]
			}]
		};
	}
	maybeCreateAttachments() {
		const metadataTags = this.output._metadataTags;
		const elements = [];
		const existingFileUids = /* @__PURE__ */ new Set();
		const images = metadataTags.images ?? [];
		for (const image of images) {
			let imageName = image.name;
			if (imageName === void 0) imageName = (image.kind === "coverFront" ? "cover" : image.kind === "coverBack" ? "back" : "image") + (imageMimeTypeToExtension(image.mimeType) ?? "");
			let fileUid;
			while (true) {
				fileUid = 0n;
				for (let i = 0; i < 8; i++) {
					fileUid <<= 8n;
					fileUid |= BigInt(Math.floor(Math.random() * 256));
				}
				if (fileUid !== 0n && !existingFileUids.has(fileUid)) break;
			}
			existingFileUids.add(fileUid);
			elements.push({
				id: EBMLId.AttachedFile,
				data: [
					image.description !== void 0 ? {
						id: EBMLId.FileDescription,
						data: new EBMLUnicodeString(image.description)
					} : null,
					{
						id: EBMLId.FileName,
						data: new EBMLUnicodeString(imageName)
					},
					{
						id: EBMLId.FileMediaType,
						data: image.mimeType
					},
					{
						id: EBMLId.FileData,
						data: image.data
					},
					{
						id: EBMLId.FileUID,
						data: fileUid
					}
				]
			});
		}
		for (const [key, value] of Object.entries(metadataTags.raw ?? {})) {
			if (!(value instanceof AttachedFile)) continue;
			if (!/^\d+$/.test(key)) continue;
			if (images.find((x) => x.mimeType === value.mimeType && uint8ArraysAreEqual(x.data, value.data))) continue;
			elements.push({
				id: EBMLId.AttachedFile,
				data: [
					value.description !== void 0 ? {
						id: EBMLId.FileDescription,
						data: new EBMLUnicodeString(value.description)
					} : null,
					{
						id: EBMLId.FileName,
						data: new EBMLUnicodeString(value.name ?? "")
					},
					{
						id: EBMLId.FileMediaType,
						data: value.mimeType ?? ""
					},
					{
						id: EBMLId.FileData,
						data: value.data
					},
					{
						id: EBMLId.FileUID,
						data: BigInt(key)
					}
				]
			});
		}
		if (elements.length === 0) return;
		this.attachmentsElement = {
			id: EBMLId.Attachments,
			data: elements
		};
	}
	createSegment() {
		this.createTracks();
		this.maybeCreateTags();
		this.maybeCreateAttachments();
		this.maybeCreateSeekHead(false);
		const segment = {
			id: EBMLId.Segment,
			size: this.format._options.appendOnly ? -1 : SEGMENT_SIZE_BYTES,
			data: [
				this.seekHead,
				this.segmentInfo,
				this.tracksElement,
				this.attachmentsElement,
				this.tagsElement
			]
		};
		this.segment = segment;
		if (this.format._options.onSegmentHeader) this.writer.startTrackingWrites();
		this.ebmlWriter.writeEBML(segment);
		if (this.format._options.onSegmentHeader) {
			const { data, start } = this.writer.stopTrackingWrites();
			this.format._options.onSegmentHeader(data, start);
		}
	}
	createCues() {
		this.cues = {
			id: EBMLId.Cues,
			data: []
		};
	}
	get segmentDataOffset() {
		assert(this.segment);
		return this.ebmlWriter.dataOffsets.get(this.segment);
	}
	allTracksAreKnown() {
		for (const track of this.output.tracks) if (!track.source._closed && !this.trackDatas.some((x) => x.track === track)) return false;
		return true;
	}
	async getMimeType() {
		await this.allTracksKnown.promise;
		const codecStrings = this.trackDatas.map((trackData) => {
			if (trackData.type === "video") return trackData.info.decoderConfig.codec;
			else if (trackData.type === "audio") return trackData.info.decoderConfig.codec;
			else return { webvtt: "wvtt" }[trackData.track.source._codec];
		});
		return buildMatroskaMimeType({
			isWebM: this.format instanceof WebMOutputFormat,
			hasVideo: this.trackDatas.some((x) => x.type === "video"),
			hasAudio: this.trackDatas.some((x) => x.type === "audio"),
			codecStrings
		});
	}
	getVideoTrackData(track, packet, meta) {
		const existingTrackData = this.trackDatas.find((x) => x.track === track);
		if (existingTrackData) return existingTrackData;
		validateVideoChunkMetadata(meta, track.source._codec);
		assert(meta);
		assert(meta.decoderConfig);
		assert(meta.decoderConfig.codedWidth !== void 0);
		assert(meta.decoderConfig.codedHeight !== void 0);
		const displayAspectWidth = meta.decoderConfig.displayAspectWidth;
		const displayAspectHeight = meta.decoderConfig.displayAspectHeight;
		const aspectRatio = displayAspectWidth === void 0 || displayAspectHeight === void 0 ? null : simplifyRational({
			num: displayAspectWidth,
			den: displayAspectHeight
		});
		const newTrackData = {
			track,
			type: "video",
			info: {
				width: meta.decoderConfig.codedWidth,
				height: meta.decoderConfig.codedHeight,
				aspectRatio,
				decoderConfig: meta.decoderConfig,
				alphaMode: track.metadata.canBeTransparent || (packet ? !!packet.sideData.alpha : null)
			},
			chunkQueue: [],
			lastWrittenMsTimestamp: null,
			codecPrivate: meta.decoderConfig.description ?? null,
			closed: false
		};
		if (track.source._codec === "vp9") newTrackData.codecPrivate = new Uint8Array(generateVp9CodecConfigurationFromCodecString(newTrackData.info.decoderConfig.codec));
		else if (track.source._codec === "av1") newTrackData.codecPrivate = new Uint8Array(generateAv1CodecConfigurationFromCodecString(newTrackData.info.decoderConfig.codec));
		else if (track.source._codec === "prores") newTrackData.codecPrivate = textEncoder.encode(meta.decoderConfig.codec);
		this.trackDatas.push(newTrackData);
		this.trackDatas.sort((a, b) => a.track.id - b.track.id);
		if (this.allTracksAreKnown()) this.allTracksKnown.resolve();
		return newTrackData;
	}
	getAudioTrackData(track, packet, meta) {
		const existingTrackData = this.trackDatas.find((x) => x.track === track);
		if (existingTrackData) return existingTrackData;
		validateAudioChunkMetadata(meta, track.source._codec);
		assert(meta);
		assert(meta.decoderConfig);
		const decoderConfig = { ...meta.decoderConfig };
		let requiresAdtsStripping = false;
		if (track.source._codec === "aac" && !decoderConfig.description) {
			if (!packet) throw new Error("No AAC description provided; you must therefore provide a priming packet.");
			const adtsFrame = readAdtsFrameHeader(FileSlice.tempFromBytes(packet.data));
			if (!adtsFrame) throw new Error("Couldn't parse ADTS header from the AAC packet. Make sure the packets are in ADTS format (as specified in ISO 13818-7) when not providing a description, or provide a description (must be an AudioSpecificConfig as specified in ISO 14496-3) and ensure the packets are raw AAC data.");
			const sampleRate = aacFrequencyTable[adtsFrame.samplingFrequencyIndex];
			const numberOfChannels = aacChannelMap[adtsFrame.channelConfiguration];
			if (sampleRate === void 0 || numberOfChannels === void 0) throw new Error("Invalid ADTS frame header.");
			decoderConfig.description = buildAacAudioSpecificConfig({
				objectType: adtsFrame.objectType,
				outputSampleRate: sampleRate,
				outputNumberOfChannels: numberOfChannels
			});
			requiresAdtsStripping = true;
		}
		const newTrackData = {
			track,
			type: "audio",
			info: {
				numberOfChannels: meta.decoderConfig.numberOfChannels,
				sampleRate: meta.decoderConfig.sampleRate,
				decoderConfig,
				requiresAdtsStripping
			},
			chunkQueue: [],
			lastWrittenMsTimestamp: null,
			codecPrivate: decoderConfig.description ?? null,
			closed: false
		};
		this.trackDatas.push(newTrackData);
		this.trackDatas.sort((a, b) => a.track.id - b.track.id);
		if (this.allTracksAreKnown()) this.allTracksKnown.resolve();
		return newTrackData;
	}
	getSubtitleTrackData(track, meta) {
		const existingTrackData = this.trackDatas.find((x) => x.track === track);
		if (existingTrackData) return existingTrackData;
		validateSubtitleMetadata(meta);
		assert(meta);
		assert(meta.config);
		const newTrackData = {
			track,
			type: "subtitle",
			info: { config: meta.config },
			chunkQueue: [],
			lastWrittenMsTimestamp: null,
			codecPrivate: textEncoder.encode(meta.config.description),
			closed: false
		};
		this.trackDatas.push(newTrackData);
		this.trackDatas.sort((a, b) => a.track.id - b.track.id);
		if (this.allTracksAreKnown()) this.allTracksKnown.resolve();
		return newTrackData;
	}
	async addEncodedVideoPacket(track, packet, meta) {
		const release = await this.mutex.acquire();
		try {
			const trackData = this.getVideoTrackData(track, packet, meta);
			trackData.info.alphaMode ??= !!packet.sideData.alpha;
			let packetData = packet.data;
			if (track.source._codec === "prores") {
				if (packetData.byteLength < 8) throw new Error("ProRes packet too small, expected at least 8 bytes.");
				packetData = packetData.subarray(8);
			}
			const isKeyFrame = packet.type === "key";
			this.validateTimestamp(trackData.track, packet.timestamp, isKeyFrame);
			let timestamp = packet.timestamp;
			let duration = packet.duration;
			if (track.metadata.frameRate !== void 0) {
				timestamp = roundToDivisor(timestamp, track.metadata.frameRate);
				duration = roundToDivisor(duration, track.metadata.frameRate);
			}
			const additions = trackData.info.alphaMode ? packet.sideData.alpha ?? null : null;
			const videoChunk = this.createInternalChunk(packetData, timestamp, duration, packet.type, additions);
			if (track.source._codec === "vp9") this.fixVP9ColorSpace(trackData, videoChunk);
			trackData.chunkQueue.push(videoChunk);
			await this.interleaveChunks();
		} finally {
			release();
		}
	}
	async addEncodedAudioPacket(track, packet, meta) {
		const release = await this.mutex.acquire();
		try {
			const trackData = this.getAudioTrackData(track, packet, meta);
			let packetData = packet.data;
			if (trackData.info.requiresAdtsStripping) {
				const adtsFrame = readAdtsFrameHeader(FileSlice.tempFromBytes(packetData));
				if (!adtsFrame) throw new Error("Expected ADTS frame, didn't get one.");
				const headerLength = adtsFrame.crcCheck === null ? 7 : 9;
				packetData = packetData.subarray(headerLength);
			}
			const isKeyFrame = packet.type === "key";
			this.validateTimestamp(trackData.track, packet.timestamp, isKeyFrame);
			const audioChunk = this.createInternalChunk(packetData, packet.timestamp, packet.duration, packet.type);
			trackData.chunkQueue.push(audioChunk);
			await this.interleaveChunks();
		} finally {
			release();
		}
	}
	async addSubtitleCue(track, cue, meta) {
		const release = await this.mutex.acquire();
		try {
			const trackData = this.getSubtitleTrackData(track, meta);
			this.validateTimestamp(trackData.track, cue.timestamp, true);
			let bodyText = cue.text;
			const timestampMs = Math.round(cue.timestamp * 1e3);
			inlineTimestampRegex.lastIndex = 0;
			bodyText = bodyText.replace(inlineTimestampRegex, (match) => {
				return `<${formatSubtitleTimestamp(parseSubtitleTimestamp(match.slice(1, -1)) - timestampMs)}>`;
			});
			const body = textEncoder.encode(bodyText);
			const additions = `${cue.settings ?? ""}\n${cue.identifier ?? ""}\n${cue.notes ?? ""}`;
			const subtitleChunk = this.createInternalChunk(body, cue.timestamp, cue.duration, "key", additions.trim() ? textEncoder.encode(additions) : null);
			trackData.chunkQueue.push(subtitleChunk);
			await this.interleaveChunks();
		} finally {
			release();
		}
	}
	async interleaveChunks(isFinalCall = false) {
		if (!isFinalCall && !this.allTracksAreKnown()) return;
		outer: while (true) {
			let trackWithMinTimestamp = null;
			let minTimestamp = Infinity;
			for (const trackData of this.trackDatas) {
				if (!isFinalCall && trackData.chunkQueue.length === 0 && !trackData.closed) break outer;
				if (trackData.chunkQueue.length > 0 && trackData.chunkQueue[0].timestamp < minTimestamp) {
					trackWithMinTimestamp = trackData;
					minTimestamp = trackData.chunkQueue[0].timestamp;
				}
			}
			if (!trackWithMinTimestamp) break;
			const chunk = trackWithMinTimestamp.chunkQueue.shift();
			this.writeBlock(trackWithMinTimestamp, chunk);
		}
		if (!isFinalCall) await this.writer.flush();
	}
	/**
	* Due to [a bug in Chromium](https://bugs.chromium.org/p/chromium/issues/detail?id=1377842), VP9 streams often
	* lack color space information. This method patches in that information.
	*/
	fixVP9ColorSpace(trackData, chunk) {
		if (chunk.type !== "key") return;
		if (!trackData.info.decoderConfig.colorSpace || !trackData.info.decoderConfig.colorSpace.matrix) return;
		const bitstream = new Bitstream(chunk.data);
		bitstream.skipBits(2);
		const profileLowBit = bitstream.readBits(1);
		const profile = (bitstream.readBits(1) << 1) + profileLowBit;
		if (profile === 3) bitstream.skipBits(1);
		if (bitstream.readBits(1)) return;
		if (bitstream.readBits(1) !== 0) return;
		bitstream.skipBits(2);
		if (bitstream.readBits(24) !== 4817730) return;
		if (profile >= 2) bitstream.skipBits(1);
		const colorSpaceID = {
			rgb: 7,
			bt709: 2,
			bt470bg: 1,
			smpte170m: 3
		}[trackData.info.decoderConfig.colorSpace.matrix];
		writeBits(chunk.data, bitstream.pos, bitstream.pos + 3, colorSpaceID);
	}
	/** Converts a read-only external chunk into an internal one for easier use. */
	createInternalChunk(data, timestamp, duration, type, additions = null) {
		return {
			data,
			type,
			timestamp,
			duration,
			additions
		};
	}
	/** Writes a block containing media data to the file. */
	writeBlock(trackData, chunk) {
		if (!this.segment) this.createSegment();
		const msTimestamp = Math.round(1e3 * chunk.timestamp);
		const keyFrameQueuedEverywhere = this.trackDatas.every((otherTrackData) => {
			if (trackData === otherTrackData) return chunk.type === "key";
			const firstQueuedSample = otherTrackData.chunkQueue[0];
			if (firstQueuedSample) return firstQueuedSample.type === "key";
			return otherTrackData.closed;
		});
		let shouldCreateNewCluster = false;
		if (!this.currentCluster) shouldCreateNewCluster = true;
		else {
			assert(this.currentClusterStartMsTimestamp !== null);
			assert(this.currentClusterMaxMsTimestamp !== null);
			const relativeTimestamp = msTimestamp - this.currentClusterStartMsTimestamp;
			shouldCreateNewCluster = keyFrameQueuedEverywhere && msTimestamp > this.currentClusterMaxMsTimestamp && relativeTimestamp >= 1e3 * (this.format._options.minimumClusterDuration ?? 1) || relativeTimestamp > MAX_CLUSTER_TIMESTAMP_MS;
		}
		if (shouldCreateNewCluster) this.createNewCluster(msTimestamp);
		const relativeTimestamp = msTimestamp - this.currentClusterStartMsTimestamp;
		if (relativeTimestamp < MIN_CLUSTER_TIMESTAMP_MS) {
			if (!this.warnedAboutTooNegativeTimestamp) {
				const formatName = this.format instanceof WebMOutputFormat ? "WebM" : "Matroska";
				Logging._warn(`Packets had to be discarded because their timestamp is too negative to represent in ${formatName}.`);
				this.warnedAboutTooNegativeTimestamp = true;
			}
			return;
		}
		const prelude = /* @__PURE__ */ new Uint8Array(4);
		const view = new DataView(prelude.buffer);
		view.setUint8(0, 128 | trackData.track.id);
		view.setInt16(1, relativeTimestamp, false);
		const msDuration = Math.round(1e3 * chunk.duration);
		if (!(!!chunk.additions || trackData.type === "subtitle")) {
			view.setUint8(3, Number(chunk.type === "key") << 7);
			const simpleBlock = {
				id: EBMLId.SimpleBlock,
				data: [prelude, chunk.data]
			};
			this.ebmlWriter.writeEBML(simpleBlock);
		} else {
			const blockGroup = {
				id: EBMLId.BlockGroup,
				data: [
					{
						id: EBMLId.Block,
						data: [prelude, chunk.data]
					},
					chunk.type === "delta" ? {
						id: EBMLId.ReferenceBlock,
						data: new EBMLSignedInt(trackData.lastWrittenMsTimestamp - msTimestamp)
					} : null,
					chunk.additions ? {
						id: EBMLId.BlockAdditions,
						data: [{
							id: EBMLId.BlockMore,
							data: [{
								id: EBMLId.BlockAddID,
								data: 1
							}, {
								id: EBMLId.BlockAdditional,
								data: chunk.additions
							}]
						}]
					} : null,
					msDuration > 0 ? {
						id: EBMLId.BlockDuration,
						data: msDuration
					} : null
				]
			};
			this.ebmlWriter.writeEBML(blockGroup);
		}
		this.startTimestamp = Math.min(this.startTimestamp, msTimestamp);
		this.endTimestamp = Math.max(this.endTimestamp, msTimestamp + msDuration);
		trackData.lastWrittenMsTimestamp = msTimestamp;
		if (!this.trackDatasInCurrentCluster.has(trackData)) this.trackDatasInCurrentCluster.set(trackData, { firstMsTimestamp: msTimestamp });
		this.currentClusterMaxMsTimestamp = Math.max(this.currentClusterMaxMsTimestamp, msTimestamp);
	}
	/** Creates a new Cluster element to contain media chunks. */
	createNewCluster(msTimestamp) {
		msTimestamp = Math.max(0, msTimestamp);
		if (this.currentCluster) this.finalizeCurrentCluster();
		if (this.format._options.onCluster) this.writer.startTrackingWrites();
		this.currentCluster = {
			id: EBMLId.Cluster,
			size: this.format._options.appendOnly ? -1 : CLUSTER_SIZE_BYTES,
			data: [{
				id: EBMLId.Timestamp,
				data: msTimestamp
			}]
		};
		this.ebmlWriter.writeEBML(this.currentCluster);
		this.currentClusterStartMsTimestamp = msTimestamp;
		this.currentClusterMaxMsTimestamp = msTimestamp;
		this.trackDatasInCurrentCluster.clear();
	}
	finalizeCurrentCluster() {
		assert(this.currentCluster);
		if (!this.format._options.appendOnly) {
			const clusterSize = this.writer.getPos() - this.ebmlWriter.dataOffsets.get(this.currentCluster);
			const endPos = this.writer.getPos();
			this.writer.seek(this.ebmlWriter.offsets.get(this.currentCluster) + 4);
			this.ebmlWriter.writeVarInt(clusterSize, CLUSTER_SIZE_BYTES);
			this.writer.seek(endPos);
		}
		if (this.format._options.onCluster) {
			assert(this.currentClusterStartMsTimestamp !== null);
			const { data, start } = this.writer.stopTrackingWrites();
			this.format._options.onCluster(data, start, this.currentClusterStartMsTimestamp / 1e3);
		}
		const clusterOffsetFromSegment = this.ebmlWriter.offsets.get(this.currentCluster) - this.segmentDataOffset;
		const groupedByTimestamp = /* @__PURE__ */ new Map();
		for (const [trackData, { firstMsTimestamp }] of this.trackDatasInCurrentCluster) {
			if (!groupedByTimestamp.has(firstMsTimestamp)) groupedByTimestamp.set(firstMsTimestamp, []);
			groupedByTimestamp.get(firstMsTimestamp).push(trackData);
		}
		const groupedAndSortedByTimestamp = [...groupedByTimestamp.entries()].sort((a, b) => a[0] - b[0]);
		for (const [msTimestamp, trackDatas] of groupedAndSortedByTimestamp) {
			assert(this.cues);
			this.cues.data.push({
				id: EBMLId.CuePoint,
				data: [{
					id: EBMLId.CueTime,
					data: Math.max(0, msTimestamp)
				}, ...trackDatas.map((trackData) => {
					return {
						id: EBMLId.CueTrackPositions,
						data: [{
							id: EBMLId.CueTrack,
							data: trackData.track.id
						}, {
							id: EBMLId.CueClusterPosition,
							data: clusterOffsetFromSegment
						}]
					};
				})]
			});
		}
	}
	async onTrackClose(track) {
		const release = await this.mutex.acquire();
		const trackData = this.trackDatas.find((x) => x.track === track);
		if (trackData) trackData.closed = true;
		if (this.allTracksAreKnown()) this.allTracksKnown.resolve();
		await this.interleaveChunks();
		release();
	}
	/** Finalizes the file, making it ready for use. Must be called after all media chunks have been added. */
	async finalize() {
		const release = await this.mutex.acquire();
		this.allTracksKnown.resolve();
		for (const trackData of this.trackDatas) trackData.closed = true;
		if (!this.segment) this.createSegment();
		await this.interleaveChunks(true);
		if (this.currentCluster) this.finalizeCurrentCluster();
		assert(this.cues);
		this.ebmlWriter.writeEBML(this.cues);
		if (!this.format._options.appendOnly) {
			const segmentSize = this.writer.getPos() - this.segmentDataOffset;
			this.writer.seek(this.ebmlWriter.offsets.get(this.segment) + 4);
			this.ebmlWriter.writeVarInt(segmentSize, SEGMENT_SIZE_BYTES);
			const duration = this.startTimestamp === Infinity ? 0 : this.endTimestamp;
			this.segmentDuration.data = new EBMLFloat64(duration);
			this.writer.seek(this.ebmlWriter.offsets.get(this.segmentDuration));
			this.ebmlWriter.writeEBML(this.segmentDuration);
			assert(this.seekHead);
			this.writer.seek(this.ebmlWriter.offsets.get(this.seekHead));
			this.maybeCreateSeekHead(true);
			this.ebmlWriter.writeEBML(this.seekHead);
		}
		release();
	}
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/resample.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
/**
* Utility class to handle audio resampling, handling both sample rate resampling as well as channel up/downmixing.
* The advantage over doing this manually rather than using OfflineAudioContext to do it for us is the artifact-free
* handling of putting multiple resampled audio samples back to back, which produces flaky results using
* OfflineAudioContext.
*/
var AudioResampler = class {
	constructor(options) {
		this.sourceSampleRate = null;
		this.sourceNumberOfChannels = null;
		this.startTime = null;
		/** Start frame of current buffer */
		this.bufferStartFrame = 0;
		/** The highest index written to in the current buffer */
		this.maxWrittenFrame = null;
		this.targetSampleRate = options.targetSampleRate;
		this.targetNumberOfChannels = options.targetNumberOfChannels;
		this.onSample = options.onSample;
		this.bufferSizeInFrames = Math.floor(this.targetSampleRate * 5);
		this.bufferSizeInSamples = this.bufferSizeInFrames * this.targetNumberOfChannels;
	}
	/**
	* Sets up the channel mixer to handle up/downmixing in the case where input and output channel counts don't match.
	*/
	doChannelMixerSetup() {
		assert(this.sourceNumberOfChannels !== null);
		const sourceNum = this.sourceNumberOfChannels;
		const targetNum = this.targetNumberOfChannels;
		if (sourceNum === 1 && targetNum === 2) this.channelMixer = (sourceData, sourceFrameIndex) => {
			return sourceData[sourceFrameIndex * sourceNum];
		};
		else if (sourceNum === 1 && targetNum === 4) this.channelMixer = (sourceData, sourceFrameIndex, targetChannelIndex) => {
			return sourceData[sourceFrameIndex * sourceNum] * +(targetChannelIndex < 2);
		};
		else if (sourceNum === 1 && targetNum === 6) this.channelMixer = (sourceData, sourceFrameIndex, targetChannelIndex) => {
			return sourceData[sourceFrameIndex * sourceNum] * +(targetChannelIndex === 2);
		};
		else if (sourceNum === 2 && targetNum === 1) this.channelMixer = (sourceData, sourceFrameIndex) => {
			const baseIdx = sourceFrameIndex * sourceNum;
			return .5 * (sourceData[baseIdx] + sourceData[baseIdx + 1]);
		};
		else if (sourceNum === 2 && targetNum === 4) this.channelMixer = (sourceData, sourceFrameIndex, targetChannelIndex) => {
			return targetChannelIndex < 2 ? sourceData[sourceFrameIndex * sourceNum + targetChannelIndex] : 0;
		};
		else if (sourceNum === 2 && targetNum === 6) this.channelMixer = (sourceData, sourceFrameIndex, targetChannelIndex) => {
			return targetChannelIndex < 2 ? sourceData[sourceFrameIndex * sourceNum + targetChannelIndex] : 0;
		};
		else if (sourceNum === 4 && targetNum === 1) this.channelMixer = (sourceData, sourceFrameIndex) => {
			const baseIdx = sourceFrameIndex * sourceNum;
			return .25 * (sourceData[baseIdx] + sourceData[baseIdx + 1] + sourceData[baseIdx + 2] + sourceData[baseIdx + 3]);
		};
		else if (sourceNum === 4 && targetNum === 2) this.channelMixer = (sourceData, sourceFrameIndex, targetChannelIndex) => {
			const baseIdx = sourceFrameIndex * sourceNum;
			return .5 * (sourceData[baseIdx + targetChannelIndex] + sourceData[baseIdx + targetChannelIndex + 2]);
		};
		else if (sourceNum === 4 && targetNum === 6) this.channelMixer = (sourceData, sourceFrameIndex, targetChannelIndex) => {
			const baseIdx = sourceFrameIndex * sourceNum;
			if (targetChannelIndex < 2) return sourceData[baseIdx + targetChannelIndex];
			if (targetChannelIndex === 2 || targetChannelIndex === 3) return 0;
			return sourceData[baseIdx + targetChannelIndex - 2];
		};
		else if (sourceNum === 6 && targetNum === 1) this.channelMixer = (sourceData, sourceFrameIndex) => {
			const baseIdx = sourceFrameIndex * sourceNum;
			return Math.SQRT1_2 * (sourceData[baseIdx] + sourceData[baseIdx + 1]) + sourceData[baseIdx + 2] + .5 * (sourceData[baseIdx + 4] + sourceData[baseIdx + 5]);
		};
		else if (sourceNum === 6 && targetNum === 2) this.channelMixer = (sourceData, sourceFrameIndex, targetChannelIndex) => {
			const baseIdx = sourceFrameIndex * sourceNum;
			return sourceData[baseIdx + targetChannelIndex] + Math.SQRT1_2 * (sourceData[baseIdx + 2] + sourceData[baseIdx + targetChannelIndex + 4]);
		};
		else if (sourceNum === 6 && targetNum === 4) this.channelMixer = (sourceData, sourceFrameIndex, targetChannelIndex) => {
			const baseIdx = sourceFrameIndex * sourceNum;
			if (targetChannelIndex < 2) return sourceData[baseIdx + targetChannelIndex] + Math.SQRT1_2 * sourceData[baseIdx + 2];
			return sourceData[baseIdx + targetChannelIndex + 2];
		};
		else this.channelMixer = (sourceData, sourceFrameIndex, targetChannelIndex) => {
			return targetChannelIndex < sourceNum ? sourceData[sourceFrameIndex * sourceNum + targetChannelIndex] : 0;
		};
	}
	ensureTempBufferSize(requiredSamples) {
		let length = this.tempSourceBuffer.length;
		while (length < requiredSamples) length *= 2;
		if (length !== this.tempSourceBuffer.length) {
			const newBuffer = new Float32Array(length);
			newBuffer.set(this.tempSourceBuffer);
			this.tempSourceBuffer = newBuffer;
		}
	}
	async add(audioSample) {
		if (this.sourceSampleRate === null) {
			this.sourceSampleRate = audioSample.sampleRate;
			this.sourceNumberOfChannels = audioSample.numberOfChannels;
			this.startTime = audioSample.timestamp;
			const overflowFrames = Math.ceil(this.targetSampleRate / this.sourceSampleRate);
			this.bufferCapacityInFrames = this.bufferSizeInFrames + overflowFrames;
			this.outputBuffer = new Float32Array(this.bufferCapacityInFrames * this.targetNumberOfChannels);
			this.tempSourceBuffer = new Float32Array(this.sourceSampleRate * this.sourceNumberOfChannels);
			this.doChannelMixerSetup();
		}
		assert(this.startTime !== null);
		const requiredSamples = audioSample.numberOfFrames * audioSample.numberOfChannels;
		this.ensureTempBufferSize(requiredSamples);
		const sourceDataSize = audioSample.allocationSize({
			planeIndex: 0,
			format: "f32"
		});
		const sourceView = new Float32Array(this.tempSourceBuffer.buffer, 0, sourceDataSize / 4);
		audioSample.copyTo(sourceView, {
			planeIndex: 0,
			format: "f32"
		});
		const inputStartTime = audioSample.timestamp - this.startTime;
		const inputEndTime = inputStartTime + audioSample.duration;
		const outputStartFrame = Math.floor((inputStartTime - 1 / this.sourceSampleRate) * this.targetSampleRate) + 1;
		const outputEndFrame = Math.ceil(inputEndTime * this.targetSampleRate);
		for (let outputFrame = outputStartFrame; outputFrame < outputEndFrame; outputFrame++) {
			if (outputFrame < this.bufferStartFrame) continue;
			while (outputFrame >= this.bufferStartFrame + this.bufferCapacityInFrames) {
				await this.finalizeCurrentBuffer();
				this.bufferStartFrame += this.bufferSizeInFrames;
			}
			const bufferFrameIndex = outputFrame - this.bufferStartFrame;
			assert(bufferFrameIndex < this.bufferCapacityInFrames);
			const sourcePosition = (outputFrame / this.targetSampleRate - inputStartTime) * this.sourceSampleRate;
			const sourceLowerFrame = Math.floor(sourcePosition);
			const sourceUpperFrame = Math.ceil(sourcePosition);
			const fraction = sourcePosition - sourceLowerFrame;
			for (let targetChannel = 0; targetChannel < this.targetNumberOfChannels; targetChannel++) {
				let lowerSample = 0;
				let upperSample = 0;
				if (sourceLowerFrame >= 0 && sourceLowerFrame < audioSample.numberOfFrames) lowerSample = this.channelMixer(sourceView, sourceLowerFrame, targetChannel);
				if (sourceUpperFrame >= 0 && sourceUpperFrame < audioSample.numberOfFrames) upperSample = this.channelMixer(sourceView, sourceUpperFrame, targetChannel);
				const outputSample = lowerSample + fraction * (upperSample - lowerSample);
				const outputIndex = bufferFrameIndex * this.targetNumberOfChannels + targetChannel;
				this.outputBuffer[outputIndex] += outputSample;
			}
			if (this.maxWrittenFrame === null) this.maxWrittenFrame = bufferFrameIndex;
			else this.maxWrittenFrame = Math.max(this.maxWrittenFrame, bufferFrameIndex);
		}
	}
	async finalizeCurrentBuffer() {
		if (this.maxWrittenFrame === null) return;
		assert(this.startTime !== null);
		const samplesWritten = Math.min(this.maxWrittenFrame + 1, this.bufferSizeInFrames) * this.targetNumberOfChannels;
		const outputData = new Float32Array(samplesWritten);
		outputData.set(this.outputBuffer.subarray(0, samplesWritten));
		const audioSample = new AudioSample({
			format: "f32",
			sampleRate: this.targetSampleRate,
			numberOfChannels: this.targetNumberOfChannels,
			timestamp: this.startTime + this.bufferStartFrame / this.targetSampleRate,
			data: outputData
		});
		await this.onSample(audioSample);
		this.outputBuffer.copyWithin(0, this.bufferSizeInSamples);
		this.outputBuffer.fill(0, this.outputBuffer.length - this.bufferSizeInSamples);
		this.maxWrittenFrame = this.maxWrittenFrame >= this.bufferSizeInFrames ? this.maxWrittenFrame - this.bufferSizeInFrames : null;
	}
	async finalize() {
		while (this.maxWrittenFrame !== null) {
			await this.finalizeCurrentBuffer();
			this.bufferStartFrame += this.bufferSizeInFrames;
		}
	}
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/media-source.js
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
/**
* Base class for media sources. Media sources are used to add media samples to an output file.
* @group Media sources
* @public
*/
var MediaSource = class {
	constructor() {
		/** @internal */
		this._connectedTrack = null;
		/** @internal */
		this._closingPromise = null;
		/** @internal */
		this._closed = false;
		/**
		* Set when the encoder is configured with a bitrate.
		* @internal
		*/
		this._nominalBitrate = null;
	}
	/** @internal */
	_ensureValidAdd() {
		if (!this._connectedTrack) throw new Error("Source is not connected to an output track.");
		if (this._connectedTrack.output.state === "canceled") throw new Error("Output has been canceled.");
		if (this._connectedTrack.output.state === "finalizing" || this._connectedTrack.output.state === "finalized") throw new Error("Output has been finalized.");
		if (this._connectedTrack.output.state === "pending") throw new Error("Output has not started.");
		if (this._closed) throw new Error("Source is closed.");
	}
	/** @internal */
	async _start() {}
	/** @internal */
	async _flushAndClose(forceClose) {}
	/**
	* Closes this source. This prevents future samples from being added and signals to the output file that no further
	* samples will come in for this track. Calling `.close()` is optional but recommended after adding the
	* last sample - for improved performance and reduced memory usage.
	*/
	close() {
		if (this._closingPromise) return;
		const connectedTrack = this._connectedTrack;
		if (!connectedTrack) throw new Error("Cannot call close without connecting the source to an output track.");
		if (connectedTrack.output.state === "pending") throw new Error("Cannot call close before output has been started.");
		this._closingPromise = (async () => {
			await this._flushAndClose(false);
			this._closed = true;
			if (connectedTrack.output.state === "finalizing" || connectedTrack.output.state === "finalized") return;
			connectedTrack.output._muxer.onTrackClose(connectedTrack);
		})();
	}
	/** @internal */
	async _flushOrWaitForOngoingClose(forceClose) {
		return this._closingPromise ??= (async () => {
			await this._flushAndClose(forceClose);
			this._closed = true;
		})();
	}
};
/**
* Base class for video sources - sources for video tracks.
* @group Media sources
* @public
*/
var VideoSource = class extends MediaSource {
	/** Internal constructor. */
	constructor(codec) {
		super();
		if (!VIDEO_CODECS.includes(codec)) throw new TypeError(`Invalid video codec '${codec}'. Must be one of: ${VIDEO_CODECS.join(", ")}.`);
		this._codec = codec;
	}
};
var maybeEnsureIsKeyPacket = (track, packet) => {
	if (track.metadata.hasOnlyKeyPackets && packet.type !== "key") throw new Error("Cannot add non-key packets to a hasOnlyKeyPackets video track.");
};
var VideoEncoderWrapper = class {
	setError(error) {
		if (!this.errorSet) {
			this.error = error;
			this.errorSet = true;
		}
	}
	constructor(source, encodingConfig) {
		this.source = source;
		this.encodingConfig = encodingConfig;
		this.ensureEncoderPromise = null;
		this.encoderInitialized = false;
		this.encoder = null;
		this.encoderConfig = null;
		this.encodersReclaimed = false;
		this.muxer = null;
		this.lastMultipleOfKeyFrameInterval = -1;
		this.emittedEncoderPackets = 0;
		this.codedWidth = null;
		this.codedHeight = null;
		this.outputWidth = null;
		this.outputHeight = null;
		this.frameRateLastSample = null;
		this.frameRateLastTimestamp = null;
		this.frameRateLastEndTimestamp = null;
		this.preciseTimings = [];
		this.customEncoder = null;
		this.customEncoderCallSerializer = new CallSerializer();
		this.customEncoderQueueSize = 0;
		this.defaultEncodeOptions = {};
		this.alphaEncoder = null;
		this.splitter = null;
		this.splitterCreationFailed = false;
		this.alphaFrameQueue = [];
		/**
		* Encoders typically throw their errors "out of band", meaning asynchronously in some other execution context.
		* However, we want to surface these errors to the user within the normal control flow, so they don't go uncaught.
		* So, we keep track of the encoder error and throw it as soon as we get the chance.
		*/
		this.error = null;
		this.errorSet = false;
		this.lastMuxerPromise = Promise.resolve();
		this.closed = false;
	}
	async add(videoSample, shouldClose, encodeOptions) {
		const originalSample = videoSample;
		try {
			this.checkForEncoderError();
			this.source._ensureValidAdd();
			const config = this.encodingConfig;
			const sizeChangeBehavior = config.sizeChangeBehavior ?? "deny";
			let isSizeChange = false;
			if (this.codedWidth !== null && this.codedHeight !== null) {
				if (videoSample.codedWidth !== this.codedWidth || videoSample.codedHeight !== this.codedHeight) {
					isSizeChange = true;
					if (sizeChangeBehavior === "deny") throw new Error(`Video sample size must remain constant. Expected ${this.codedWidth}x${this.codedHeight}, got ${videoSample.codedWidth}x${videoSample.codedHeight}. To allow the sample size to change over time, set \`sizeChangeBehavior\` to a value other than 'deny' in the encoding options.`);
				}
			} else {
				this.codedWidth = videoSample.codedWidth;
				this.codedHeight = videoSample.codedHeight;
			}
			if (config.transform?.width !== void 0 || config.transform?.height !== void 0 || config.transform?.rotate !== void 0 || config.transform?.flip !== void 0 || config.transform?.crop !== void 0 || config.transform?.force === true || isSizeChange && sizeChangeBehavior !== "passThrough") {
				let targetWidth = config.transform?.width;
				let targetHeight = config.transform?.height;
				let appliedFit = config.transform?.fit ?? "fill";
				if (isSizeChange && sizeChangeBehavior !== "passThrough") {
					assert(this.outputWidth);
					assert(this.outputHeight);
					assert(sizeChangeBehavior !== "deny");
					targetWidth = this.outputWidth;
					targetHeight = this.outputHeight;
					appliedFit = sizeChangeBehavior;
				}
				const transformed = await videoSample.transform({
					width: targetWidth,
					height: targetHeight,
					roundDimensionsTo: 2,
					crop: config.transform?.crop,
					rotate: config.transform?.rotate,
					flip: config.transform?.flip,
					fit: appliedFit,
					alpha: config.alpha
				});
				if (this.outputWidth === null || this.outputHeight === null) {
					this.outputWidth = transformed.displayWidth;
					this.outputHeight = transformed.displayHeight;
				}
				if (shouldClose) videoSample.close();
				videoSample = transformed;
				shouldClose = true;
			} else if (this.outputWidth === null || this.outputHeight === null) {
				this.outputWidth = videoSample.codedWidth;
				this.outputHeight = videoSample.codedHeight;
			}
			const frameRate = config.transform?.frameRate;
			if (frameRate !== void 0) {
				const originalEndTimestamp = videoSample.timestamp + videoSample.duration;
				const alignedTimestamp = floorToDivisor(videoSample.timestamp, frameRate);
				if (this.frameRateLastSample !== null) {
					if (alignedTimestamp <= this.frameRateLastTimestamp) {
						this.frameRateLastSample.close();
						this.frameRateLastSample = videoSample.clone();
						this.frameRateLastEndTimestamp = originalEndTimestamp;
						return;
					} else await this.padFrameRate(alignedTimestamp, encodeOptions);
				}
				if (videoSample === originalSample) {
					videoSample = videoSample.clone();
					shouldClose = true;
				}
				videoSample.setTimestamp(alignedTimestamp);
				videoSample.setDuration(1 / frameRate);
				this.frameRateLastSample?.close();
				this.frameRateLastSample = videoSample.clone();
				this.frameRateLastTimestamp = alignedTimestamp;
				this.frameRateLastEndTimestamp = originalEndTimestamp;
			}
			await this.processAndEncode(videoSample, encodeOptions);
		} finally {
			if (shouldClose) videoSample.close();
		}
	}
	/**
	* Runs the process function (if any) and encodes the resulting samples.
	*/
	async processAndEncode(videoSample, encodeOptions) {
		const config = this.encodingConfig;
		let samplesToEncode;
		if (config.transform?.process) {
			let processed = config.transform.process(videoSample);
			if (isThenable(processed)) processed = await processed;
			if (processed === null) return;
			if (!Array.isArray(processed)) processed = [processed];
			const mappedSamples = [];
			try {
				for (const x of processed) if (x instanceof VideoSample) mappedSamples.push(x);
				else if (typeof VideoFrame !== "undefined" && x instanceof VideoFrame) mappedSamples.push(new VideoSample(x));
				else mappedSamples.push(new VideoSample(x, {
					timestamp: videoSample.timestamp,
					duration: videoSample.duration
				}));
			} catch (error) {
				for (const sample of mappedSamples) if (sample !== videoSample) sample.close();
				for (const x of processed) if (x instanceof VideoSample && x !== videoSample) x.close();
				else if (typeof VideoFrame !== "undefined" && x instanceof VideoFrame) x.close();
				throw error;
			}
			samplesToEncode = mappedSamples;
		} else samplesToEncode = [videoSample];
		try {
			for (const sampleToEncode of samplesToEncode) {
				if (!this.encoderInitialized) {
					if (!this.ensureEncoderPromise) this.ensureEncoder(sampleToEncode);
					if (!this.encoderInitialized) await this.ensureEncoderPromise;
				}
				assert(this.encoderInitialized);
				if (this.closed) break;
				if (this.encodersReclaimed) this.recreateWebCodecsEncoders();
				const keyFrameInterval = this.encodingConfig.keyFrameInterval ?? 2;
				const multipleOfKeyFrameInterval = Math.floor(sampleToEncode.timestamp / keyFrameInterval);
				const mergedEncodeOptions = {
					...this.defaultEncodeOptions,
					...sampleToEncode.encodeOptions,
					...encodeOptions
				};
				const finalEncodeOptions = {
					...mergedEncodeOptions,
					keyFrame: mergedEncodeOptions.keyFrame !== void 0 ? mergedEncodeOptions.keyFrame : keyFrameInterval === 0 || multipleOfKeyFrameInterval !== this.lastMultipleOfKeyFrameInterval
				};
				this.lastMultipleOfKeyFrameInterval = multipleOfKeyFrameInterval;
				this.encodingConfig.onEncodedSample?.(sampleToEncode);
				if (this.customEncoder) {
					this.customEncoderQueueSize++;
					const clonedSample = sampleToEncode.clone();
					const promise = this.customEncoderCallSerializer.call(() => this.customEncoder.encode(clonedSample, finalEncodeOptions)).catch((error) => this.setError(error)).finally(() => {
						this.customEncoderQueueSize--;
						clonedSample.close();
					});
					if (this.customEncoderQueueSize >= 4) await promise;
				} else {
					assert(this.encoder);
					const videoFrame = sampleToEncode.toVideoFrame();
					const preciseTimingIndex = binarySearchLessOrEqual(this.preciseTimings, videoFrame.timestamp, (x) => x.microsecondTimestamp);
					const existingEntry = preciseTimingIndex !== -1 ? this.preciseTimings[preciseTimingIndex] : null;
					if (existingEntry && existingEntry.microsecondTimestamp === videoFrame.timestamp) {
						if (existingEntry.timestamp !== sampleToEncode.timestamp) existingEntry.timestampIsValid = false;
						if (existingEntry.duration !== sampleToEncode.duration) existingEntry.durationIsValid = false;
					} else {
						this.preciseTimings.splice(preciseTimingIndex + 1, 0, {
							microsecondTimestamp: videoFrame.timestamp,
							timestamp: sampleToEncode.timestamp,
							duration: sampleToEncode.duration,
							timestampIsValid: true,
							durationIsValid: true
						});
						if (this.preciseTimings.length > 128) this.preciseTimings.shift();
					}
					if (!this.alphaEncoder) try {
						this.encoder.encode(videoFrame, finalEncodeOptions);
					} finally {
						videoFrame.close();
					}
					else if (!!videoFrame.format && !videoFrame.format.includes("A") || this.splitterCreationFailed) {
						this.alphaFrameQueue.push(null);
						try {
							this.encoder.encode(videoFrame, finalEncodeOptions);
						} finally {
							videoFrame.close();
						}
					} else {
						if (!this.splitter) this.splitter = new ColorAlphaSplitter();
						const { colorFrame, alphaFrame } = await this.splitter.split(videoFrame);
						this.alphaFrameQueue.push(alphaFrame);
						try {
							this.encoder.encode(colorFrame, finalEncodeOptions);
						} finally {
							colorFrame.close();
						}
					}
					if (this.encoder.encodeQueueSize >= 4) await new Promise((resolve) => this.encoder.addEventListener("dequeue", resolve, { once: true }));
				}
				await this.lastMuxerPromise;
			}
		} finally {
			for (const sample of samplesToEncode) if (sample !== videoSample) sample.close();
		}
	}
	/** Repeats the last frame rate sample to fill the gap up to the given timestamp. */
	async padFrameRate(until, encodeOptions) {
		const frameRate = this.encodingConfig.transform.frameRate;
		assert(this.frameRateLastSample);
		const frameDifference = Math.round((until - this.frameRateLastTimestamp) * frameRate);
		for (let i = 1; i < frameDifference; i++) {
			const env_1 = {
				stack: [],
				error: void 0,
				hasError: false
			};
			try {
				const sample = __addDisposableResource(env_1, this.frameRateLastSample.clone(), false);
				sample.setTimestamp(this.frameRateLastTimestamp + i / frameRate);
				sample.setDuration(1 / frameRate);
				await this.processAndEncode(sample, encodeOptions);
			} catch (e_1) {
				env_1.error = e_1;
				env_1.hasError = true;
			} finally {
				__disposeResources(env_1);
			}
		}
	}
	ensureEncoder(videoSample) {
		this.ensureEncoderPromise = (async () => {
			const quality = resolveQuality(this.encodingConfig.quality, this.encodingConfig.bitrate);
			assert(quality !== void 0);
			const candidates = buildVideoEncoderConfigs({
				...this.encodingConfig,
				quality,
				width: videoSample.codedWidth,
				height: videoSample.codedHeight,
				squarePixelWidth: videoSample.squarePixelWidth,
				squarePixelHeight: videoSample.squarePixelHeight,
				framerate: this.source._connectedTrack?.metadata.frameRate
			});
			let selected = null;
			let MatchingCustomEncoder;
			for (const candidate of candidates) {
				const candidateConfig = candidate.config;
				this.encodingConfig.onEncoderConfig?.(candidateConfig);
				MatchingCustomEncoder = customVideoEncoders.find((x) => x.supports(this.encodingConfig.codec, candidateConfig));
				if (MatchingCustomEncoder) {
					selected = candidate;
					break;
				}
				if (typeof VideoEncoder === "undefined") continue;
				candidateConfig.alpha = "discard";
				if (this.encodingConfig.alpha === "keep") candidateConfig.latencyMode = "quality";
				if ((candidateConfig.width % 2 === 1 || candidateConfig.height % 2 === 1) && (this.encodingConfig.codec === "avc" || this.encodingConfig.codec === "hevc")) throw new Error(`The dimensions ${candidateConfig.width}x${candidateConfig.height} are not supported for codec '${this.encodingConfig.codec}'; both width and height must be even numbers. Make sure to round your dimensions to the nearest even number.`);
				try {
					if ((await VideoEncoder.isConfigSupported(candidateConfig)).supported) {
						selected = candidate;
						break;
					}
				} catch {}
			}
			if (!selected) {
				if (typeof VideoEncoder === "undefined") throw new Error(missingWebCodecsClassMessage("VideoEncoder"));
				const firstConfig = candidates[0].config;
				const rateControls = candidates.map(({ config, quantizer }) => quantizer !== null ? `quantizer ${quantizer}` : `${config.bitrate} bps`);
				throw new Error(`This specific encoder configuration (${firstConfig.codec}, ${rateControls.join(" / ")}, ${firstConfig.width}x${firstConfig.height}, hardware acceleration: ${firstConfig.hardwareAcceleration ?? "no-preference"}) is not supported in this environment. Consider using another codec or changing your video parameters.`);
			}
			const encoderConfig = selected.config;
			if (selected.quantizer !== null) this.defaultEncodeOptions = buildQuantizerEncodeOptions(this.encodingConfig.codec, selected.quantizer);
			else this.source._nominalBitrate = encoderConfig.bitrate ?? null;
			if (MatchingCustomEncoder) {
				this.customEncoder = new MatchingCustomEncoder();
				this.customEncoder.codec = this.encodingConfig.codec;
				this.customEncoder.config = encoderConfig;
				this.customEncoder.onPacket = (packet, meta) => {
					if (!(packet instanceof EncodedPacket)) throw new TypeError("The first argument passed to onPacket must be an EncodedPacket.");
					if (meta !== void 0 && (!meta || typeof meta !== "object")) throw new TypeError("The second argument passed to onPacket must be an object or undefined.");
					maybeEnsureIsKeyPacket(this.source._connectedTrack, packet);
					this.encodingConfig.onEncodedPacket?.(packet, meta);
					this.lastMuxerPromise = this.muxer.addEncodedVideoPacket(this.source._connectedTrack, packet, meta).catch((error) => {
						this.setError(error);
					});
				};
				this.customEncoder.onError = (error) => {
					this.setError(error);
				};
				await this.customEncoder.init();
			} else {
				this.encoderConfig = encoderConfig;
				this.createWebCodecsEncoders();
			}
			assert(this.source._connectedTrack);
			this.muxer = this.source._connectedTrack.output._muxer;
			this.encoderInitialized = true;
		})();
	}
	createWebCodecsEncoders() {
		const encoderConfig = this.encoderConfig;
		assert(encoderConfig);
		/** Queue of color chunks waiting for their alpha counterpart. */
		const colorChunkQueue = [];
		/** Each value is the number of encoded alpha chunks at which a null alpha chunk should be added. */
		const nullAlphaChunkQueue = [];
		let encodedAlphaChunkCount = 0;
		let alphaEncoderQueue = 0;
		const handleError = (error, stack) => {
			if (isCodecReclaimedError(error)) {
				this.encodersReclaimed = true;
				return;
			}
			error.stack = stack;
			this.setError(error);
		};
		const stack = (/* @__PURE__ */ new Error("Encoding error")).stack;
		this.encoder = new VideoEncoder({
			output: (chunk, meta) => {
				if (!this.alphaEncoder) {
					this.addPacket(chunk, null, meta);
					return;
				}
				const alphaFrame = this.alphaFrameQueue.shift();
				assert(alphaFrame !== void 0);
				if (alphaFrame) {
					this.alphaEncoder.encode(alphaFrame, {
						...this.defaultEncodeOptions,
						keyFrame: chunk.type === "key"
					});
					alphaEncoderQueue++;
					alphaFrame.close();
					colorChunkQueue.push({
						chunk,
						meta
					});
				} else if (alphaEncoderQueue === 0) this.addPacket(chunk, null, meta);
				else {
					nullAlphaChunkQueue.push(encodedAlphaChunkCount + alphaEncoderQueue);
					colorChunkQueue.push({
						chunk,
						meta
					});
				}
			},
			error: (error) => handleError(error, stack)
		});
		this.encoder.configure(encoderConfig);
		if (this.encodingConfig.alpha === "keep") {
			const stack = (/* @__PURE__ */ new Error("Encoding error")).stack;
			this.alphaEncoder = new VideoEncoder({
				output: (chunk, meta) => {
					alphaEncoderQueue--;
					const colorChunk = colorChunkQueue.shift();
					assert(colorChunk !== void 0);
					this.addPacket(colorChunk.chunk, chunk, colorChunk.meta);
					encodedAlphaChunkCount++;
					while (nullAlphaChunkQueue.length > 0 && nullAlphaChunkQueue[0] === encodedAlphaChunkCount) {
						nullAlphaChunkQueue.shift();
						const colorChunk = colorChunkQueue.shift();
						assert(colorChunk !== void 0);
						this.addPacket(colorChunk.chunk, null, colorChunk.meta);
					}
				},
				error: (error) => handleError(error, stack)
			});
			this.alphaEncoder.configure(encoderConfig);
		}
	}
	addPacket(colorChunk, alphaChunk, meta) {
		const sideData = {};
		if (alphaChunk) {
			const alphaData = new Uint8Array(alphaChunk.byteLength);
			alphaChunk.copyTo(alphaData);
			sideData.alpha = alphaData;
		}
		let packet = EncodedPacket.fromEncodedChunk(colorChunk, sideData);
		const encoderConfig = this.encoderConfig;
		assert(encoderConfig);
		if (meta?.decoderConfig) meta.decoderConfig.codec = extractVideoCodecString({
			width: encoderConfig.width,
			height: encoderConfig.height,
			codec: this.encodingConfig.codec,
			codecDescription: meta.decoderConfig.description ? toUint8Array(meta.decoderConfig.description) : null,
			colorSpace: meta.decoderConfig.colorSpace ?? null,
			avcType: encoderConfig.codec.includes("avc1.") ? 1 : encoderConfig.codec.includes("avc3.") ? 3 : null,
			avcCodecInfo: this.encodingConfig.codec === "avc" && !meta.decoderConfig.description ? extractAvcDecoderConfigurationRecord(packet.data) : null,
			hevcCodecInfo: this.encodingConfig.codec === "hevc" && !meta.decoderConfig.description ? extractHevcDecoderConfigurationRecord(packet.data) : null,
			vp9CodecInfo: this.encodingConfig.codec === "vp9" ? extractVp9CodecInfoFromPacket(packet.data) : null,
			av1CodecInfo: this.encodingConfig.codec === "av1" ? extractAv1CodecInfoFromPacket(packet.data) : null,
			proresFormat: null
		});
		const preciseTimingIndex = binarySearchLessOrEqual(this.preciseTimings, colorChunk.timestamp, (x) => x.microsecondTimestamp);
		const entry = preciseTimingIndex !== -1 ? this.preciseTimings[preciseTimingIndex] : null;
		let actualType = null;
		if (this.emittedEncoderPackets === 0 && packet.type === "delta" && meta?.decoderConfig) actualType = determineVideoPacketType(this.encodingConfig.codec, meta.decoderConfig, packet.data);
		if (entry && entry.microsecondTimestamp === colorChunk.timestamp || actualType !== null) packet = packet.clone({
			timestamp: entry?.timestampIsValid ? entry.timestamp : void 0,
			duration: entry?.durationIsValid ? entry.duration : void 0,
			type: actualType ?? void 0
		});
		maybeEnsureIsKeyPacket(this.source._connectedTrack, packet);
		this.encodingConfig.onEncodedPacket?.(packet, meta);
		this.lastMuxerPromise = this.muxer.addEncodedVideoPacket(this.source._connectedTrack, packet, meta).catch((error) => {
			this.setError(error);
		});
		this.emittedEncoderPackets++;
	}
	recreateWebCodecsEncoders() {
		assert(this.encoder);
		if (this.encoder.state !== "closed") this.encoder.close();
		if (this.alphaEncoder && this.alphaEncoder.state !== "closed") this.alphaEncoder.close();
		this.alphaFrameQueue.forEach((x) => x?.close());
		this.alphaFrameQueue.length = 0;
		this.encodersReclaimed = false;
		this.lastMultipleOfKeyFrameInterval = -1;
		this.createWebCodecsEncoders();
	}
	async flushAndClose(forceClose) {
		try {
			if (!forceClose) {
				this.checkForEncoderError();
				if (this.frameRateLastSample) {
					const frameRate = this.encodingConfig.transform.frameRate;
					const alignedEnd = floorToDivisor(this.frameRateLastEndTimestamp, frameRate);
					await this.padFrameRate(alignedEnd);
				}
			}
			this.closed = true;
			if (!forceClose) {
				if (this.customEncoder) this.customEncoderCallSerializer.call(() => this.customEncoder.flush());
				else if (this.encoder && !this.encodersReclaimed) {
					await this.encoder.flush();
					await this.alphaEncoder?.flush();
					await wait(25);
				}
			}
		} finally {
			this.closed = true;
			this.frameRateLastSample?.close();
			this.frameRateLastSample = null;
			if (this.customEncoder) await this.customEncoderCallSerializer.call(() => this.customEncoder.close()).catch((error) => this.setError(error));
			else if (this.encoder) {
				if (this.encoder.state !== "closed") this.encoder.close();
				if (this.alphaEncoder && this.alphaEncoder.state !== "closed") this.alphaEncoder.close();
				this.alphaFrameQueue.forEach((x) => x?.close());
				this.alphaFrameQueue.length = 0;
				this.splitter?.close();
			}
		}
		if (!forceClose) this.checkForEncoderError();
	}
	getQueueSize() {
		if (this.customEncoder) return this.customEncoderQueueSize;
		else return this.encoder?.encodeQueueSize ?? 0;
	}
	checkForEncoderError() {
		if (this.errorSet) throw this.error;
	}
};
var splitterWorkerUrl = null;
/** Utility class for splitting a composite frame into separate color and alpha parts on the CPU in a worker. */
var ColorAlphaSplitter = class {
	constructor() {
		this.worker = null;
		this.pendingRequests = /* @__PURE__ */ new Map();
		this.nextRequestId = 0;
	}
	split(sourceFrame) {
		if (!this.worker) {
			if (!splitterWorkerUrl) {
				const blob = new Blob([`(${colorAlphaSplitterWorkerCode.toString()})()`], { type: "application/javascript" });
				splitterWorkerUrl = URL.createObjectURL(blob);
			}
			this.worker = new Worker(splitterWorkerUrl);
			this.worker.addEventListener("message", (event) => {
				const data = event.data;
				const pending = this.pendingRequests.get(data.id);
				if (!pending) return;
				this.pendingRequests.delete(data.id);
				if ("error" in data) pending.reject(new Error(data.error));
				else pending.resolve({
					colorFrame: data.colorFrame,
					alphaFrame: data.alphaFrame
				});
			});
			this.worker.addEventListener("error", (event) => {
				const error = new Error(event.message || "Color/alpha splitter worker error.");
				for (const pending of this.pendingRequests.values()) pending.reject(error);
				this.pendingRequests.clear();
			});
		}
		const id = this.nextRequestId++;
		const pending = promiseWithResolvers();
		this.pendingRequests.set(id, pending);
		this.worker.postMessage({
			id,
			sourceFrame
		}, { transfer: [sourceFrame] });
		return pending.promise;
	}
	close() {
		this.worker?.terminate();
		this.worker = null;
		const error = /* @__PURE__ */ new Error("Color/alpha splitter closed.");
		for (const pending of this.pendingRequests.values()) pending.reject(error);
		this.pendingRequests.clear();
	}
};
var colorAlphaSplitterWorkerCode = () => {
	let cpuSourceBuffer = null;
	let chain = Promise.resolve();
	self.addEventListener("message", (event) => {
		const { id, sourceFrame } = event.data;
		chain = chain.then(async () => {
			try {
				const { colorFrame, alphaFrame } = await split(sourceFrame);
				self.postMessage({
					id,
					colorFrame,
					alphaFrame
				}, { transfer: [colorFrame, alphaFrame] });
			} catch (error) {
				self.postMessage({
					id,
					error: error.message
				});
			} finally {
				sourceFrame.close();
			}
		});
	});
	const split = async (sourceFrame) => {
		const format = sourceFrame.format;
		if (!format) throw new Error("CPU color/alpha splitting requires a known VideoFrame format.");
		const sourceSize = sourceFrame.allocationSize();
		if (!cpuSourceBuffer || cpuSourceBuffer.byteLength !== sourceSize) cpuSourceBuffer = new Uint8Array(sourceSize);
		await sourceFrame.copyTo(cpuSourceBuffer);
		if (format === "RGBA" || format === "BGRA") return splitInterleavedRgba(cpuSourceBuffer, format, sourceFrame);
		else if (format === "I420A" || format === "I420AP10" || format === "I420AP12" || format === "I422A" || format === "I422AP10" || format === "I422AP12" || format === "I444A" || format === "I444AP10" || format === "I444AP12") return splitPlanarYuvA(cpuSourceBuffer, format, sourceFrame);
		throw new Error(`CPU color/alpha splitting does not support format '${format}'.`);
	};
	const splitInterleavedRgba = (source, format, sourceFrame) => {
		const width = sourceFrame.visibleRect?.width ?? sourceFrame.codedWidth;
		const height = sourceFrame.visibleRect?.height ?? sourceFrame.codedHeight;
		const pixelCount = width * height;
		const alphaSize = pixelCount + Math.ceil(width / 2) * Math.ceil(height / 2) * 2;
		const alphaBuffer = new Uint8Array(alphaSize);
		for (let i = 0, j = 3; i < pixelCount; i++, j += 4) alphaBuffer[i] = source[j];
		alphaBuffer.fill(128, pixelCount);
		const colorFrame = new VideoFrame(source, {
			format: format === "RGBA" ? "RGBX" : "BGRX",
			codedWidth: width,
			codedHeight: height,
			timestamp: sourceFrame.timestamp,
			duration: sourceFrame.duration ?? void 0
		});
		const alphaInit = {
			format: "I420",
			codedWidth: width,
			codedHeight: height,
			timestamp: sourceFrame.timestamp,
			duration: sourceFrame.duration ?? void 0,
			colorSpace: {
				fullRange: true,
				matrix: "bt709",
				primaries: "bt709",
				transfer: "bt709"
			},
			transfer: [alphaBuffer.buffer]
		};
		return {
			colorFrame,
			alphaFrame: new VideoFrame(alphaBuffer, alphaInit)
		};
	};
	const splitPlanarYuvA = (source, format, sourceFrame) => {
		const width = sourceFrame.visibleRect?.width ?? sourceFrame.codedWidth;
		const height = sourceFrame.visibleRect?.height ?? sourceFrame.codedHeight;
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
		const colorBytes = yBytes + uvBytes * 2;
		const colorFormat = format.replace("A", "");
		const alphaUvSamples = Math.ceil(width / 2) * Math.ceil(height / 2);
		const alphaSize = aBytes + 2 * (alphaUvSamples * bytesPerSample);
		const alphaBuffer = new Uint8Array(alphaSize);
		const aPlaneStart = colorBytes;
		alphaBuffer.set(source.subarray(aPlaneStart, aPlaneStart + aBytes), 0);
		const uvOffset = aBytes;
		const neutralChroma = is10 ? 512 : is12 ? 2048 : 128;
		if (bytesPerSample === 1) alphaBuffer.fill(neutralChroma, uvOffset);
		else new Uint16Array(alphaBuffer.buffer, uvOffset, 2 * alphaUvSamples).fill(neutralChroma);
		const alphaFormat = is10 ? "I420P10" : is12 ? "I420P12" : "I420";
		const colorFrame = new VideoFrame(source.subarray(0, colorBytes), {
			format: colorFormat,
			codedWidth: width,
			codedHeight: height,
			timestamp: sourceFrame.timestamp,
			duration: sourceFrame.duration ?? void 0
		});
		const alphaInit = {
			format: alphaFormat,
			codedWidth: width,
			codedHeight: height,
			timestamp: sourceFrame.timestamp,
			duration: sourceFrame.duration ?? void 0,
			colorSpace: {
				fullRange: true,
				matrix: "bt709",
				primaries: "bt709",
				transfer: "bt709"
			},
			transfer: [alphaBuffer.buffer]
		};
		return {
			colorFrame,
			alphaFrame: new VideoFrame(alphaBuffer, alphaInit)
		};
	};
};
/**
* This source can be used to add video frames to the output track from a fixed canvas element. Since canvases are often
* used for rendering, this source provides a convenient wrapper around {@link VideoSampleSource}.
* @group Media sources
* @public
*/
var CanvasSource = class extends VideoSource {
	/**
	* Creates a new {@link CanvasSource} from a canvas element or `OffscreenCanvas` whose samples are encoded
	* according to the specified {@link VideoEncodingConfig}.
	*/
	constructor(canvas, encodingConfig) {
		if (!(typeof HTMLCanvasElement !== "undefined" && canvas instanceof HTMLCanvasElement) && !(typeof OffscreenCanvas !== "undefined" && canvas instanceof OffscreenCanvas)) throw new TypeError("canvas must be an HTMLCanvasElement or OffscreenCanvas.");
		validateVideoEncodingConfig(encodingConfig);
		super(encodingConfig.codec);
		this._encoder = new VideoEncoderWrapper(this, encodingConfig);
		this._canvas = canvas;
	}
	/**
	* Captures the current canvas state as a video sample (frame), encodes it and adds it to the output.
	*
	* @param timestamp - The timestamp of the sample, in seconds.
	* @param duration - The duration of the sample, in seconds.
	*
	* @returns A Promise that resolves once the output is ready to receive more samples. You should await this Promise
	* to respect writer and encoder backpressure.
	*/
	add(timestamp, duration = 0, encodeOptions) {
		if (!Number.isFinite(timestamp)) throw new TypeError("timestamp must be a finite number.");
		if (!Number.isFinite(duration) || duration < 0) throw new TypeError("duration must be a non-negative number.");
		const sample = new VideoSample(this._canvas, {
			timestamp,
			duration
		});
		return this._encoder.add(sample, true, encodeOptions);
	}
	/** @internal */
	_flushAndClose(forceClose) {
		return this._encoder.flushAndClose(forceClose);
	}
};
/**
* Base class for audio sources - sources for audio tracks.
* @group Media sources
* @public
*/
var AudioSource = class extends MediaSource {
	/** Internal constructor. */
	constructor(codec) {
		super();
		if (!AUDIO_CODECS.includes(codec)) throw new TypeError(`Invalid audio codec '${codec}'. Must be one of: ${AUDIO_CODECS.join(", ")}.`);
		this._codec = codec;
	}
};
var AudioEncoderWrapper = class {
	setError(error) {
		if (!this.errorSet) {
			this.error = error;
			this.errorSet = true;
		}
	}
	constructor(source, encodingConfig) {
		this.source = source;
		this.encodingConfig = encodingConfig;
		this.ensureEncoderPromise = null;
		this.encoderInitialized = false;
		this.encoder = null;
		this.muxer = null;
		this.lastNumberOfChannels = null;
		this.lastSampleRate = null;
		this.isPcmEncoder = false;
		this.outputSampleSize = null;
		this.writeOutputValue = null;
		this.customEncoder = null;
		this.customEncoderCallSerializer = new CallSerializer();
		this.customEncoderQueueSize = 0;
		this.lastEndSampleIndex = null;
		this.resampler = null;
		/**
		* Encoders typically throw their errors "out of band", meaning asynchronously in some other execution context.
		* However, we want to surface these errors to the user within the normal control flow, so they don't go uncaught.
		* So, we keep track of the encoder error and throw it as soon as we get the chance.
		*/
		this.error = null;
		this.errorSet = false;
		this.lastMuxerPromise = Promise.resolve();
		this.closed = false;
	}
	async add(audioSample, shouldClose) {
		try {
			this.checkForEncoderError();
			this.source._ensureValidAdd();
			if (this.lastNumberOfChannels !== null && this.lastSampleRate !== null) {
				if (audioSample.numberOfChannels !== this.lastNumberOfChannels || audioSample.sampleRate !== this.lastSampleRate) throw new Error(`Audio parameters must remain constant. Expected ${this.lastNumberOfChannels} channels at ${this.lastSampleRate} Hz, got ${audioSample.numberOfChannels} channels at ${audioSample.sampleRate} Hz.`);
			} else {
				this.lastNumberOfChannels = audioSample.numberOfChannels;
				this.lastSampleRate = audioSample.sampleRate;
			}
			const config = this.encodingConfig;
			if (config.transform?.numberOfChannels !== void 0 || config.transform?.sampleRate !== void 0) {
				if (!this.resampler) this.resampler = new AudioResampler({
					targetNumberOfChannels: config.transform.numberOfChannels ?? audioSample.numberOfChannels,
					targetSampleRate: config.transform.sampleRate ?? audioSample.sampleRate,
					onSample: async (sample) => {
						await this.processAndEncode(sample, true);
					}
				});
				await this.resampler.add(audioSample);
			} else await this.processAndEncode(audioSample, shouldClose);
		} finally {
			if (shouldClose) audioSample.close();
		}
	}
	/**
	* Runs the process function (if any) and encodes the resulting samples.
	*/
	async processAndEncode(audioSample, shouldClose) {
		const config = this.encodingConfig;
		if (config.transform?.sampleFormat !== void 0 && toInterleavedAudioFormat(audioSample.format) !== config.transform.sampleFormat) {
			const newSample = audioSampleToInterleavedFormat(audioSample, config.transform.sampleFormat);
			if (shouldClose) audioSample.close();
			audioSample = newSample;
			shouldClose = true;
		}
		if (config.transform?.process) try {
			let processed = config.transform.process(audioSample);
			if (isThenable(processed)) processed = await processed;
			if (processed === null) return;
			if (!Array.isArray(processed)) processed = [processed];
			try {
				for (const sample of processed) if (!(sample instanceof AudioSample)) throw new TypeError("The audio process function must return an AudioSample, null, or an array of AudioSamples.");
				for (const sample of processed) await this.encodeSample(sample, true);
			} finally {
				for (const sample of processed) if (sample instanceof AudioSample) sample.close();
			}
		} finally {
			if (shouldClose) audioSample.close();
		}
		else await this.encodeSample(audioSample, shouldClose);
	}
	/**
	* Encodes a single audio sample, handling encoder init, gap padding, and backpressure.
	*/
	async encodeSample(audioSample, shouldClose) {
		try {
			if (!this.encoderInitialized) {
				if (!this.ensureEncoderPromise) this.ensureEncoder(audioSample);
				if (!this.encoderInitialized) await this.ensureEncoderPromise;
			}
			assert(this.encoderInitialized);
			if (this.closed) return;
			{
				const startSampleIndex = Math.round(audioSample.timestamp * audioSample.sampleRate);
				const endSampleIndex = Math.round((audioSample.timestamp + audioSample.duration) * audioSample.sampleRate);
				if (this.lastEndSampleIndex === null) this.lastEndSampleIndex = endSampleIndex;
				else {
					const sampleDiff = startSampleIndex - this.lastEndSampleIndex;
					if (sampleDiff >= 64) {
						const fillSample = new AudioSample({
							data: new Float32Array(sampleDiff * audioSample.numberOfChannels),
							format: "f32-planar",
							sampleRate: audioSample.sampleRate,
							numberOfChannels: audioSample.numberOfChannels,
							numberOfFrames: sampleDiff,
							timestamp: this.lastEndSampleIndex / audioSample.sampleRate
						});
						await this.encodeSample(fillSample, true);
					}
					this.lastEndSampleIndex += audioSample.numberOfFrames;
				}
			}
			this.encodingConfig.onEncodedSample?.(audioSample);
			if (this.customEncoder) {
				this.customEncoderQueueSize++;
				const clonedSample = audioSample.clone();
				const promise = this.customEncoderCallSerializer.call(() => this.customEncoder.encode(clonedSample)).catch((error) => this.setError(error)).finally(() => {
					this.customEncoderQueueSize--;
					clonedSample.close();
				});
				if (this.customEncoderQueueSize >= 4) await promise;
				await this.lastMuxerPromise;
			} else if (this.isPcmEncoder) await this.doPcmEncoding(audioSample, shouldClose);
			else {
				assert(this.encoder);
				const audioData = audioSample.toAudioData();
				this.encoder.encode(audioData);
				audioData.close();
				if (shouldClose) audioSample.close();
				if (this.encoder.encodeQueueSize >= 4) await new Promise((resolve) => this.encoder.addEventListener("dequeue", resolve, { once: true }));
				await this.lastMuxerPromise;
			}
		} finally {
			if (shouldClose) audioSample.close();
		}
	}
	async doPcmEncoding(audioSample, shouldClose) {
		assert(this.outputSampleSize);
		assert(this.writeOutputValue);
		const { numberOfChannels, numberOfFrames, sampleRate, timestamp } = audioSample;
		const CHUNK_SIZE = 2048;
		const outputs = [];
		for (let frame = 0; frame < numberOfFrames; frame += CHUNK_SIZE) {
			const frameCount = Math.min(CHUNK_SIZE, audioSample.numberOfFrames - frame);
			const outputSize = frameCount * numberOfChannels * this.outputSampleSize;
			const outputBuffer = new ArrayBuffer(outputSize);
			const outputView = new DataView(outputBuffer);
			outputs.push({
				frameCount,
				view: outputView
			});
		}
		const isS32 = audioSample.format === "s32" || audioSample.format === "s32-planar";
		const readFormat = isS32 ? "s32-planar" : "f32-planar";
		const scale = isS32 ? 1 / 2147483648 : 1;
		const allocationSize = audioSample.allocationSize({
			planeIndex: 0,
			format: readFormat
		});
		const values = isS32 ? new Int32Array(allocationSize / 4) : new Float32Array(allocationSize / 4);
		for (let i = 0; i < numberOfChannels; i++) {
			audioSample.copyTo(values, {
				planeIndex: i,
				format: readFormat
			});
			for (let j = 0; j < outputs.length; j++) {
				const { frameCount, view } = outputs[j];
				for (let k = 0; k < frameCount; k++) this.writeOutputValue(view, (k * numberOfChannels + i) * this.outputSampleSize, values[j * CHUNK_SIZE + k] * scale);
			}
		}
		if (shouldClose) audioSample.close();
		const meta = { decoderConfig: {
			codec: this.encodingConfig.codec,
			numberOfChannels,
			sampleRate
		} };
		for (let i = 0; i < outputs.length; i++) {
			const { frameCount, view } = outputs[i];
			const outputBuffer = view.buffer;
			const startFrame = i * CHUNK_SIZE;
			const packet = new EncodedPacket(new Uint8Array(outputBuffer), "key", timestamp + startFrame / sampleRate, frameCount / sampleRate);
			this.encodingConfig.onEncodedPacket?.(packet, meta);
			await this.muxer.addEncodedAudioPacket(this.source._connectedTrack, packet, meta);
		}
	}
	ensureEncoder(audioSample) {
		this.ensureEncoderPromise = (async () => {
			const { numberOfChannels, sampleRate } = audioSample;
			const quality = resolveQuality(this.encodingConfig.quality, this.encodingConfig.bitrate);
			const encoderConfig = buildAudioEncoderConfig({
				numberOfChannels,
				sampleRate,
				...this.encodingConfig,
				quality
			});
			this.encodingConfig.onEncoderConfig?.(encoderConfig);
			this.source._nominalBitrate = encoderConfig.bitrate ?? null;
			const MatchingCustomEncoder = customAudioEncoders.find((x) => x.supports(this.encodingConfig.codec, encoderConfig));
			if (MatchingCustomEncoder) {
				this.customEncoder = new MatchingCustomEncoder();
				this.customEncoder.codec = this.encodingConfig.codec;
				this.customEncoder.config = encoderConfig;
				this.customEncoder.onPacket = (packet, meta) => {
					if (!(packet instanceof EncodedPacket)) throw new TypeError("The first argument passed to onPacket must be an EncodedPacket.");
					if (meta !== void 0 && (!meta || typeof meta !== "object")) throw new TypeError("The second argument passed to onPacket must be an object or undefined.");
					this.encodingConfig.onEncodedPacket?.(packet, meta);
					this.lastMuxerPromise = this.muxer.addEncodedAudioPacket(this.source._connectedTrack, packet, meta).catch((error) => {
						this.setError(error);
					});
				};
				this.customEncoder.onError = (error) => {
					this.setError(error);
				};
				await this.customEncoder.init();
			} else if (PCM_AUDIO_CODECS.includes(this.encodingConfig.codec)) this.initPcmEncoder();
			else {
				if (typeof AudioEncoder === "undefined") throw new Error(missingWebCodecsClassMessage("AudioEncoder"));
				let supported;
				try {
					supported = (await AudioEncoder.isConfigSupported(encoderConfig)).supported ?? false;
				} catch {
					supported = false;
				}
				if (!supported) throw new Error(`This specific encoder configuration (${encoderConfig.codec}, ${encoderConfig.bitrate} bps, ${encoderConfig.numberOfChannels} channels, ${encoderConfig.sampleRate} Hz) is not supported in this environment. Consider using another codec or changing your audio parameters.`);
				const stack = (/* @__PURE__ */ new Error("Encoding error")).stack;
				this.encoder = new AudioEncoder({
					output: (chunk, meta) => {
						if (this.encodingConfig.codec === "aac" && meta?.decoderConfig) {
							let needsDescriptionOverwrite = false;
							if (!meta.decoderConfig.description || meta.decoderConfig.description.byteLength < 2) needsDescriptionOverwrite = true;
							else needsDescriptionOverwrite = parseAacAudioSpecificConfig(toUint8Array(meta.decoderConfig.description)).objectType === 0;
							if (needsDescriptionOverwrite) {
								const objectType = Number(last(encoderConfig.codec.split(".")));
								meta.decoderConfig.description = buildAacAudioSpecificConfig({
									objectType,
									outputNumberOfChannels: meta.decoderConfig.numberOfChannels,
									outputSampleRate: meta.decoderConfig.sampleRate
								});
							}
						}
						let packet = EncodedPacket.fromEncodedChunk(chunk);
						packet = packet.clone({
							timestamp: roundToDivisor(packet.timestamp, encoderConfig.sampleRate),
							duration: chunk.duration != null ? roundToDivisor(packet.duration, encoderConfig.sampleRate) : void 0
						});
						this.encodingConfig.onEncodedPacket?.(packet, meta);
						this.lastMuxerPromise = this.muxer.addEncodedAudioPacket(this.source._connectedTrack, packet, meta).catch((error) => {
							this.setError(error);
						});
					},
					error: (error) => {
						error.stack = stack;
						this.setError(error);
					}
				});
				this.encoder.configure(encoderConfig);
			}
			assert(this.source._connectedTrack);
			this.muxer = this.source._connectedTrack.output._muxer;
			this.encoderInitialized = true;
		})();
	}
	initPcmEncoder() {
		this.isPcmEncoder = true;
		const codec = this.encodingConfig.codec;
		const { dataType, sampleSize, littleEndian } = parsePcmCodec(codec);
		this.outputSampleSize = sampleSize;
		switch (sampleSize) {
			case 1:
				if (dataType === "unsigned") this.writeOutputValue = (view, byteOffset, value) => view.setUint8(byteOffset, clamp(Math.round(value * 128) + 128, 0, 255));
				else if (dataType === "signed") this.writeOutputValue = (view, byteOffset, value) => {
					view.setInt8(byteOffset, clamp(Math.round(value * 128), -128, 127));
				};
				else if (dataType === "ulaw") this.writeOutputValue = (view, byteOffset, value) => {
					const int16 = clamp(Math.round(value * 32768), -32768, 32767);
					view.setUint8(byteOffset, toUlaw(int16));
				};
				else if (dataType === "alaw") this.writeOutputValue = (view, byteOffset, value) => {
					const int16 = clamp(Math.round(value * 32768), -32768, 32767);
					view.setUint8(byteOffset, toAlaw(int16));
				};
				else assert(false);
				break;
			case 2:
				if (dataType === "unsigned") this.writeOutputValue = (view, byteOffset, value) => view.setUint16(byteOffset, clamp(Math.round(value * 32768) + 32768, 0, 65535), littleEndian);
				else if (dataType === "signed") this.writeOutputValue = (view, byteOffset, value) => view.setInt16(byteOffset, clamp(Math.round(value * 32768), -32768, 32767), littleEndian);
				else assert(false);
				break;
			case 3:
				if (dataType === "unsigned") this.writeOutputValue = (view, byteOffset, value) => setUint24(view, byteOffset, clamp(Math.round(value * 8388608) + 8388608, 0, 16777215), littleEndian);
				else if (dataType === "signed") this.writeOutputValue = (view, byteOffset, value) => setInt24(view, byteOffset, clamp(Math.round(value * 8388608), -8388608, 8388607), littleEndian);
				else assert(false);
				break;
			case 4:
				if (dataType === "unsigned") this.writeOutputValue = (view, byteOffset, value) => view.setUint32(byteOffset, clamp(Math.round(value * 2147483648) + 2147483648, 0, 4294967295), littleEndian);
				else if (dataType === "signed") this.writeOutputValue = (view, byteOffset, value) => view.setInt32(byteOffset, clamp(Math.round(value * 2147483648), -2147483648, 2147483647), littleEndian);
				else if (dataType === "float") this.writeOutputValue = (view, byteOffset, value) => view.setFloat32(byteOffset, value, littleEndian);
				else assert(false);
				break;
			case 8:
				if (dataType === "float") this.writeOutputValue = (view, byteOffset, value) => view.setFloat64(byteOffset, value, littleEndian);
				else assert(false);
				break;
			default:
				assertNever(sampleSize);
				assert(false);
		}
	}
	async flushAndClose(forceClose) {
		try {
			if (!forceClose) {
				this.checkForEncoderError();
				if (this.resampler) await this.resampler.finalize();
			}
			this.closed = true;
			if (!forceClose) {
				if (this.customEncoder) this.customEncoderCallSerializer.call(() => this.customEncoder.flush());
				else if (this.encoder) await this.encoder.flush();
			}
		} finally {
			this.closed = true;
			this.resampler = null;
			if (this.customEncoder) await this.customEncoderCallSerializer.call(() => this.customEncoder.close()).catch((error) => this.setError(error));
			else if (this.encoder && this.encoder.state !== "closed") this.encoder.close();
		}
		if (!forceClose) this.checkForEncoderError();
	}
	getQueueSize() {
		if (this.customEncoder) return this.customEncoderQueueSize;
		else if (this.isPcmEncoder) return 0;
		else return this.encoder?.encodeQueueSize ?? 0;
	}
	checkForEncoderError() {
		if (this.errorSet) throw this.error;
	}
};
/**
* This source can be used to add audio data from an AudioBuffer to the output track. This is useful when working with
* the Web Audio API.
* @group Media sources
* @public
*/
var AudioBufferSource = class extends AudioSource {
	/**
	* Creates a new {@link AudioBufferSource} whose `AudioBuffer` instances are encoded according to the specified
	* {@link AudioEncodingConfig} and {@link AudioBufferSourceOptions}.
	*/
	constructor(encodingConfig, options = {}) {
		validateAudioEncodingConfig(encodingConfig);
		if (typeof options !== "object" || !options) throw new TypeError("options must be an object.");
		if (options.startTimestamp !== void 0 && !Number.isFinite(options.startTimestamp)) throw new TypeError("options.startTimestamp, when provided, must be a finite number.");
		super(encodingConfig.codec);
		this._encoder = new AudioEncoderWrapper(this, encodingConfig);
		this._accumulatedTime = options.startTimestamp ?? 0;
	}
	/**
	* Converts an AudioBuffer to audio samples, encodes them and adds them to the output. The first `AudioBuffer` will
	* be played at the configured start timestamp (the default is 0), and each subsequent `AudioBuffer` will be placed
	* directly after the previous one.
	*
	* @returns A Promise that resolves once the output is ready to receive more samples. You should await this Promise
	* to respect writer and encoder backpressure.
	*/
	async add(audioBuffer) {
		if (!(audioBuffer instanceof AudioBuffer)) throw new TypeError("audioBuffer must be an AudioBuffer.");
		const iterator = AudioSample._fromAudioBuffer(audioBuffer, this._accumulatedTime);
		this._accumulatedTime += audioBuffer.duration;
		for (const audioSample of iterator) await this._encoder.add(audioSample, true);
	}
	/** @internal */
	_flushAndClose(forceClose) {
		return this._encoder.flushAndClose(forceClose);
	}
};
/**
* Base class for subtitle sources - sources for subtitle tracks.
* @group Media sources
* @public
*/
var SubtitleSource = class extends MediaSource {
	/** Internal constructor. */
	constructor(codec) {
		super();
		if (!SUBTITLE_CODECS.includes(codec)) throw new TypeError(`Invalid subtitle codec '${codec}'. Must be one of: ${SUBTITLE_CODECS.join(", ")}.`);
		this._codec = codec;
	}
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/output-format.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
/**
* Base class representing an output media file format.
* @group Output formats
* @public
*/
var OutputFormat = class {
	/**
	* Whether this output format supports video rotation metadata.
	* @deprecated Use {@link OutputFormat.supportsVideoTransformationMetadata} instead.
	*/
	get supportsVideoRotationMetadata() {
		return this.supportsVideoTransformationMetadata;
	}
	/** Returns a list of video codecs that this output format can contain. */
	getSupportedVideoCodecs() {
		return this.getSupportedCodecs().filter((codec) => VIDEO_CODECS.includes(codec));
	}
	/** Returns a list of audio codecs that this output format can contain. */
	getSupportedAudioCodecs() {
		return this.getSupportedCodecs().filter((codec) => AUDIO_CODECS.includes(codec));
	}
	/** Returns a list of subtitle codecs that this output format can contain. */
	getSupportedSubtitleCodecs() {
		return this.getSupportedCodecs().filter((codec) => SUBTITLE_CODECS.includes(codec));
	}
	/** @internal */
	_codecUnsupportedHint(codec) {
		return "";
	}
	/** @internal */
	_isFragmentedIsobmff() {
		return false;
	}
};
/**
* Format representing files compatible with the ISO base media file format (ISOBMFF), like MP4 or MOV files.
* @group Output formats
* @public
*/
var IsobmffOutputFormat = class extends OutputFormat {
	/** Internal constructor. */
	constructor(options = {}) {
		if (!options || typeof options !== "object") throw new TypeError("options must be an object.");
		if (options.fastStart !== void 0 && ![
			false,
			"in-memory",
			"reserve",
			"fragmented"
		].includes(options.fastStart)) throw new TypeError("options.fastStart, when provided, must be false, 'in-memory', 'reserve', or 'fragmented'.");
		if (options.minimumFragmentDuration !== void 0 && (!isNumber(options.minimumFragmentDuration) || options.minimumFragmentDuration < 0)) throw new TypeError("options.minimumFragmentDuration, when provided, must be a non-negative number.");
		if (options.onFtyp !== void 0 && typeof options.onFtyp !== "function") throw new TypeError("options.onFtyp, when provided, must be a function.");
		if (options.onMoov !== void 0 && typeof options.onMoov !== "function") throw new TypeError("options.onMoov, when provided, must be a function.");
		if (options.onMdat !== void 0 && typeof options.onMdat !== "function") throw new TypeError("options.onMdat, when provided, must be a function.");
		if (options.onMoof !== void 0 && typeof options.onMoof !== "function") throw new TypeError("options.onMoof, when provided, must be a function.");
		if (options.metadataFormat !== void 0 && ![
			"mdir",
			"mdta",
			"udta",
			"auto"
		].includes(options.metadataFormat)) throw new TypeError("options.metadataFormat, when provided, must be either 'auto', 'mdir', 'mdta', or 'udta'.");
		super();
		this._options = options;
	}
	getSupportedTrackCounts() {
		const max = 2 ** 32 - 1;
		return {
			video: {
				min: 0,
				max
			},
			audio: {
				min: 0,
				max
			},
			subtitle: {
				min: 0,
				max
			},
			total: {
				min: 0,
				max
			}
		};
	}
	get supportsVideoTransformationMetadata() {
		return true;
	}
	get supportsTimestampedMediaData() {
		return true;
	}
	get negativeTimestampSupport() {
		return "full";
	}
	/** @internal */
	_createMuxer(output) {
		return new IsobmffMuxer(output, this);
	}
	/** @internal */
	_isFragmentedIsobmff() {
		return this._options.fastStart === "fragmented";
	}
};
/**
* MPEG-4 Part 14 (MP4) file format. Supports most codecs.
* @group Output formats
* @public
*/
var Mp4OutputFormat = class extends IsobmffOutputFormat {
	/** Creates a new {@link Mp4OutputFormat} configured with the specified `options`. */
	constructor(options) {
		super(options);
	}
	/** @internal */
	get _name() {
		return "MP4";
	}
	get fileExtension() {
		return ".mp4";
	}
	get mimeType() {
		return "video/mp4";
	}
	getSupportedCodecs() {
		return [
			...VIDEO_CODECS,
			...NON_PCM_AUDIO_CODECS,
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
			...SUBTITLE_CODECS
		];
	}
	/** @internal */
	_codecUnsupportedHint(codec) {
		if (new MovOutputFormat().getSupportedCodecs().includes(codec)) return " Switching to MOV will grant support for this codec.";
		return "";
	}
};
/**
* Creates a single Common Media Application Format (CMAF) segment. An init segment will be written to the
* {@link Target} specified in {@link OutputOptions.initTarget}. Supports most codecs.
* @group Output formats
* @public
*/
var CmafOutputFormat = class extends IsobmffOutputFormat {
	/** Creates a new {@link CmafOutputFormat} configured with the specified `options`. */
	constructor(options) {
		super(options);
	}
	/** @internal */
	get _name() {
		return "CMAF";
	}
	get fileExtension() {
		return ".m4s";
	}
	get mimeType() {
		return "video/mp4";
	}
	getSupportedCodecs() {
		return [
			...VIDEO_CODECS,
			...NON_PCM_AUDIO_CODECS,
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
			...SUBTITLE_CODECS
		];
	}
};
/**
* QuickTime File Format (QTFF), often called MOV. Supports all video and audio codecs, but not subtitle codecs.
* @group Output formats
* @public
*/
var MovOutputFormat = class extends IsobmffOutputFormat {
	/** Creates a new {@link MovOutputFormat} configured with the specified `options`. */
	constructor(options) {
		super(options);
	}
	/** @internal */
	get _name() {
		return "MOV";
	}
	get fileExtension() {
		return ".mov";
	}
	get mimeType() {
		return "video/quicktime";
	}
	getSupportedCodecs() {
		return [...VIDEO_CODECS, ...AUDIO_CODECS];
	}
	/** @internal */
	_codecUnsupportedHint(codec) {
		if (new Mp4OutputFormat().getSupportedCodecs().includes(codec)) return " Switching to MP4 will grant support for this codec.";
		return "";
	}
};
/**
* Matroska file format.
*
* Supports writing transparent video. For a video track to be marked as transparent, the first packet added must
* contain alpha side data.
*
* @group Output formats
* @public
*/
var MkvOutputFormat = class extends OutputFormat {
	/** Creates a new {@link MkvOutputFormat} configured with the specified `options`. */
	constructor(options = {}) {
		if (!options || typeof options !== "object") throw new TypeError("options must be an object.");
		if (options.appendOnly !== void 0 && typeof options.appendOnly !== "boolean") throw new TypeError("options.appendOnly, when provided, must be a boolean.");
		if (options.minimumClusterDuration !== void 0 && (!isNumber(options.minimumClusterDuration) || options.minimumClusterDuration < 0)) throw new TypeError("options.minimumClusterDuration, when provided, must be a non-negative number.");
		if (options.onEbmlHeader !== void 0 && typeof options.onEbmlHeader !== "function") throw new TypeError("options.onEbmlHeader, when provided, must be a function.");
		if (options.onSegmentHeader !== void 0 && typeof options.onSegmentHeader !== "function") throw new TypeError("options.onHeader, when provided, must be a function.");
		if (options.onCluster !== void 0 && typeof options.onCluster !== "function") throw new TypeError("options.onCluster, when provided, must be a function.");
		super();
		this._options = options;
	}
	/** @internal */
	_createMuxer(output) {
		return new MatroskaMuxer(output, this);
	}
	/** @internal */
	get _name() {
		return "Matroska";
	}
	getSupportedTrackCounts() {
		const max = 127;
		return {
			video: {
				min: 0,
				max
			},
			audio: {
				min: 0,
				max
			},
			subtitle: {
				min: 0,
				max
			},
			total: {
				min: 0,
				max
			}
		};
	}
	get fileExtension() {
		return ".mkv";
	}
	get mimeType() {
		return "video/x-matroska";
	}
	getSupportedCodecs() {
		return [
			...VIDEO_CODECS,
			...NON_PCM_AUDIO_CODECS,
			...PCM_AUDIO_CODECS.filter((codec) => ![
				"pcm-s8",
				"pcm-f32be",
				"pcm-f64be",
				"ulaw",
				"alaw"
			].includes(codec)),
			...SUBTITLE_CODECS
		];
	}
	get supportsVideoTransformationMetadata() {
		return false;
	}
	get supportsTimestampedMediaData() {
		return true;
	}
	get negativeTimestampSupport() {
		return "prefer-non-negative";
	}
};
/**
* WebM file format, based on Matroska.
*
* Supports writing transparent video. For a video track to be marked as transparent, the first packet added must
* contain alpha side data.
*
* @group Output formats
* @public
*/
var WebMOutputFormat = class extends MkvOutputFormat {
	/** Creates a new {@link WebMOutputFormat} configured with the specified `options`. */
	constructor(options) {
		super(options);
	}
	getSupportedCodecs() {
		return [
			...VIDEO_CODECS.filter((codec) => [
				"vp8",
				"vp9",
				"av1"
			].includes(codec)),
			...AUDIO_CODECS.filter((codec) => ["opus", "vorbis"].includes(codec)),
			...SUBTITLE_CODECS
		];
	}
	/** @internal */
	get _name() {
		return "WebM";
	}
	get fileExtension() {
		return ".webm";
	}
	get mimeType() {
		return "video/webm";
	}
	/** @internal */
	_codecUnsupportedHint(codec) {
		if (new MkvOutputFormat().getSupportedCodecs().includes(codec)) return " Switching to MKV will grant support for this codec.";
		return "";
	}
};
//#endregion
//#region node_modules/mediabunny/dist/modules/src/output.js
/*!
* Copyright (c) 2026-present, Vanilagy and contributors
*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
/**
* List of all track types.
* @group Miscellaneous
* @public
*/
var ALL_TRACK_TYPES = [
	"video",
	"audio",
	"subtitle"
];
/**
* Represents a track added to an {@link Output}.
* @group Output files
* @public
*/
var OutputTrack = class OutputTrack {
	/** @internal */
	constructor(id, output, type, source, metadata) {
		this.id = id;
		this.output = output;
		this.type = type;
		this.source = source;
		this.metadata = metadata;
	}
	/** Returns true if and only if this track is a video track. */
	isVideoTrack() {
		return this.type === "video";
	}
	/** Returns true if and only if this track is an audio track. */
	isAudioTrack() {
		return this.type === "audio";
	}
	/** Returns true if and only if this track is a subtitle track. */
	isSubtitleTrack() {
		return this.type === "subtitle";
	}
	/**
	* Returns true if and only if this track can be paired with the given other track. Pairability can be set using
	* the {@link BaseTrackMetadata.group} option.
	*/
	canBePairedWith(other) {
		if (!(other instanceof OutputTrack)) throw new TypeError("other must be an OutputTrack.");
		if (this === other) return false;
		const thisGroups = toArray(this.metadata.group);
		const otherGroups = toArray(other.metadata.group);
		for (const aGroup of thisGroups) {
			if (this.type !== other.type && otherGroups.some((bGroup) => aGroup === bGroup)) return true;
			if (otherGroups.some((bGroup) => aGroup._pairedGroups.has(bGroup))) return true;
		}
		return false;
	}
};
/**
* An {@link OutputTrack} providing video data, created using {@link Output.addVideoTrack}.
* @group Output files
* @public
*/
var OutputVideoTrack = class extends OutputTrack {
	/** @internal */
	constructor(id, output, source, metadata) {
		super(id, output, "video", source, metadata);
	}
};
/**
* An {@link OutputTrack} providing audio data, created using {@link Output.addAudioTrack}.
* @group Output files
* @public
*/
var OutputAudioTrack = class extends OutputTrack {
	/** @internal */
	constructor(id, output, source, metadata) {
		super(id, output, "audio", source, metadata);
	}
};
/**
* An {@link OutputTrack} providing subtitle data, created using {@link Output.addSubtitleTrack}.
* @group Output files
* @public
*/
var OutputSubtitleTrack = class extends OutputTrack {
	/** @internal */
	constructor(id, output, source, metadata) {
		super(id, output, "subtitle", source, metadata);
	}
};
/**
* Used to define pairability between {@link OutputTrack} instances. First create the group, then assign tracks to it
* via {@link BaseTrackMetadata.group}.
*
* Two tracks are considered _pairable_ if they are in the same group but have a different {@link TrackType}, or if they
* are in different groups that are paired with each other. Groups can be paired with each other using the
* {@link OutputTrackGroup.pairWith} method.
*
* @group Output files
* @public
*/
var OutputTrackGroup = class OutputTrackGroup {
	/** Creates a new {@link OutputTrackGroup}. */
	constructor() {
		/** @internal */
		this._pairedGroups = /* @__PURE__ */ new Set();
	}
	/**
	* Marks this group as being pairable with another group, symmetrically. Output tracks where each track is assigned
	* to one half of a group pairing are then considered pairable.
	*
	* You cannot pair a group with itself.
	*/
	pairWith(other) {
		if (!(other instanceof OutputTrackGroup)) throw new TypeError("other must be an OutputTrackGroup.");
		if (this === other) throw new TypeError("Cannot pair a group with itself.");
		this._pairedGroups.add(other);
		other._pairedGroups.add(this);
	}
};
var validateBaseTrackMetadata = (metadata) => {
	if (!metadata || typeof metadata !== "object") throw new TypeError("metadata must be an object.");
	if (metadata.languageCode !== void 0 && !isIso639Dash2LanguageCode(metadata.languageCode)) throw new TypeError("metadata.languageCode, when provided, must be a three-letter, ISO 639-2/T language code.");
	if (metadata.name !== void 0 && typeof metadata.name !== "string") throw new TypeError("metadata.name, when provided, must be a string.");
	if (metadata.disposition !== void 0) validateTrackDisposition(metadata.disposition);
	if (metadata.maximumPacketCount !== void 0 && (!Number.isInteger(metadata.maximumPacketCount) || metadata.maximumPacketCount < 0)) throw new TypeError("metadata.maximumPacketCount, when provided, must be a non-negative integer.");
	if (metadata.bitrate !== void 0 && (!Number.isFinite(metadata.bitrate) || metadata.bitrate < 0)) throw new TypeError("metadata.bitrate, when provided, must be a non-negative number.");
	if (metadata.averageBitrate !== void 0 && (!Number.isFinite(metadata.averageBitrate) || metadata.averageBitrate < 0)) throw new TypeError("metadata.averageBitrate, when provided, must be a non-negative number.");
	if (metadata.group !== void 0 && !(metadata.group instanceof OutputTrackGroup) && (!Array.isArray(metadata.group) || metadata.group.some((group) => !(group instanceof OutputTrackGroup)))) throw new TypeError("metadata.group, when provided, must be an OutputTrackGroup instance or an array of OutputTrackGroup instances.");
};
/**
* Main class orchestrating the creation of new media files.
* @group Output files
* @public
*/
var Output = class extends EventEmitter {
	/**
	* The target to which the root file will be written. Throws when using {@link PathedTarget} with an async callback;
	* prefer the `'target'` event for those cases.
	*/
	get target() {
		const errorMessage = "Output.target cannot be used when using PathedTarget with an async callback. Use the 'target' event instead.";
		if (this._rootTargetPromise) throw new TypeError(errorMessage);
		const rootTargetResult = this._getRootTarget();
		if (isThenable(rootTargetResult)) throw new TypeError(errorMessage);
		return rootTargetResult;
	}
	/**
	* Creates a new instance of {@link Output} which can then be used to create a new media file according to the
	* specified {@link OutputOptions}.
	*/
	constructor(options) {
		super();
		/** The current state of the output. */
		this.state = "pending";
		/**
		* The {@link OutputTrackGroup} that all tracks are assigned to by default unless otherwise specified by
		* {@link BaseTrackMetadata.group}.
		*/
		this.defaultTrackGroup = new OutputTrackGroup();
		/**
		* The tracks that have been added to this output. Treat it as a readonly field; to add tracks, use the methods.
		*/
		this.tracks = [];
		/** @internal */
		this._onFinalize = null;
		/** @internal */
		this._unfinalizedTargets = /* @__PURE__ */ new Set();
		/** @internal */
		this._rootWriterPromise = null;
		/** @internal */
		this._startPromise = null;
		/** @internal */
		this._cancelPromise = null;
		/** @internal */
		this._finalizePromise = null;
		/** @internal */
		this._mutex = new AsyncMutex();
		/** @internal */
		this._metadataTags = {};
		/** @internal */
		this._rootTarget = null;
		/** @internal */
		this._rootTargetPromise = null;
		/**
		* This field is used to synchronize multiple MediaStreamTracks. They use the same time coordinate system across
		* tracks, and to ensure correct audio-video sync, we must use the same offset for all of them. The reason an offset
		* is needed at all is because the timestamps typically don't start at zero.
		* @internal
		*/
		this._firstMediaStreamTimestamp = null;
		if (!options || typeof options !== "object") throw new TypeError("options must be an object.");
		if (!(options.format instanceof OutputFormat)) throw new TypeError("options.format must be an OutputFormat.");
		if (!(options.target instanceof Target || options.target instanceof PathedTarget)) throw new TypeError("options.target must be a Target or a PathedTarget.");
		if (options.target instanceof Target) this._rememberTarget(options.target);
		if (options.initTarget !== void 0 && !(options.initTarget instanceof Target) && typeof options.initTarget !== "function") throw new Error("options.initTarget, when provided, must be a Target or a function that returns or resolves to a Target.");
		if (options.onFinalize !== void 0 && typeof options.onFinalize !== "function") throw new TypeError("options.onFinalize, when provided, must be a function.");
		this.format = options.format;
		this._target = options.target;
		this._onFinalize = options.onFinalize ?? null;
		this._initTarget = options.initTarget ?? null;
		if (this._initTarget instanceof Target) this._rememberTarget(this._initTarget);
		this._muxer = options.format._createMuxer(this);
	}
	/** @internal */
	_getTargetValidated(request) {
		assert(this._target instanceof PathedTarget);
		const result = this._target.getTarget(request);
		const handleResult = (result) => {
			if (!(result instanceof Target)) throw new TypeError("getTarget must return a Target.");
			return result;
		};
		if (isThenable(result)) return result.then(handleResult);
		else return handleResult(result);
	}
	/** @internal */
	async _getTarget(request) {
		assert(this._target instanceof PathedTarget);
		const target = await this._getTargetValidated(request);
		this._emit("target", {
			target,
			request,
			isRoot: request.isRoot
		});
		if (this.state === "canceled") await target._close();
		else this._rememberTarget(target);
		return target;
	}
	/** @internal */
	_rememberTarget(target) {
		this._unfinalizedTargets.add(target);
		target.on("finalized", () => this._unfinalizedTargets.delete(target), { once: true });
	}
	/** @internal */
	async _getInitTarget() {
		assert(this._initTarget !== null);
		if (this._initTarget instanceof Target) return this._initTarget;
		const target = await this._initTarget();
		if (this.state === "canceled") await target._close();
		else this._rememberTarget(target);
		return target;
	}
	/** @internal */
	_hasInitTarget() {
		return this._initTarget !== null;
	}
	/** @internal */
	_getRootTarget() {
		if (this._rootTarget) return this._rootTarget;
		if (this._rootTargetPromise) return this._rootTargetPromise;
		if (this._target instanceof Target) {
			this._emit("target", {
				target: this._target,
				request: null,
				isRoot: true
			});
			this._rootTarget = this._target;
			return this._target;
		}
		const request = {
			path: this._target.rootPath,
			isRoot: true,
			mimeType: this.format.mimeType
		};
		const result = this._getTargetValidated(request);
		const handleResult = (target) => {
			if (this.state === "canceled") target._close();
			else this._rememberTarget(target);
			this._emit("target", {
				target,
				request,
				isRoot: true
			});
			this._rootTarget = target;
			return target;
		};
		if (isThenable(result)) return this._rootTargetPromise = result.then(handleResult);
		else return handleResult(result);
	}
	/** @internal */
	_getRootWriter(isMonotonic) {
		return this._rootWriterPromise ??= (async () => {
			const target = await this._getRootTarget();
			const writer = new Writer(target, typeof isMonotonic === "boolean" ? isMonotonic : isMonotonic(target));
			writer.start();
			return writer;
		})();
	}
	/** Adds a video track to the output with the given source. Can only be called before the output is started. */
	addVideoTrack(source, metadata = {}) {
		if (!(source instanceof VideoSource)) throw new TypeError("source must be a VideoSource.");
		validateBaseTrackMetadata(metadata);
		if (metadata.rotation !== void 0 && ![
			0,
			90,
			180,
			270
		].includes(metadata.rotation)) throw new TypeError(`Invalid video rotation: ${metadata.rotation}. Has to be 0, 90, 180 or 270.`);
		if (metadata.flip !== void 0 && typeof metadata.flip !== "boolean") throw new TypeError("metadata.flip, when provided, must be a boolean.");
		if (metadata.transformationMatrix !== void 0 && (!Array.isArray(metadata.transformationMatrix) || metadata.transformationMatrix.length !== 9 || !metadata.transformationMatrix.every((x) => Number.isFinite(x)))) throw new TypeError("metadata.transformationMatrix, when provided, must be an array of 9 finite numbers.");
		if (metadata.frameRate !== void 0 && (!Number.isFinite(metadata.frameRate) || metadata.frameRate <= 0)) throw new TypeError(`Invalid video frame rate: ${metadata.frameRate}. Must be a positive number.`);
		if (metadata.hasOnlyKeyPackets !== void 0 && typeof metadata.hasOnlyKeyPackets !== "boolean") throw new TypeError("metadata.hasOnlyKeyPackets, when provided, must be a boolean.");
		if (metadata.canBeTransparent !== void 0 && typeof metadata.canBeTransparent !== "boolean") throw new TypeError("metadata.canBeTransparent, when provided, must be a boolean.");
		if (metadata.decoderConfig !== void 0) validateVideoChunkMetadata({ decoderConfig: metadata.decoderConfig }, source._codec);
		if (metadata.primingPacket !== void 0) {
			if (!(metadata.primingPacket instanceof EncodedPacket)) throw new TypeError("metadata.primingPacket, when provided, must be an EncodedPacket.");
			if (metadata.decoderConfig === void 0) throw new TypeError("metadata.primingPacket can only be provided alongside metadata.decoderConfig.");
		}
		const metadataCopy = { ...metadata };
		metadataCopy.group ??= this.defaultTrackGroup;
		return this._addTrack(new OutputVideoTrack(this.tracks.length + 1, this, source, metadataCopy));
	}
	/** Adds an audio track to the output with the given source. Can only be called before the output is started. */
	addAudioTrack(source, metadata = {}) {
		if (!(source instanceof AudioSource)) throw new TypeError("source must be an AudioSource.");
		validateBaseTrackMetadata(metadata);
		if (metadata.decoderConfig !== void 0) validateAudioChunkMetadata({ decoderConfig: metadata.decoderConfig }, source._codec);
		if (metadata.primingPacket !== void 0) {
			if (!(metadata.primingPacket instanceof EncodedPacket)) throw new TypeError("metadata.primingPacket, when provided, must be an EncodedPacket.");
			if (metadata.decoderConfig === void 0) throw new TypeError("metadata.primingPacket can only be provided alongside metadata.decoderConfig.");
		}
		const metadataCopy = { ...metadata };
		metadataCopy.group ??= this.defaultTrackGroup;
		return this._addTrack(new OutputAudioTrack(this.tracks.length + 1, this, source, metadataCopy));
	}
	/** Adds a subtitle track to the output with the given source. Can only be called before the output is started. */
	addSubtitleTrack(source, metadata = {}) {
		if (!(source instanceof SubtitleSource)) throw new TypeError("source must be a SubtitleSource.");
		validateBaseTrackMetadata(metadata);
		const metadataCopy = { ...metadata };
		metadataCopy.group ??= this.defaultTrackGroup;
		return this._addTrack(new OutputSubtitleTrack(this.tracks.length + 1, this, source, metadataCopy));
	}
	/**
	* Sets descriptive metadata tags about the media file, such as title, author, date, or cover art. When called
	* multiple times, only the metadata from the last call will be used.
	*
	* Can only be called before the output is started.
	*/
	setMetadataTags(tags) {
		validateMetadataTags(tags);
		if (this.state !== "pending") throw new Error("Cannot set metadata tags after output has been started or canceled.");
		this._metadataTags = tags;
	}
	/** @internal */
	_addTrack(track) {
		if (this.state !== "pending") throw new Error("Cannot add track after output has been started or canceled.");
		if (track.source._connectedTrack) throw new Error("Source is already used for a track.");
		const supportedTrackCounts = this.format.getSupportedTrackCounts();
		const presentTracksOfThisType = this.tracks.reduce((count, t) => count + (t.type === track.type ? 1 : 0), 0);
		const maxCount = supportedTrackCounts[track.type].max;
		if (presentTracksOfThisType === maxCount) throw new Error(maxCount === 0 ? `${this.format._name} does not support ${track.type} tracks.` : `${this.format._name} does not support more than ${maxCount} ${track.type} track${maxCount === 1 ? "" : "s"}.`);
		const maxTotalCount = supportedTrackCounts.total.max;
		if (this.tracks.length === maxTotalCount) throw new Error(`${this.format._name} does not support more than ${maxTotalCount} tracks${maxTotalCount === 1 ? "" : "s"} in total.`);
		if (track.isVideoTrack()) {
			const supportedVideoCodecs = this.format.getSupportedVideoCodecs();
			if (supportedVideoCodecs.length === 0) throw new Error(`${this.format._name} does not support video tracks.` + this.format._codecUnsupportedHint(track.source._codec));
			else if (!supportedVideoCodecs.includes(track.source._codec)) throw new Error(`Codec '${track.source._codec}' cannot be contained within ${this.format._name}. Supported video codecs are: ${supportedVideoCodecs.map((codec) => `'${codec}'`).join(", ")}.` + this.format._codecUnsupportedHint(track.source._codec));
		} else if (track.isAudioTrack()) {
			const supportedAudioCodecs = this.format.getSupportedAudioCodecs();
			if (supportedAudioCodecs.length === 0) throw new Error(`${this.format._name} does not support audio tracks.` + this.format._codecUnsupportedHint(track.source._codec));
			else if (!supportedAudioCodecs.includes(track.source._codec)) throw new Error(`Codec '${track.source._codec}' cannot be contained within ${this.format._name}. Supported audio codecs are: ${supportedAudioCodecs.map((codec) => `'${codec}'`).join(", ")}.` + this.format._codecUnsupportedHint(track.source._codec));
		} else if (track.isSubtitleTrack()) {
			const supportedSubtitleCodecs = this.format.getSupportedSubtitleCodecs();
			if (supportedSubtitleCodecs.length === 0) throw new Error(`${this.format._name} does not support subtitle tracks.` + this.format._codecUnsupportedHint(track.source._codec));
			else if (!supportedSubtitleCodecs.includes(track.source._codec)) throw new Error(`Codec '${track.source._codec}' cannot be contained within ${this.format._name}. Supported subtitle codecs are: ${supportedSubtitleCodecs.map((codec) => `'${codec}'`).join(", ")}.` + this.format._codecUnsupportedHint(track.source._codec));
		}
		this.tracks.push(track);
		track.source._connectedTrack = track;
		return track;
	}
	/**
	* Whether the output has enough tracks (of the correct type) to be started, based on the requirements of the output
	* format.
	*/
	hasEnoughTracks() {
		const supportedTrackCounts = this.format.getSupportedTrackCounts();
		for (const trackType of ALL_TRACK_TYPES) if (this.tracks.reduce((count, track) => count + (track.type === trackType ? 1 : 0), 0) < supportedTrackCounts[trackType].min) return false;
		const totalMinCount = supportedTrackCounts.total.min;
		if (this.tracks.length < totalMinCount) return false;
		return true;
	}
	/**
	* Starts the creation of the output file. This method should be called after all tracks have been added. Only after
	* the output has started can media samples be added to the tracks.
	*
	* @returns A promise that resolves when the output has successfully started and is ready to receive media samples.
	*/
	async start() {
		const supportedTrackCounts = this.format.getSupportedTrackCounts();
		for (const trackType of ALL_TRACK_TYPES) {
			const presentTracksOfThisType = this.tracks.reduce((count, track) => count + (track.type === trackType ? 1 : 0), 0);
			const minCount = supportedTrackCounts[trackType].min;
			if (presentTracksOfThisType < minCount) throw new Error(minCount === supportedTrackCounts[trackType].max ? `${this.format._name} requires exactly ${minCount} ${trackType} track${minCount === 1 ? "" : "s"}.` : `${this.format._name} requires at least ${minCount} ${trackType} track${minCount === 1 ? "" : "s"}.`);
		}
		const totalMinCount = supportedTrackCounts.total.min;
		if (this.tracks.length < totalMinCount) throw new Error(totalMinCount === supportedTrackCounts.total.max ? `${this.format._name} requires exactly ${totalMinCount} track${totalMinCount === 1 ? "" : "s"}.` : `${this.format._name} requires at least ${totalMinCount} track${totalMinCount === 1 ? "" : "s"}.`);
		if (this.state === "canceled") throw new Error("Output has been canceled.");
		if (this._startPromise) {
			Logging._warn("Output has already been started.");
			return this._startPromise;
		}
		return this._startPromise = (async () => {
			this.state = "started";
			const releasePromise = this._mutex.acquire();
			try {
				await this._muxer.start();
				const promises = this.tracks.map((track) => track.source._start());
				await Promise.all(promises);
			} finally {
				(await releasePromise)();
			}
		})();
	}
	/**
	* Resolves with the full MIME type of the output file, including track codecs.
	*
	* The returned promise will resolve only once the precise codec strings of all tracks are known.
	*/
	getMimeType() {
		return this._muxer.getMimeType();
	}
	/**
	* Cancels the creation of the output file, releasing internal resources like encoders and preventing further
	* samples from being added.
	*
	* @returns A promise that resolves once all internal resources have been released.
	*/
	async cancel() {
		if (this.state === "canceled") return this._cancelPromise ?? void 0;
		else if (this.state === "finalizing" || this.state === "finalized") {
			if (this.state === "finalized") Logging._warn("Output has already been finalized.");
			return;
		}
		return this._cancelPromise = (async () => {
			this.state = "canceled";
			const release = await this._mutex.acquire();
			try {
				const promises = this.tracks.map((x) => x.source._flushOrWaitForOngoingClose(true));
				await Promise.all(promises);
				await Promise.all([...this._unfinalizedTargets].map((target) => target._close()));
				this._unfinalizedTargets.clear();
			} finally {
				release();
			}
		})();
	}
	/**
	* Finalizes the output file. This method must be called after all media samples across all tracks have been added.
	* Once the Promise returned by this method completes, the output file is ready.
	*/
	async finalize() {
		if (this.state === "pending") throw new Error("Cannot finalize before starting.");
		if (this.state === "canceled") throw new Error("Cannot finalize after canceling.");
		if (this._finalizePromise) {
			Logging._warn("Output has already been finalized.");
			return this._finalizePromise;
		}
		return this._finalizePromise = (async () => {
			this.state = "finalizing";
			const release = await this._mutex.acquire();
			try {
				const promises = this.tracks.map((x) => x.source._flushOrWaitForOngoingClose(false));
				await Promise.all(promises);
				await this._muxer.finalize();
				if (this._rootWriterPromise) {
					const rootWriter = await this._rootWriterPromise;
					if (!rootWriter.finalized) {
						await rootWriter.flush();
						await rootWriter.finalize();
					}
				}
				if (this._onFinalize) await this._onFinalize();
				this.state = "finalized";
			} catch (error) {
				this.state = "canceled";
				throw error;
			} finally {
				await Promise.all([...this._unfinalizedTargets].map((target) => target._close().catch(() => {})));
				this._unfinalizedTargets.clear();
				release();
			}
		})();
	}
};
//#endregion
//#region src/engine/capabilities.ts
var AVC = [
	["H.264 High", "avc1.640028"],
	["H.264 Main", "avc1.4d0028"],
	["H.264 Baseline", "avc1.42e028"]
];
var VP9 = "vp09.00.40.08";
async function videoSupport(codec) {
	const cfg = {
		codec,
		width: 1080,
		height: 1920,
		framerate: 30,
		bitrate: 8e6
	};
	if ((await VideoEncoder.isConfigSupported({
		...cfg,
		hardwareAcceleration: "prefer-hardware"
	}).catch(() => null))?.supported) return "hardware";
	return (await VideoEncoder.isConfigSupported(cfg).catch(() => null))?.supported ? "software" : null;
}
async function audioSupport(codec) {
	return !!(await AudioEncoder.isConfigSupported({
		codec,
		sampleRate: SAMPLE_RATE,
		numberOfChannels: 2,
		bitrate: 128e3
	}).catch(() => null))?.supported;
}
async function detect(full) {
	if (!("VideoEncoder" in window) || !("AudioEncoder" in window)) return {
		rows: [["WebCodecs available", false]],
		path: null
	};
	const rows = [["WebCodecs available", true]];
	let avc = null;
	for (const [label, codec] of AVC) {
		const s = await videoSupport(codec);
		rows.push([`${label} (${codec}) 1080×1920`, s ?? false]);
		if (s && !avc) avc = {
			codec,
			hw: s === "hardware"
		};
		if (avc && !full) break;
	}
	const vp9 = avc && !full ? null : await videoSupport(VP9);
	if (full || !avc) rows.push([`VP9 fallback 1080×1920`, vp9 ?? false]);
	const aac = avc || full ? await audioSupport("mp4a.40.2") : false;
	const opus = !avc || full ? await audioSupport("opus") : false;
	rows.push(["AAC audio (native)", aac], ["Opus audio", opus]);
	let path = null;
	if (avc) path = {
		container: "mp4",
		videoCodec: "avc",
		fullCodecString: avc.codec,
		hardware: avc.hw,
		audioCodec: "aac",
		aacPolyfill: !aac
	};
	else if (vp9 && opus) path = {
		container: "webm",
		videoCodec: "vp9",
		fullCodecString: VP9,
		hardware: vp9 === "hardware",
		audioCodec: "opus",
		aacPolyfill: false
	};
	rows.push(["Export path", path ? describePath(path) : "none — export not supported on this browser"]);
	return {
		rows,
		path
	};
}
function describePath(p) {
	return p.container === "mp4" ? `MP4 · ${p.fullCodecString}${p.hardware ? " (hardware)" : ""} · AAC${p.aacPolyfill ? " (WASM encoder)" : ""}` : `WebM · VP9${p.hardware ? " (hardware)" : ""} · Opus`;
}
var KEY$1 = "exportPath";
/** The path found before in this browser version, without asking the encoders again (undefined = not known). */
function knownPath() {
	try {
		const v = JSON.parse(localStorage.getItem(KEY$1) ?? "null");
		if (v && v.ua === navigator.userAgent) return v.path;
	} catch {}
}
var cached = null;
var cachedFull = null;
/** The export path (only the checks needed to find it; remembered). `full` = every row, for the device check. */
var capabilities = (full = false) => {
	if (full) return cachedFull ??= detect(true);
	if (cached) return cached;
	const known = knownPath();
	if (known !== void 0) return cached = Promise.resolve({
		rows: [],
		path: known
	});
	return cached = detect(false).then((c) => {
		try {
			localStorage.setItem(KEY$1, JSON.stringify({
				ua: navigator.userAgent,
				path: c.path
			}));
		} catch {}
		return c;
	});
};
//#endregion
//#region src/engine/tajweed.ts
/** Rule code → colour (legible over the scrim) and the group it belongs to in the legend. */
var TAJWEED = {
	h: {
		color: "#a7b0ba",
		group: "silent"
	},
	l: {
		color: "#a7b0ba",
		group: "silent"
	},
	s: {
		color: "#a7b0ba",
		group: "silent"
	},
	n: {
		color: "#e9c46a",
		group: "madd2"
	},
	p: {
		color: "#ffa94d",
		group: "madd246"
	},
	o: {
		color: "#ff7b7b",
		group: "madd45"
	},
	x: {
		color: "#ff4f6d",
		group: "madd6"
	},
	q: {
		color: "#6cb8ff",
		group: "qalqalah"
	},
	u: {
		color: "#5fd68f",
		group: "ghunnah"
	},
	k: {
		color: "#5fd68f",
		group: "ghunnah"
	},
	f: {
		color: "#5fd68f",
		group: "ghunnah"
	},
	g: {
		color: "#5fd68f",
		group: "ghunnah"
	},
	a: {
		color: "#5fd68f",
		group: "ghunnah"
	},
	i: {
		color: "#62d9cf",
		group: "iqlab"
	},
	w: {
		color: "#b8a8f0",
		group: "idgham"
	},
	j: {
		color: "#b8a8f0",
		group: "idgham"
	},
	m: {
		color: "#b8a8f0",
		group: "idgham"
	}
};
/** The legend, in the order a teacher would read it. */
var TAJWEED_LEGEND = [
	"madd6",
	"madd45",
	"madd246",
	"madd2",
	"ghunnah",
	"iqlab",
	"qalqalah",
	"idgham",
	"silent"
].map((group) => ({
	group,
	color: Object.values(TAJWEED).find((r) => r.group === group).color
}));
/** "w:start-endCODE,…" (one ayah of tajweed.json) → ranges per word. */
function parseTajweed(entry) {
	if (!entry) return null;
	const out = {};
	for (const x of entry.split(",")) {
		const m = /^(\d+):(\d+)-(\d+)([a-z])$/.exec(x);
		const r = m && TAJWEED[m[4]];
		if (!m || !r) continue;
		(out[+m[1]] ??= []).push([
			+m[2],
			+m[3],
			r.color
		]);
	}
	return out;
}
/** The coloured words of an event's lines (words first..last laid out `counts` per line). */
function tajweedLines(words, first, counts, tj) {
	if (!tj || !counts) return null;
	let at = first;
	return counts.map((n) => {
		const line = [];
		for (let k = 0; k < n; k++) {
			const spans = tj[at + k];
			if (spans?.length) line.push({
				before: words.slice(at, at + k).join(" "),
				word: words[at + k],
				spans
			});
		}
		at += n;
		return line;
	});
}
//#endregion
//#region src/engine/cinema.ts
var RATE = 50;
var cache = /* @__PURE__ */ new WeakMap();
/** The recitation's loudness, 50 values a second, scaled so a full voice reads ≈ 1 and smoothed
*  both ways (a swell rises with the voice and settles over ~0.4 s). Computed once per audio. */
/** The breath already worked out for this audio, without working it out. */
var knownBreath = (audio) => cache.get(audio);
function breathOf(audio) {
	const hit = cache.get(audio);
	if (hit) return hit;
	const d = audio.getChannelData(0);
	const win = Math.max(1, Math.round(audio.sampleRate / RATE));
	const n = Math.max(1, Math.floor(d.length / win));
	const v = new Float32Array(n);
	for (let i = 0; i < n; i++) {
		let s = 0;
		for (let k = i * win; k < (i + 1) * win; k += 4) s += d[k] * d[k];
		v[i] = Math.sqrt(s / (win / 4));
	}
	const sorted = Float32Array.from(v).sort();
	const ref = sorted[Math.floor(sorted.length * .9)] || 1;
	for (let i = 0; i < n; i++) v[i] = Math.min(1, v[i] / ref);
	const a = .12;
	for (let i = 1; i < n; i++) v[i] = v[i - 1] + a * (v[i] - v[i - 1]);
	for (let i = n - 2; i >= 0; i--) v[i] = v[i + 1] + a * (v[i] - v[i + 1]);
	const b = {
		rate: RATE,
		v
	};
	cache.set(audio, b);
	return b;
}
function breathAt(b, t) {
	if (!b || t < 0) return 0;
	const x = t * b.rate, i = Math.floor(x);
	if (i >= b.v.length - 1) return b.v[b.v.length - 1] ?? 0;
	return b.v[i] + (b.v[i + 1] - b.v[i]) * (x - i);
}
var smooth$1 = (x) => {
	x = Math.min(1, Math.max(0, x));
	return x * x * (3 - 2 * x);
};
var OPEN = 1.4;
var CLOSE = 1.6;
/** Darkness over the background at t: 1 at the very start, 0 through the reel, ~0.85 at the end. */
function shade(t, duration) {
	const open = 1 - smooth$1(t / OPEN);
	const close = .85 * smooth$1((t - (duration - CLOSE)) / CLOSE);
	return Math.max(open, close);
}
/** The background's slow approach: 1 → 1.07 over the reel. */
var drift = (t, duration) => 1 + .07 * smooth$1(t / Math.max(1, duration));
var small = null;
var mid = null;
var scratch = (c, w, h) => {
	c ??= typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(w, h) : document.createElement("canvas");
	if (c.width !== w || c.height !== h) {
		c.width = w;
		c.height = h;
	}
	return c;
};
/** Softens what is drawn so far (the background) by `amount` 0..1: a downscaled copy laid over it.
*  The copy is enlarged smoothly to 1/4 size first and only then stretched over the frame: the same
*  soft look as one high-quality stretch at about half the cost per frame. */
function soften(ctx, amount) {
	if (amount < .02) return;
	const c = ctx.canvas;
	const w = Math.max(8, Math.round(c.width / 10)), h = Math.max(8, Math.round(c.height / 10));
	small = scratch(small, w, h);
	mid = scratch(mid, Math.round(c.width / 4), Math.round(c.height / 4));
	const s = small.getContext("2d");
	s.imageSmoothingQuality = "high";
	s.drawImage(c, 0, 0, w, h);
	const m = mid.getContext("2d");
	m.imageSmoothingQuality = "high";
	m.drawImage(small, 0, 0, mid.width, mid.height);
	ctx.save();
	ctx.setTransform(1, 0, 0, 1, 0, 0);
	ctx.globalAlpha = .55 * amount;
	ctx.imageSmoothingQuality = "low";
	ctx.drawImage(mid, 0, 0, c.width, c.height);
	ctx.restore();
}
/** Black over the whole frame (in reel units). */
function darken(ctx, k) {
	if (k < .004) return;
	ctx.save();
	ctx.fillStyle = `rgba(0,0,0,${k.toFixed(3)})`;
	ctx.fillRect(0, 0, W, H);
	ctx.restore();
}
//#endregion
//#region src/engine/render.ts
var clamp01 = (x) => Math.min(1, Math.max(0, x));
var easeOut = (x) => 1 - (1 - x) ** 3;
var smooth = (x) => x * x * (3 - 2 * x);
/** Where the text block sits in its free space (0 top … 1 bottom). */
var TEXT_POS = {
	upper: .2,
	center: .5,
	lower: .8
};
function drawGrade(ctx, grade, amount = 1) {
	if (amount <= .001) return;
	ctx.globalAlpha = amount;
	for (const [op, color] of GRADES[grade]?.layers ?? []) {
		ctx.globalCompositeOperation = op;
		ctx.fillStyle = color;
		ctx.fillRect(0, 0, W, H);
	}
	ctx.globalCompositeOperation = "source-over";
	ctx.globalAlpha = 1;
}
function drawScrim(ctx, k) {
	const a = (x) => `rgba(0,0,0,${Math.min(.9, x * k).toFixed(3)})`;
	ctx.fillStyle = a(.22);
	ctx.fillRect(0, 0, W, H);
	const g = ctx.createLinearGradient(0, 0, 0, H);
	g.addColorStop(0, a(.45));
	g.addColorStop(.16, a(.05));
	g.addColorStop(.3, a(.25));
	g.addColorStop(.7, a(.25));
	g.addColorStop(.86, a(.05));
	g.addColorStop(1, a(.5));
	ctx.fillStyle = g;
	ctx.fillRect(0, 0, W, H);
}
/** Vignette: the frame's edges darken softly (over the background, under the text). */
function drawVignette(ctx, amount = VIGNETTE_DEFAULT) {
	const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * (.45 - amount * .2), W / 2, H / 2, Math.hypot(W, H) / 2);
	g.addColorStop(0, "rgba(0,0,0,0)");
	g.addColorStop(1, `rgba(0,0,0,${Math.min(.95, amount * 1.1).toFixed(3)})`);
	ctx.fillStyle = g;
	ctx.fillRect(0, 0, W, H);
}
/** Film grain: a fixed noise tile moved to a new place 12 times a second (pure in t, so preview = export). */
var grainTile = null;
var grainOffset = (t) => {
	const step = Math.floor(t * 12);
	return [-(step * 97 % 256), -(step * 57 % 256)];
};
function grain() {
	if (!grainTile) {
		grainTile = document.createElement("canvas");
		grainTile.width = grainTile.height = 256;
		const g = grainTile.getContext("2d");
		const img = g.createImageData(256, 256);
		let seed = 7;
		const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
		for (let i = 0; i < img.data.length; i += 4) {
			const v = rnd() * 255;
			img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
			img.data[i + 3] = 255;
		}
		g.putImageData(img, 0, 0);
	}
	return grainTile;
}
function drawGrain(ctx, t, amount = GRAIN_DEFAULT) {
	const grainTile = grain();
	const [ox, oy] = grainOffset(t);
	ctx.save();
	ctx.globalCompositeOperation = "overlay";
	ctx.globalAlpha = .14 * amount;
	const pat = ctx.createPattern(grainTile, "repeat");
	ctx.translate(ox, oy);
	ctx.fillStyle = pat;
	ctx.fillRect(-ox, -oy, W, H);
	ctx.restore();
}
/** Collects consecutive finishing layers and draws them in one GPU pass when that saves work, else
*  each in Canvas 2D exactly as before (same order, same formulas: preview = export either way). */
var rgba = (c) => {
	const m = /rgba?\(([^)]+)\)/.exec(c);
	const v = m ? m[1].split(",").map(Number) : [
		0,
		0,
		0,
		1
	];
	return [
		v[0] / 255,
		v[1] / 255,
		v[2] / 255,
		v[3] ?? 1
	];
};
var MODES$1 = {
	"source-over": 1,
	"soft-light": 2,
	saturation: 3
};
var Finisher = class {
	ctx;
	t;
	f = {};
	steps = [];
	passes = 0;
	heavy = false;
	constructor(ctx, t) {
		this.ctx = ctx;
		this.t = t;
	}
	ripple() {
		this.f.ripple = {
			t: this.t,
			amp: 6
		};
		this.steps.push(() => ripple(this.ctx, this.t));
		this.heavy = true;
	}
	grade(g, amount) {
		const layers = amount > .001 ? GRADES[g]?.layers ?? [] : [];
		if (!layers.length) return;
		const fl = [];
		for (const [op, color] of layers) {
			const mode = MODES$1[op];
			const [r, gg, b, a] = rgba(color);
			if (!mode || fl.length >= 2) {
				this.flush();
				drawGrade(this.ctx, g, amount);
				return;
			}
			fl.push({
				mode,
				rgb: [
					r,
					gg,
					b
				],
				a: a * amount
			});
		}
		this.f.grade = fl;
		this.steps.push(() => drawGrade(this.ctx, g, amount));
		this.passes += fl.length;
	}
	bloom() {
		this.f.bloom = true;
		this.steps.push(() => bloom(this.ctx));
		this.heavy = true;
	}
	vignette(amount = VIGNETTE_DEFAULT) {
		this.f.vignette = {
			a: Math.min(.95, amount * 1.1),
			r0: Math.min(W, H) * (.45 - amount * .2),
			r1: Math.hypot(W, H) / 2
		};
		this.steps.push(() => drawVignette(this.ctx, amount));
		this.passes++;
	}
	grain(amount = GRAIN_DEFAULT) {
		const [ox, oy] = grainOffset(this.t);
		this.f.grain = {
			a: .14 * amount,
			ox,
			oy,
			tile: grain()
		};
		this.steps.push(() => drawGrain(this.ctx, this.t, amount));
		this.heavy = true;
	}
	scrim(k) {
		this.f.scrim = k;
		this.steps.push(() => drawScrim(this.ctx, k));
		this.passes += 2;
	}
	dark(k) {
		if (k < .004) return;
		this.f.dark = k;
		this.steps.push(() => darken(this.ctx, k));
		this.passes++;
	}
	flush() {
		if (!this.steps.length) return;
		if (!((this.heavy || this.passes >= 4) && gpuFinish(this.ctx, this.f, W, H))) for (const s of this.steps) s();
		this.f = {};
		this.steps = [];
		this.passes = 0;
		this.heavy = false;
	}
};
/** The word being recited at t inside event ev, placed on its line (null between words or without timings: rule 8). */
function highlightAt(a, ev, t, color) {
	if (!a.seq || !ev.ar.counts) return null;
	let cur = null;
	for (const r of a.seq) {
		if (r[1] > t) break;
		cur = r;
	}
	if (!cur || cur[0] < ev.first || cur[0] > ev.last || cur[2] > cur[1] && t > cur[2] + .35) return null;
	let at = ev.first;
	for (let line = 0; line < ev.ar.counts.length; line++) {
		const n = ev.ar.counts[line];
		if (cur[0] < at + n) return {
			line,
			before: a.words.slice(at, cur[0]).join(" "),
			word: a.words[cur[0]],
			color,
			alpha: Math.min(1, (t - cur[1]) / .12)
		};
		at += n;
	}
	return null;
}
function ayahAt(tl, t) {
	return tl.ayat.find((a) => t >= a.start && t < a.end) ?? null;
}
var itemAt = (items, t) => items.find((g) => t >= g.start && t < g.end) ?? null;
/** The text shown last before t (or the first text, before any), with its translation. */
function nearestText(tl, t) {
	let best = null;
	for (const a of tl.ayat) for (const e of a.events) {
		if (best && e.start > t) return best;
		best = {
			ar: e.ar,
			en: e.en ?? itemAt(a.enPages, e.start) ?? a.enPages[0] ?? null
		};
	}
	return best;
}
/** Ayah whose surah name + reference the header shows: the current one, or the nearest during lead-in/gaps/tail. */
function headerAyah(tl, t) {
	let cur = tl.ayat[0];
	for (const a of tl.ayat) if (t >= a.start - .15) cur = a;
	return cur;
}
/** Multi-segment reels: the note card at t (a guest's name and dua) with its opacity. */
function noteAt(tl, t) {
	const n = tl.notes.find((x) => t >= x.start && t < x.end);
	return n ? {
		note: n,
		alpha: smooth(clamp01(Math.min((t - n.start) / .6, (n.end - t) / .6)))
	} : null;
}
/** A note card: the guest's name, the ayah they chose, and their dua as their own words — UI fonts,
*  quoted and attributed, never like the ayah. */
function drawNote(ctx, n, alpha, project) {
	const c = project.colors.title;
	setTextShadow(ctx, c);
	ctx.fillStyle = c;
	ctx.direction = "ltr";
	const max = W * .8;
	ctx.font = `italic 46px ${FONT_EN}`;
	const dua = n.dua ? wrap(ctx, `“${n.dua}”`.split(" "), max) : [];
	const h = 126 + (dua.length ? 60 + dua.length * 64 + 60 : 0);
	let y = H * .47 - h / 2 + (1 - alpha) * 12;
	ctx.globalAlpha = alpha;
	ctx.font = `600 64px ${FONT_UI}`;
	ctx.fillText(n.name, W / 2, y + 35, max);
	ctx.globalAlpha = alpha * .85;
	ctx.font = `500 34px ${FONT_UI}`;
	ctx.fillText(`chose ${n.ref}`, W / 2, y + 70 + 28, max);
	y += 126;
	if (dua.length) {
		ctx.save();
		ctx.shadowColor = "transparent";
		ctx.globalAlpha = alpha * .5;
		ctx.fillRect(W / 2 - 80, y + 29, 160, 2);
		ctx.restore();
		y += 60;
		ctx.globalAlpha = alpha;
		ctx.font = `italic 46px ${FONT_EN}`;
		for (const l of dua) {
			ctx.fillText(l, W / 2, y + 32);
			y += 64;
		}
		ctx.globalAlpha = alpha * .75;
		ctx.font = `500 28px ${FONT_UI}`;
		ctx.fillText(`a dua in ${n.name}’s own words`, W / 2, y + 40, max);
	}
	ctx.globalAlpha = 1;
}
/** Opacity of the ending: its lines fade in once the ayah has left (the quiet time after the last word). */
function cardAt(tl, t) {
	const s = tl.duration - tl.outro;
	if (tl.outro > 0 && t >= s) return {
		kind: "outro",
		alpha: easeOut(clamp01((t - s) / .9))
	};
	return null;
}
/** The ending's lines, centred over the background; the surah name + reference stay in their place
*  (rule 2). Several surahs (a segmented reel): the reel's title (and date) instead. */
function drawCard(ctx, alpha, project, tl) {
	const c = project.colors.title;
	if (tl.segmented) {
		setTextShadow(ctx, c);
		ctx.fillStyle = c;
		ctx.direction = "ltr";
		const cl = project.closing;
		if (cl) {
			ctx.font = `italic 68px ${FONT_EN}`;
			const title = wrap(ctx, cl.title.split(" "), W * .8);
			const lh = 88;
			let y = H * .46 - (title.length + cl.names.length * .7) * lh / 2 + (1 - alpha) * 16;
			ctx.globalAlpha = alpha;
			for (const l of title) {
				ctx.fillText(l, W / 2, y + lh / 2);
				y += lh;
			}
			ctx.save();
			ctx.shadowColor = "transparent";
			ctx.globalAlpha = alpha * .55;
			ctx.fillRect(W / 2 - 90, y + 14, 180, 2);
			ctx.restore();
			y += 30;
			ctx.globalAlpha = alpha * .85;
			ctx.font = `500 38px ${FONT_UI}`;
			for (const n of cl.names) {
				ctx.fillText(n, W / 2, y + 30, W * .84);
				y += lh * .7;
			}
		}
		ctx.globalAlpha = 1;
		return;
	}
	const top = H * .4 + (1 - alpha) * 16;
	setTextShadow(ctx, c);
	ctx.fillStyle = c;
	ctx.direction = "ltr";
	const notes = [];
	if (project.series) notes.push(`Part ${project.series.part} of ${project.series.of}`);
	if (project.showTranslation) notes.push(project.translationMode === "words" ? "Word meanings: Quran.com" : `Translation: ${tl.translation.credit}`);
	ctx.globalAlpha = alpha * .85;
	ctx.font = `500 32px ${FONT_UI}`;
	notes.forEach((x, i) => ctx.fillText(x, W / 2, top + i * 54));
	const closing = project.closing ?? (project.dedication ? {
		title: project.dedication,
		names: []
	} : null);
	if (closing) drawClosing(ctx, closing, top + notes.length * 54 + 20, alpha);
	ctx.globalAlpha = 1;
}
/** Words → lines no wider than `max` (a single over-long word gets its own line). */
function wrap(ctx, words, max, sep = " ") {
	const lines = [];
	let line = "";
	for (const w of words) {
		const next = line ? `${line}${sep}${w}` : w;
		if (line && ctx.measureText(next).width > max) {
			lines.push(line);
			line = w;
		} else line = next;
	}
	if (line) lines.push(line);
	return lines;
}
/** The closing card's extra lines (Khatm reel): a title and the members' names, inside the title-safe
*  area (rule 6), getting smaller as needed but never below a legible 24 px. User text, UI font. */
function drawClosing(ctx, c, top, alpha) {
	const max = W * .84;
	const bottom = H * .95 - 20;
	for (let size = 38; size >= 24; size -= 2) {
		ctx.font = `italic ${size + 4}px ${FONT_EN}`;
		const title = c.title ? wrap(ctx, c.title.split(" "), max) : [];
		ctx.font = `500 ${size}px ${FONT_UI}`;
		const lh = size * 1.45;
		const fits = (names) => top + (title.length + names.length) * lh + (title.length && names.length ? lh * .5 : 0) <= bottom;
		let names = wrap(ctx, c.names, max, "  ·  ");
		if (!fits(names) && size > 24) continue;
		for (let n = c.names.length - 1; !fits(names) && n > 0; n--) names = wrap(ctx, [...c.names.slice(0, n), `and ${c.names.length - n} more`], max, "  ·  ");
		let y = top + lh / 2;
		ctx.globalAlpha = alpha;
		ctx.font = `italic ${size + 4}px ${FONT_EN}`;
		for (const l of title) {
			ctx.fillText(l, W / 2, y);
			y += lh;
		}
		if (title.length) y += lh * .5;
		ctx.globalAlpha = alpha * .9;
		ctx.font = `500 ${size}px ${FONT_UI}`;
		for (const l of names) {
			ctx.fillText(l, W / 2, y);
			y += lh;
		}
		return;
	}
}
/** The user's own watermark in its strip (the layout keeps it clear of the text: rule 6). Placed at a
*  corner / the centre, or where it was dragged (`x`), always inside the title-safe width. Returns
*  the drawn rectangle (for touch). */
function drawMark(ctx, m, box, t, end) {
	const fx = markFx(m, t, end);
	const pose = markPose(m, t);
	const k = pose?.s ?? 1;
	let w = 0, hh = box.h * k;
	let img = null;
	const fontPx = Math.round(34 * m.size * k);
	if (m.kind === "logo") {
		const raw = logoImage(m.logo);
		if (!raw || !raw.width || !raw.height) return null;
		img = m.knock && m.logo && knockedLogo(m.logo) || raw;
		w = Math.min(hh * raw.width / raw.height, W * .4);
		hh = w * raw.height / raw.width;
	} else {
		ctx.save();
		ctx.font = `600 ${fontPx}px ${FONT_UI}`;
		w = Math.min(ctx.measureText(m.text).width, W * .6);
		hh = fontPx * 1.3;
		ctx.restore();
	}
	const left = m.pos === "tl" || m.pos === "bl", mid = m.pos === "bc";
	const cxAt = pose ? pose.x : m.x;
	let x0 = cxAt !== void 0 ? SAFE.x0 + cxAt * (SAFE.x1 - SAFE.x0) - w / 2 : left ? SAFE.x0 + 8 : mid ? W / 2 - w / 2 : SAFE.x1 - 8 - w;
	x0 = Math.min(Math.max(x0, SAFE.x0), SAFE.x1 - w);
	const rect = {
		x0,
		y0: box.y + (box.h - hh) / 2,
		x1: x0 + w,
		y1: box.y + (box.h + hh) / 2
	};
	if (fx.a <= .001) return rect;
	ctx.save();
	ctx.beginPath();
	ctx.rect(SAFE.x0, box.y - 4, SAFE.x1 - SAFE.x0, box.h + 8);
	ctx.clip();
	ctx.globalAlpha = m.opacity * fx.a;
	const ox = rect.x0 <= SAFE.x0 + 12 ? rect.x0 : rect.x1 >= SAFE.x1 - 12 ? rect.x1 : (rect.x0 + rect.x1) / 2;
	const cy = (rect.y0 + rect.y1) / 2;
	ctx.translate(ox + fx.dx, cy);
	ctx.scale(fx.s, fx.s);
	ctx.translate(-ox, -cy);
	if (img) {
		ctx.shadowColor = "rgba(0,0,0,0.35)";
		ctx.shadowBlur = 8 * Math.hypot(ctx.getTransform().a, ctx.getTransform().b);
		ctx.drawImage(img, rect.x0, rect.y0, w, hh);
	} else {
		setTextShadow(ctx, "#ffffff");
		ctx.fillStyle = "#ffffff";
		ctx.direction = "ltr";
		ctx.textAlign = "left";
		ctx.textBaseline = "middle";
		ctx.font = `600 ${fontPx}px ${FONT_UI}`;
		ctx.fillText(m.text, x0, cy, W * .6);
	}
	ctx.restore();
	return rect;
}
/** `media[i]` is the decoded background of `project.scenes[i]` (missing while loading: black). */
function render(ctx, t, project, tl, media, info) {
	setFrame(project.format);
	ctx.save();
	const cine = !!project.cinema;
	const spans = sceneSpans(tl.scenes, project.transition);
	const bgPose = project.motion?.bg ? fitBgPose(poseAt(project.motion.bg, t), W, H) : IDENTITY;
	const posed = bgPose !== IDENTITY;
	if (posed) {
		ctx.save();
		ctx.translate(W / 2 + bgPose.x, H / 2 + bgPose.y);
		ctx.scale(bgPose.s, bgPose.s);
		ctx.translate(-W / 2, -H / 2);
	}
	if (cine) {
		const z = drift(t, tl.duration);
		ctx.save();
		ctx.translate(W / 2, H / 2);
		ctx.scale(z, z);
		ctx.translate(-W / 2, -H / 2);
		drawScenes(ctx, t, spans, project.transition, media, project.clips);
		ctx.restore();
		const a = ayahAt(tl, t);
		if (a) soften(ctx, Math.min(smooth(clamp01((t - a.start) / .8)), smooth(clamp01((a.end - t) / .8))));
	} else drawScenes(ctx, t, spans, project.transition, media, project.clips);
	if (posed) ctx.restore();
	const tch = project.touches ?? [];
	const has = (x) => tch.includes(x);
	const am = project.amounts;
	const fin = new Finisher(ctx, t);
	if (has("ripple")) fin.ripple();
	fin.grade(project.grade, am?.grade ?? 1);
	if (has("bloom")) fin.bloom();
	const between = [
		"leak",
		"bokeh",
		"mist",
		"rain"
	].filter(has);
	if (between.length) {
		fin.flush();
		for (const x of between) ({
			leak,
			bokeh,
			mist,
			rain
		})[x](ctx, t);
	}
	if (project.vignette) fin.vignette(am?.vignette);
	if (project.grain) fin.grain(am?.grain);
	fin.scrim(am?.dark !== void 0 ? darkK(am.dark) : SCRIM_STRENGTH[project.scrim] ?? 1);
	if (has("motes") || has("snow")) {
		fin.flush();
		if (has("motes")) motes(ctx, t);
		if (has("snow")) snow(ctx, t);
	}
	if (cine) fin.dark(shade(t, tl.duration));
	fin.flush();
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	const colors = project.colors;
	const fx = project.textEffect;
	const k = TEXT_POS[project.textPos] ?? .5;
	const lay = tl.layout;
	const ayah = ayahAt(tl, t);
	const ev = ayah ? itemAt(ayah.events, t) : null;
	const page = ayah && !ev?.en ? itemAt(ayah.enPages, t) : null;
	const en = ev?.en ? {
		...ev.en,
		start: ev.start,
		end: ev.end
	} : page;
	const arH = (x) => x.lines.length * x.size * AR_LINE;
	const enH = (x) => x.lines.length * x.size * EN_LINE;
	const place = (top, bottom, h) => top + (bottom - top - h) * k;
	let arTop = 0, enTop = 0, titleTop = lay.title;
	if (project.titlePos === "below") {
		const ref = ev ? {
			ar: ev.ar,
			en
		} : nearestText(tl, t);
		const T = titleBlock(project.titleSize, project.surahName !== false);
		const hA = arH(ref.ar), hE = ref.en ? enH(ref.en) + 30 : 0;
		arTop = place(lay.text.top, lay.title + T, hA + hE + 30 + T);
		enTop = arTop + hA + 30;
		titleTop = arTop + hA + hE + 30;
	} else if (ev && ev.en) {
		arTop = place(lay.ar.top, lay.en.bottom, arH(ev.ar) + 30 + enH(ev.en));
		enTop = arTop + arH(ev.ar) + 30;
	} else {
		if (ev) arTop = place(lay.ar.top, lay.ar.bottom, arH(ev.ar));
		if (en) enTop = place(lay.en.top, lay.en.bottom, enH(en));
	}
	const T0 = titleBlock(project.titleSize, project.surahName !== false);
	let textPose = IDENTITY;
	let box = null;
	if (ev || en) {
		const below = project.titlePos === "below";
		let y0 = ev ? arTop : enTop, y1 = en ? enTop + enH(en) : arTop + (ev ? arH(ev.ar) : 0);
		if (below) y1 = titleTop + T0;
		let w = 0;
		if (ev) {
			ctx.font = `${ev.ar.size}px ${FONT_AR}`;
			for (const l of ev.ar.lines) w = Math.max(w, ctx.measureText(l).width);
		}
		if (en) {
			ctx.font = `${en.size}px ${lay.enFont}`;
			for (const l of en.lines) w = Math.max(w, ctx.measureText(l).width);
		}
		if (!ev) y0 = enTop;
		box = {
			x0: W / 2 - w / 2 - 8,
			x1: W / 2 + w / 2 + 8,
			y0,
			y1
		};
		const tr = project.motion?.text;
		const region = {
			x0: SAFE.x0,
			x1: SAFE.x1,
			y0: lay.text.top,
			y1: below ? lay.title + T0 : lay.text.bottom
		};
		const minS = Math.max(ev ? Math.min(1, 52 / ev.ar.size) : 0, en ? Math.min(1, 32 / en.size) : 0, .01);
		const b = box;
		if (tr) textPose = fitTextPose(poseAt(tr, t), b, region, minS);
		if (info) info.fitText = (p) => fitTextPose(p, b, region, minS);
	}
	const tcx = W / 2, tcy = box ? (box.y0 + box.y1) / 2 : H / 2;
	const posedText = (draw) => {
		if (textPose === IDENTITY) return draw();
		ctx.save();
		ctx.translate(tcx + textPose.x, tcy + textPose.y);
		ctx.scale(textPose.s, textPose.s);
		ctx.translate(-tcx, -tcy);
		draw();
		ctx.restore();
	};
	if (info) {
		info.textPose = textPose;
		info.bgPose = bgPose;
		const fw = W, fh = H;
		info.fitBg = (p) => fitBgPose(p, fw, fh);
		if (!box) info.fitText = (p) => p;
		info.text = box && {
			x0: tcx + textPose.x + (box.x0 - tcx) * textPose.s,
			x1: tcx + textPose.x + (box.x1 - tcx) * textPose.s,
			y0: tcy + textPose.y + (box.y0 - tcy) * textPose.s,
			y1: tcy + textPose.y + (box.y1 - tcy) * textPose.s
		};
	}
	posedText(() => {
		if (ev) {
			setTextShadow(ctx, colors.ar);
			const hl = project.highlight && ayah ? highlightAt(ayah, ev, t, colors.hl ?? "#f2c46b") : null;
			const tajweed = project.tajweed && ayah ? tajweedLines(ayah.words, ev.first, ev.ar.counts, ayah.tajweed) : null;
			drawText(ctx, fx, ev, t, {
				lines: ev.ar.lines,
				size: ev.ar.size,
				lh: AR_LINE,
				top: arTop,
				font: FONT_AR,
				dir: "rtl",
				color: colors.ar,
				opacity: 1,
				hl,
				tajweed,
				breath: cine ? breathAt(tl.breath, t) : 0
			});
		}
		if (en) {
			setTextShadow(ctx, colors.en);
			const dir = project.translationMode === "words" ? "ltr" : tl.translation.dir;
			drawText(ctx, fx, en, t, {
				lines: en.lines,
				size: en.size,
				lh: EN_LINE,
				top: enTop,
				font: lay.enFont,
				dir,
				color: colors.en,
				opacity: .92
			});
		}
	});
	if (has("caustics")) caustics(ctx, t);
	const card = cardAt(tl, t);
	if (card) drawCard(ctx, card.alpha, project, tl);
	const note = noteAt(tl, t);
	if (note) drawNote(ctx, note.note, note.alpha, project);
	const under = 1 - Math.max(tl.segmented ? card?.alpha ?? 0 : 0, note?.alpha ?? 0);
	const head = headerAyah(tl, t);
	const z = TITLE_SIZES[project.titleSize];
	const nameH = project.surahName !== false ? z.name * 1.4 : 0;
	const drawTitle = () => {
		const K = roundK(pxScale(ctx));
		const sp = sprite(`title|${W}|${nameH}|${z.name}|${z.ref}|${colors.title}|${head.surah.ar}|${head.ref}`, K, W, -40, nameH + z.ref * 1.4 + 40, (g) => {
			setTextShadow(g, colors.title);
			g.shadowBlur = 14 * K;
			g.fillStyle = colors.title;
			g.textAlign = "center";
			g.textBaseline = "middle";
			if (nameH) {
				g.direction = "rtl";
				g.font = `${z.name}px ${FONT_NAME}`;
				g.fillText(head.surah.ar, W / 2, z.name * .7);
			}
			g.direction = "ltr";
			g.font = `500 ${z.ref}px ${FONT_UI}`;
			g.globalAlpha = .9;
			g.fillText(head.ref, W / 2, nameH + z.ref * .7);
		});
		ctx.save();
		ctx.shadowColor = "transparent";
		ctx.globalAlpha = under;
		put(ctx, sp, 0, titleTop);
		ctx.restore();
	};
	if (project.titlePos === "below" && box) posedText(drawTitle);
	else drawTitle();
	if (lay.credit !== null) {
		ctx.font = `500 32px ${FONT_UI}`;
		ctx.globalAlpha = .92 * under;
		ctx.fillText(`Recited by ${reciterCredit(tl.reciter)}`, W / 2, lay.credit);
	}
	let wmRect = null;
	if (lay.watermark !== null) {
		const K = roundK(pxScale(ctx));
		const sp = sprite(`wm|${W}`, K, W, -40, 40, (g, meta) => {
			setTextShadow(g, "#ffffff");
			g.shadowBlur = 14 * K;
			g.fillStyle = "#ffffff";
			g.font = `500 26px ${FONT_UI}`;
			g.textAlign = "center";
			g.textBaseline = "middle";
			g.fillText("Ayah Studio", W / 2, 0);
			meta.push(g.measureText("Ayah Studio").width / 2);
		});
		const hw = sp.meta[0];
		const cx = project.wmX === void 0 ? W / 2 : Math.min(SAFE.x1 - hw, Math.max(SAFE.x0 + hw, SAFE.x0 + project.wmX * (SAFE.x1 - SAFE.x0)));
		ctx.save();
		ctx.shadowColor = "transparent";
		ctx.globalAlpha = .6;
		put(ctx, sp, cx - W / 2, lay.watermark);
		ctx.restore();
		wmRect = {
			x0: cx - hw,
			y0: lay.watermark - 20,
			x1: cx + hw,
			y1: lay.watermark + 20
		};
	}
	if (info) info.wm = wmRect;
	const markRect = lay.mark && markShown(project.mark) ? drawMark(ctx, project.mark, lay.mark, t, tl.duration) : null;
	if (info) info.mark = markRect;
	ctx.restore();
}
var MIN_PART = 8;
/** Where each part starts and ends (reel seconds). One part when the reel already fits. */
function statusParts(tl, limit = 90) {
	const end = tl.duration;
	if (end <= limit + .05) return [{
		from: 0,
		to: end
	}];
	const between = (a, b) => (a + Math.min(b, a + .6)) / 2;
	const ayahCuts = [];
	const groupCuts = [];
	tl.ayat.forEach((a, i) => {
		const next = tl.ayat[i + 1];
		if (next) ayahCuts.push(between(a.end, next.start));
		a.events.forEach((e, k) => {
			const n = a.events[k + 1];
			if (n && n.start >= e.end - .01) groupCuts.push(between(e.end, n.start));
		});
	});
	const parts = [];
	let at = 0;
	while (end - at > limit + .05) {
		const left = Math.ceil((end - at - .05) / limit);
		const ideal = at + (end - at) / left;
		const lo = Math.max(at + MIN_PART, end - (left - 1) * limit);
		const ok = (x) => x >= lo && x <= at + limit;
		const pick = (list) => {
			const fit = list.filter(ok);
			return fit.length ? fit.reduce((a, b) => Math.abs(b - ideal) < Math.abs(a - ideal) ? b : a) : void 0;
		};
		const loose = (list) => list.filter((x) => x > at + MIN_PART && x <= at + limit).pop();
		const cut = pick(ayahCuts) ?? pick(groupCuts) ?? loose(ayahCuts) ?? loose(groupCuts) ?? ideal;
		parts.push({
			from: at,
			to: cut
		});
		at = cut;
	}
	parts.push({
		from: at,
		to: end
	});
	return parts;
}
/** The recitation between two reel times, as its own buffer. */
function sliceAudio(buf, from, to) {
	const a = Math.max(0, Math.round(from * buf.sampleRate));
	const b = Math.min(buf.length, Math.round(to * buf.sampleRate));
	const out = new AudioBuffer({
		length: Math.max(1, b - a),
		sampleRate: buf.sampleRate,
		numberOfChannels: buf.numberOfChannels
	});
	for (let c = 0; c < buf.numberOfChannels; c++) out.copyToChannel(buf.getChannelData(c).subarray(a, b), c);
	return out;
}
var aacRegistered = false;
async function diskSink(mime) {
	try {
		const root = await navigator.storage?.getDirectory?.();
		if (!root) return null;
		for await (const [name, handle] of root.entries()) {
			if (!name.startsWith("export-") || handle.kind !== "file") continue;
			const f = await handle.getFile().catch(() => null);
			if (f && Date.now() - f.lastModified > 216e5) await root.removeEntry(name).catch(() => {});
		}
		const name = `export-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
		const fh = await root.getFileHandle(name, { create: true });
		if (typeof fh.createWritable !== "function") {
			await root.removeEntry(name).catch(() => {});
			return null;
		}
		const w = await fh.createWritable();
		return {
			target: new StreamTarget(new WritableStream({
				write: (c) => w.write({
					type: "write",
					position: c.position,
					data: c.data
				}),
				close: () => w.close(),
				abort: () => w.abort()
			}), {
				chunked: true,
				chunkSize: 4194304
			}),
			done: async () => {
				const f = await fh.getFile();
				return new Blob([f], { type: mime });
			},
			drop: async () => {
				await w.abort().catch(() => {});
				await root.removeEntry(name).catch(() => {});
			}
		};
	} catch {
		return null;
	}
}
/** Keeps the screen on while the video is made (the phone sleeping would pause it). */
function keepAwake() {
	const wl = navigator.wakeLock;
	if (!wl) return () => {};
	let lock = null;
	let on = true;
	const take = () => {
		if (on && !document.hidden) wl.request("screen").then((l) => {
			if (on) lock = l;
			else l.release();
		}, () => {});
	};
	const onVis = () => {
		if (!document.hidden && !lock) take();
		if (document.hidden) lock = null;
	};
	document.addEventListener("visibilitychange", onVis);
	take();
	return () => {
		on = false;
		document.removeEventListener("visibilitychange", onVis);
		lock?.release().catch(() => {});
		lock = null;
	};
}
async function exportVideo(o) {
	const { path } = o;
	if (path.audioCodec === "aac" && !aacRegistered && !await canEncodeAudio("aac")) {
		const { registerAacEncoder } = await __vitePreload(async () => {
			const { registerAacEncoder } = await import("./mediabunny-aac-encoder-Dg-gMjLn.js");
			return { registerAacEncoder };
		}, __vite__mapDeps([0,1,2,3]), import.meta.url);
		registerAacEncoder();
		aacRegistered = true;
	}
	setFrame(o.project.format);
	const scale = o.height * 9 / 16 / Math.min(W, H);
	const canvas = document.createElement("canvas");
	canvas.width = Math.round(W * scale);
	canvas.height = Math.round(H * scale);
	const ctx = canvas.getContext("2d", { alpha: false });
	ctx.setTransform(scale, 0, 0, scale, 0, 0);
	const mime = path.container === "mp4" ? "video/mp4" : "video/webm";
	const t0 = o.range?.from ?? 0;
	const t1 = o.range?.to ?? o.timeline.duration;
	const first = Math.round(t0 * 30);
	const frames = Math.ceil(t1 * 30) - first;
	const disk = await diskSink(mime);
	const target = disk?.target ?? new BufferTarget();
	const reserve = !!disk && path.container === "mp4";
	const output = new Output({
		format: path.container === "mp4" ? new Mp4OutputFormat({ fastStart: reserve ? "reserve" : "in-memory" }) : new WebMOutputFormat(),
		target
	});
	const video = new CanvasSource(canvas, {
		codec: path.videoCodec,
		bitrate: o.height === 1920 ? 6e6 : 35e5,
		keyFrameInterval: 2,
		fullCodecString: path.fullCodecString,
		hardwareAcceleration: path.hardware ? "prefer-hardware" : "no-preference"
	});
	const audio = new AudioBufferSource({
		codec: path.audioCodec,
		bitrate: 128e3
	});
	const audioPackets = Math.ceil((t1 - t0) * o.audio.sampleRate / 1024);
	output.addVideoTrack(video, {
		frameRate: 30,
		...reserve ? { maximumPacketCount: Math.ceil(frames * 1.34) + 8 } : {}
	});
	output.addAudioTrack(audio, reserve ? { maximumPacketCount: Math.ceil(audioPackets * 1.34) + 8 } : {});
	const cover = o.range ? void 0 : o.project.cover;
	if (cover !== void 0 && cover <= o.timeline.duration) {
		const spans0 = sceneSpans(o.timeline.scenes, o.project.transition);
		await prepareScenes(spans0, cover, o.media, o.project.clips ?? [], false, o.project.slowmo ?? 1);
		render(ctx, cover, o.project, o.timeline, o.media);
		const jpeg = await new Promise((ok) => canvas.toBlob(ok, "image/jpeg", .92));
		if (jpeg) {
			if (path.container === "mp4") output.setMetadataTags({ images: [{
				data: new Uint8Array(await jpeg.arrayBuffer()),
				mimeType: "image/jpeg",
				kind: "coverFront"
			}] });
			o.onCover?.(jpeg);
		}
	}
	const abort = () => void output.cancel();
	o.signal.addEventListener("abort", abort);
	const release = keepAwake();
	try {
		await output.start();
		await audio.add(o.range ? sliceAudio(o.audio, t0, t1) : o.audio);
		audio.close();
		const spans = sceneSpans(o.timeline.scenes, o.project.transition);
		const prep = (i) => prepareScenes(spans, (first + i) / 30, o.media, o.project.clips ?? [], false, o.project.slowmo ?? 1);
		let ready = prep(0);
		for (let i = 0; i < frames; i++) {
			if (o.signal.aborted) throw new DOMException("Export cancelled", "AbortError");
			const t = (first + i) / 30;
			await ready;
			render(ctx, t, o.project, o.timeline, o.media);
			const encoded = video.add(i / 30, 1 / 30);
			ready = i + 1 < frames ? prep(i + 1) : null;
			await encoded;
			if (i % 5 === 0) o.onProgress(i / frames);
		}
		await ready;
		video.close();
		await output.finalize();
		o.onProgress(1);
		if (disk) return await disk.done();
		return new Blob([target.buffer], { type: mime });
	} catch (e) {
		if (output.state !== "canceled" && output.state !== "finalized") await output.cancel().catch(() => {});
		await disk?.drop();
		throw e;
	} finally {
		release();
		o.signal.removeEventListener("abort", abort);
	}
}
//#endregion
//#region src/data/logos.ts
var KEY = "markLogos";
var MAX = 4;
var MAX_PX = 480;
function listLogos() {
	try {
		const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
		return Array.isArray(v) ? v.filter((x) => x && typeof x.id === "string" && typeof x.url === "string" && x.url.startsWith("data:image/")) : [];
	} catch {
		return [];
	}
}
var store = (list) => {
	try {
		localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX)));
	} catch {}
};
var decoded = /* @__PURE__ */ new Map();
/** Decode a saved logo and register it for the renderer (null: not on this device). */
function loadLogo(id) {
	if (!id) return Promise.resolve(null);
	let p = decoded.get(id);
	if (!p) {
		const logo = listLogos().find((x) => x.id === id);
		p = !logo ? Promise.resolve(null) : new Promise((resolve) => {
			const img = new Image();
			img.onload = () => {
				registerLogo(id, img);
				resolve(img);
			};
			img.onerror = () => resolve(null);
			img.src = logo.url;
		});
		decoded.set(id, p);
	}
	return p;
}
/** Read a picked image, scale it down (transparency kept), save it first in the list. */
async function addLogo(file) {
	const bmp = await createImageBitmap(file);
	const k = Math.min(1, MAX_PX / Math.max(bmp.width, bmp.height));
	const c = document.createElement("canvas");
	c.width = Math.max(1, Math.round(bmp.width * k));
	c.height = Math.max(1, Math.round(bmp.height * k));
	const g = c.getContext("2d");
	g.imageSmoothingQuality = "high";
	g.drawImage(bmp, 0, 0, c.width, c.height);
	bmp.close();
	const logo = {
		id: `l${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
		url: c.toDataURL("image/png")
	};
	store([logo, ...listLogos()]);
	registerLogo(logo.id, c);
	decoded.set(logo.id, Promise.resolve(null));
	return logo;
}
function removeLogo(id) {
	store(listLogos().filter((x) => x.id !== id));
	decoded.delete(id);
}
//#endregion
//#region src/ui/markPanel.ts
await loadStudioStrings();
var PREF = "myMark";
/** The mark saved on this device (for new reels), or none. */
function savedMark() {
	try {
		return validMark(JSON.parse(localStorage.getItem(PREF) ?? "null"));
	} catch {
		return;
	}
}
function saveMark(m) {
	const { anim: _anim, ...keep } = m;
	try {
		localStorage.setItem(PREF, JSON.stringify(keep));
	} catch {}
}
function markPanel(o) {
	const p = o.project;
	const m = p.mark ??= savedMark() ?? defaultMark();
	const set = (fn, live = false) => {
		if (o.busy()) return;
		fn(m);
		saveMark(m);
		o.changed(live);
	};
	const chips = (items, get, pick) => h("div", { class: "chips" }, ...items.map(([v, label]) => h("button", {
		class: `chip${get() === v ? " on" : ""}`,
		onclick: () => {
			if (get() !== v) pick(v);
		}
	}, label)));
	const row = (label, ...kids) => h("div", { class: "sub-row" }, h("span", { class: "muted small" }, label), ...kids);
	const note = (text) => h("p", { class: "muted small" }, text);
	const slider = (min, max, step, get, put, label, fmt) => {
		const out = h("span", { class: "clip-time" }, fmt(get()));
		const input = h("input", {
			class: "clip-slider",
			type: "range",
			min: String(min),
			max: String(max),
			step: String(step),
			value: String(get()),
			"aria-label": label
		});
		const apply = (live) => {
			const v = Number(input.value);
			out.textContent = fmt(v);
			set(() => put(v), live);
		};
		input.addEventListener("input", () => apply(true));
		input.addEventListener("change", () => apply(false));
		return [row(label, out), input];
	};
	const nodes = [row(t("mk.app"), chips([["off", t("ed.off")], ["on", t("qr.mark-small")]], () => p.watermark ? "on" : "off", (v) => {
		if (!o.busy()) {
			p.watermark = v === "on";
			o.changed();
		}
	})), row(t("mk.own"), chips([
		["off", t("mk.none")],
		["text", t("mk.text")],
		["logo", t("mk.logo")]
	], () => m.kind, (v) => set((x) => {
		x.kind = v;
		if (v === "logo" && !x.logo) x.logo = listLogos()[0]?.id;
	})))];
	if (m.kind === "text") {
		const input = h("input", {
			class: "search",
			type: "text",
			maxlength: String(40),
			placeholder: t("mk.text-ph"),
			value: m.text,
			"aria-label": t("mk.text")
		});
		input.addEventListener("change", () => {
			const v = cleanMarkText(input.value);
			input.value = v;
			if (v !== m.text) set((x) => {
				x.text = v;
			});
		});
		nodes.push(input);
	}
	if (m.kind === "logo") {
		const file = h("input", {
			type: "file",
			accept: "image/png,image/webp,image/svg+xml,image/jpeg",
			hidden: true
		});
		file.addEventListener("change", () => {
			const f = file.files?.[0];
			file.value = "";
			if (!f) return;
			if (f.size > 8388608) return toast(t("mk.too-big"));
			addLogo(f).then((logo) => set((x) => {
				x.logo = logo.id;
			}), () => toast(t("mk.unreadable")));
		});
		const logos = listLogos();
		for (const l of logos) loadLogo(l.id);
		nodes.push(h("div", { class: "mark-logos" }, ...logos.map((l) => h("div", { class: `mark-logo${m.logo === l.id ? " on" : ""}` }, h("button", {
			class: "mark-logo-pick",
			"aria-label": t("mk.use-logo"),
			onclick: () => set((x) => {
				x.logo = l.id;
			})
		}, h("img", {
			src: l.url,
			alt: ""
		})), h("button", {
			class: "mark-logo-x",
			"aria-label": t("mk.remove-logo"),
			onclick: () => {
				removeLogo(l.id);
				set((x) => {
					if (x.logo === l.id) x.logo = listLogos()[0]?.id;
				});
			}
		}, "✕"))), h("button", {
			class: "chip mark-upload",
			onclick: () => file.click()
		}, t("mk.upload")), file));
		nodes.push(row(t("mk.knock"), chips([["off", t("ed.off")], ["on", t("mk.on")]], () => m.knock ? "on" : "off", (v) => set((x) => {
			if (v === "on") x.knock = true;
			else delete x.knock;
		}))));
		nodes.push(note(t("mk.logo-note")));
	}
	const D = Math.max(1, Math.round(o.duration() * 10) / 10);
	const secs = (v) => `${v.toFixed(1)} s`;
	if (m.kind !== "off") {
		const names = {
			tl: t("mk.tl"),
			tr: t("mk.tr"),
			bl: t("mk.bl"),
			bc: t("mk.bc"),
			br: t("mk.br")
		};
		nodes.push(row(t("ed.place"), chips(MARK_POS.map((x) => [x, names[x]]), () => m.pos, (v) => set((x) => {
			x.pos = v;
			delete x.x;
		}))), ...slider(MARK_SIZE[0] * 100, MARK_SIZE[1] * 100, 5, () => Math.round(m.size * 100), (v) => {
			m.size = v / 100;
		}, t("ed.size"), (v) => `${Math.round(v)} %`), ...slider(20, 100, 5, () => Math.round(m.opacity * 100), (v) => {
			m.opacity = v / 100;
		}, t("mk.opacity"), (v) => `${Math.round(v)} %`));
		nodes.push(...slider(0, D, .1, () => Math.min(m.from ?? 0, D), (v) => {
			if (v > 0) m.from = v;
			else delete m.from;
			if (m.to !== void 0 && m.to <= v + .5) m.to = Math.min(D, v + .5);
		}, t("mk.from"), (v) => v > 0 ? secs(v) : t("mk.start")), ...slider(0, D, .1, () => Math.min(m.to ?? D, D), (v) => {
			if (v >= D) delete m.to;
			else m.to = Math.max(v, (m.from ?? 0) + .5);
		}, t("mk.to"), (v) => v >= D ? t("mk.end") : secs(v)), note(t("mk.drag-note")));
		const fxNames = {
			none: t("mk.fx-none"),
			fade: t("mk.fx-fade"),
			scale: t("mk.fx-scale"),
			zoom: t("mk.fx-zoom"),
			slide: t("mk.fx-slide")
		};
		const fxRow = (label, get, put, len, putLen, show) => {
			const nodes = [row(label, chips(MARK_FX.map((x) => [x, fxNames[x]]), () => get() ?? "none", (v) => {
				set(() => put(v));
				show();
			}))];
			if (get() && get() !== "none") nodes.push(...slider(MARK_FX_LEN[0], MARK_FX_LEN[1], .1, len, putLen, t("mk.fx-len"), secs));
			return nodes;
		};
		const showIn = () => {
			const a = m.from ?? 0;
			o.playAround(a, a + (m.lenIn ?? .6));
		};
		const showOut = () => {
			const b = m.to ?? D;
			o.playAround(b - (m.lenOut ?? .6), b);
		};
		nodes.push(...fxRow(t("mk.in"), () => m.fxIn, (v) => {
			m.fxIn = v;
		}, () => m.lenIn ?? .6, (v) => {
			m.lenIn = v;
		}, showIn), ...fxRow(t("mk.out"), () => m.fxOut, (v) => {
			m.fxOut = v;
		}, () => m.lenOut ?? .6, (v) => {
			m.lenOut = v;
		}, showOut));
		const t$2 = o.time();
		const on = markKeyAt(m, t$2) >= 0;
		const ks = m.anim?.keys.map((k) => k.t) ?? [];
		const prev = [...ks].reverse().find((x) => x < t$2 - .05), next = ks.find((x) => x > t$2 + .05);
		nodes.push(row(t("mk.keys"), h("div", { class: "chips" }, h("button", {
			class: `chip mk-key${on ? " on" : ""}`,
			onclick: () => {
				const now = o.time();
				set((x) => markKeyAt(x, now) >= 0 ? markRemoveKey(x, now) : markAddKey(x, now));
				o.refresh();
			}
		}, t(on ? "mv.key-remove" : "mv.key-add")), h("button", {
			class: "chip",
			disabled: prev === void 0,
			"aria-label": t("mv.key-prev"),
			onclick: () => {
				if (prev !== void 0) o.seek(prev);
			}
		}, "‹"), h("button", {
			class: "chip",
			disabled: next === void 0,
			"aria-label": t("mv.key-next"),
			onclick: () => {
				if (next !== void 0) o.seek(next);
			}
		}, "›"), h("button", {
			class: "chip",
			disabled: !m.anim,
			onclick: () => {
				set((x) => {
					delete x.anim;
				});
				o.refresh();
			}
		}, t("mk.keys-clear")))));
		if (m.anim) nodes.push(...slider(MARK_KEY_S[0] * 100, MARK_KEY_S[1] * 100, 5, () => Math.round((markPose(m, o.time())?.s ?? 1) * 100), (v) => markPlaced(m, o.time(), { s: v / 100 }), t("mk.size-here"), (v) => `${Math.round(v)} %`));
		nodes.push(note(t(m.anim ? "mk.keys-note-on" : "mk.keys-note")));
	}
	nodes.push(h("button", {
		class: "chip mark-clear",
		disabled: !p.watermark && m.kind === "off",
		onclick: () => {
			if (o.busy()) return;
			p.watermark = false;
			set((x) => {
				x.kind = "off";
			});
			toast(t("mk.cleared"));
		}
	}, t("mk.remove-all")), note(t("mk.note")));
	return nodes;
}
//#endregion
//#region src/ui/studioTouch.ts
function attachTouch(o) {
	const c = o.canvas;
	const pts = /* @__PURE__ */ new Map();
	let g = null;
	let centred = false;
	let mk = null;
	const hit = (r, x, y, pad) => r && x >= r.x0 - pad && x <= r.x1 + pad && y >= r.y0 - pad && y <= r.y1 + pad ? r : null;
	const markAt = (x, y) => {
		const all = [{
			r: o.info().mark,
			wm: false
		}, {
			r: o.info().wm,
			wm: true
		}];
		for (const pad of [0, 16 * unit()]) {
			const found = all.filter((c) => hit(c.r, x, y, pad)).sort((a, b) => Math.hypot(x - (a.r.x0 + a.r.x1) / 2, y - (a.r.y0 + a.r.y1) / 2) - Math.hypot(x - (b.r.x0 + b.r.x1) / 2, y - (b.r.y0 + b.r.y1) / 2));
			if (found.length) return {
				r: found[0].r,
				wm: found[0].wm
			};
		}
		return null;
	};
	const markPlace = (x, y, live) => {
		const nx = Math.min(1, Math.max(0, (x - SAFE.x0) / (SAFE.x1 - SAFE.x0)));
		const snapped = Math.abs(nx - .5) < .02 ? .5 : nx;
		if (mk?.wm) o.wmMove(snapped, live);
		else o.markMove(snapped, y < H / 2, live);
	};
	/** Frame units per CSS pixel (handles and snaps are sized for a thumb, not for the frame). */
	const unit = () => W / Math.max(1, c.getBoundingClientRect().width);
	const boxOf = (l) => l === "text" ? o.info().text : {
		x0: 0,
		y0: 0,
		x1: W,
		y1: H
	};
	/** A corner handle of the selected layer under the finger. */
	const cornerAt = (x, y) => {
		const l = o.layer();
		const b = l && boxOf(l);
		if (!l || !b) return null;
		const tol = 26 * unit();
		for (const [cx, cy] of [
			[b.x0, b.y0],
			[b.x1, b.y0],
			[b.x0, b.y1],
			[b.x1, b.y1]
		]) if (Math.hypot(x - cx, y - cy) <= tol) {
			const mx = (b.x0 + b.x1) / 2, my = (b.y0 + b.y1) / 2;
			return {
				layer: l,
				cx: mx,
				cy: my,
				d0: Math.max(1, Math.hypot(x - mx, y - my))
			};
		}
		return null;
	};
	const frameXY = (e) => {
		const r = c.getBoundingClientRect();
		return {
			x: (e.clientX - r.left) / r.width * W,
			y: (e.clientY - r.top) / r.height * H
		};
	};
	const layerAt = (x, y) => {
		const b = o.info().text;
		return b && x >= b.x0 - 24 && x <= b.x1 + 24 && y >= b.y0 - 24 && y <= b.y1 + 24 ? "text" : "bg";
	};
	const shown = (l) => l === "text" ? o.info().textPose : o.info().bgPose;
	const centre = () => {
		const [a, b] = [...pts.values()];
		return b ? {
			x: (a.x + b.x) / 2,
			y: (a.y + b.y) / 2,
			d: Math.hypot(a.x - b.x, a.y - b.y)
		} : {
			...a,
			d: 0
		};
	};
	/** Start (or restart, when a finger is added or lifted) from the pose on screen now. */
	const begin = (layer, moved) => {
		const m = centre();
		g = {
			layer,
			pose: { ...shown(layer) },
			x: m.x,
			y: m.y,
			d: m.d,
			moved
		};
	};
	let bgHint = false;
	const apply = (layer, raw) => {
		const near = layer === "text" && Math.abs(raw.x) < 14 * unit();
		if (near !== centred) {
			centred = near;
			if (near) navigator.vibrate?.(8);
		}
		const p = layer === "text" ? o.info().fitText(near ? {
			...raw,
			x: 0
		} : raw) : o.info().fitBg(raw);
		if (layer === "bg" && p.s < 1.001 && Math.hypot(raw.x, raw.y) > 40 && !bgHint) {
			bgHint = true;
			o.hint("bg-zoom");
		}
		const pr = o.project();
		pr.motion = {
			...pr.motion,
			[layer]: placed(pr.motion?.[layer], o.time(), p)
		};
		o.live();
	};
	c.addEventListener("pointerdown", (e) => {
		if (!o.enabled()) return;
		const at = frameXY(e);
		if (pts.size === 0 && !mk) {
			const hitMark = markAt(at.x, at.y);
			if (hitMark) {
				const r = hitMark.r;
				mk = {
					id: e.pointerId,
					dx: at.x - (r.x0 + r.x1) / 2,
					moved: false,
					x0: at.x,
					y0: at.y,
					wm: hitMark.wm
				};
				c.setPointerCapture(e.pointerId);
				return;
			}
		}
		if (mk) return;
		pts.set(e.pointerId, at);
		c.setPointerCapture(e.pointerId);
		if (pts.size === 1) {
			const k = cornerAt(at.x, at.y);
			if (k) {
				begin(k.layer, false);
				g.corner = {
					cx: k.cx,
					cy: k.cy,
					d0: k.d0
				};
				return;
			}
			const sel = o.layer();
			const under = layerAt(at.x, at.y);
			begin(sel === "bg" && under === "bg" ? "bg" : under, false);
		} else if (g) begin(g.layer, g.moved);
	});
	c.addEventListener("pointermove", (e) => {
		if (mk && e.pointerId === mk.id) {
			const at = frameXY(e);
			if (!mk.moved && Math.hypot(at.x - mk.x0, at.y - mk.y0) < 12 * unit()) return;
			if (!mk.moved) {
				mk.moved = true;
				o.onStart();
			}
			markPlace(at.x - mk.dx, at.y, true);
			return;
		}
		if (!g || !pts.has(e.pointerId)) return;
		pts.set(e.pointerId, frameXY(e));
		const m = centre();
		const dx = m.x - g.x, dy = m.y - g.y;
		if (!g.moved) {
			if (Math.hypot(dx, dy) < 12 && pts.size < 2) return;
			g.moved = true;
			o.onStart();
			if (o.layer() !== g.layer) o.select(g.layer);
		}
		if (g.corner && pts.size === 1) {
			const k = Math.hypot(m.x - g.corner.cx, m.y - g.corner.cy) / g.corner.d0;
			return apply(g.layer, {
				...g.pose,
				s: g.pose.s * k
			});
		}
		const s = pts.size > 1 && g.d > 0 ? g.pose.s * (m.d / g.d) : g.pose.s;
		apply(g.layer, {
			x: g.pose.x + dx,
			y: g.pose.y + dy,
			s
		});
	});
	const end = (e) => {
		if (mk && e.pointerId === mk.id) {
			const was = mk;
			if (was.moved) {
				const at = frameXY(e);
				markPlace(at.x - was.dx, at.y, false);
			}
			mk = null;
			return;
		}
		if (!pts.delete(e.pointerId) || !g) return;
		if (pts.size) return begin(g.layer, g.moved);
		const was = g;
		g = null;
		centred = false;
		if (was.moved) o.done();
		else o.select(o.layer() === was.layer ? null : was.layer);
	};
	c.addEventListener("pointerup", end);
	c.addEventListener("pointercancel", end);
	let wheelTimer = 0;
	c.addEventListener("wheel", (e) => {
		if (!o.enabled()) return;
		e.preventDefault();
		const at = frameXY(e);
		const layer = o.layer() ?? layerAt(at.x, at.y);
		if (o.layer() !== layer) o.select(layer);
		o.onStart();
		const p = shown(layer);
		apply(layer, {
			...p,
			s: p.s * (e.deltaY < 0 ? 1.04 : 1 / 1.04)
		});
		clearTimeout(wheelTimer);
		wheelTimer = window.setTimeout(() => o.done(), 300);
	}, { passive: false });
	return { 
	/** While something is being moved: show the guides (safe area, centre line). */
guides: () => g?.moved ? {
		layer: g.layer,
		centred
	} : mk?.moved ? {
		layer: "mark",
		centred: false
	} : null };
}
/** Guides while moving (preview only): the title-safe area the text keeps to, and the centre line. */
function drawGuides(ctx, centred) {
	const px = (devicePixelRatio || 1) / (Math.hypot(ctx.getTransform().a, ctx.getTransform().b) || 1);
	ctx.save();
	ctx.lineWidth = 1 * px;
	ctx.setLineDash([6 * px, 6 * px]);
	ctx.strokeStyle = "rgba(255,255,255,0.35)";
	ctx.strokeRect(SAFE.x0, SAFE.y0, SAFE.x1 - SAFE.x0, SAFE.y1 - SAFE.y0);
	ctx.setLineDash([]);
	ctx.strokeStyle = centred ? "rgba(242,196,107,0.95)" : "rgba(255,255,255,0.25)";
	ctx.lineWidth = (centred ? 2 : 1) * px;
	ctx.beginPath();
	ctx.moveTo(W / 2, 0);
	ctx.lineTo(W / 2, H);
	ctx.stroke();
	ctx.restore();
}
/** The selection frame drawn over the preview only (never exported). */
function drawSelection(ctx, layer, info) {
	const px = (devicePixelRatio || 1) / (Math.hypot(ctx.getTransform().a, ctx.getTransform().b) || 1);
	const r = layer === "text" ? info.text : {
		x0: 0,
		y0: 0,
		x1: W,
		y1: H
	};
	if (!r) return;
	const inset = layer === "bg" ? 3 * px : 0;
	ctx.save();
	ctx.lineWidth = 2 * px;
	ctx.strokeStyle = "rgba(255,255,255,0.95)";
	ctx.shadowColor = "rgba(0,0,0,0.5)";
	ctx.shadowBlur = 4;
	ctx.setLineDash([6 * px, 4 * px]);
	ctx.strokeRect(r.x0 + inset, r.y0 + inset, r.x1 - r.x0 - 2 * inset, r.y1 - r.y0 - 2 * inset);
	ctx.setLineDash([]);
	ctx.fillStyle = "#fff";
	const k = 6 * px, pad = layer === "bg" ? k + 3 * px : 0;
	for (const [x, y] of [
		[r.x0, r.y0],
		[r.x1, r.y0],
		[r.x0, r.y1],
		[r.x1, r.y1]
	]) {
		ctx.beginPath();
		ctx.arc(x + (x === r.x0 ? pad : -pad), y + (y === r.y0 ? pad : -pad), k, 0, Math.PI * 2);
		ctx.fill();
	}
	ctx.restore();
}
//#endregion
//#region src/engine/timeline.ts
var SAHIH = {
	credit: "Saheeh International",
	dir: "ltr"
};
/** Without word timings (Ayah mode only): pages follow each other, proportional to word counts. */
function proportional(units, start, end) {
	const total = units[units.length - 1][1] + 1;
	return units.map(([f]) => [
		f,
		start + (end - start) * f / total,
		0
	]);
}
function buildTimeline(ctx, o) {
	const lay = frameLayout(o.style);
	const synced = o.style.translation && o.translationMode === "words";
	const ayat = o.plan.ayat.map((p, i) => {
		const text = o.arabic[i];
		const words = displayWords(text);
		const meanings = synced ? o.meanings[i] : null;
		const english = o.style.translation && !synced ? o.english[i] : null;
		const mode = p.seq ? o.mode : "ayah";
		const enText = (f, l) => meanings.slice(f, l + 1).filter(Boolean).join(" ");
		let events;
		let enPages = [];
		if (mode === "ayah") {
			const pages = ayahPages(ctx, words, lay, english, meanings);
			const seq = p.seq ?? proportional(pages.units, p.start, p.end);
			const at = new Map(pages.units.map(([f], k) => [f, k]));
			events = timeEvents(pages.units, seq, p.end, () => false).map((e) => {
				const k = at.get(e.first);
				return {
					...e,
					ar: pages.ar[k],
					en: pages.en ? pages.en[k] : null
				};
			});
		} else {
			const sizes = lay.arSizes[mode];
			const lineSize = lay.arSizes.line[0];
			const units = mode === "line" ? lineUnits(ctx, words, lineSize) : mode === "half" ? halfUnits(ctx, words, lineSize) : wordUnits(words.length, o.wordsPerStep);
			const arFit = (f, l) => fitArabic(ctx, words.slice(f, l + 1), sizes, lay.ar);
			const enFit = (f, l) => meanings ? fitEnglish(ctx, enText(f, l), lay.en, lay.enSizes, lay.enFont) : null;
			const fits = (f, l) => arFit(f, l) !== null && (!meanings || enFit(f, l) !== null);
			events = timeEvents(units, p.seq, p.end, fits).map((e) => {
				const ar = arFit(e.first, e.last);
				const en = enFit(e.first, e.last);
				if (!ar || meanings && !en) throw new Error("Text group could not be laid out");
				return {
					...e,
					ar,
					en
				};
			});
			if (english) {
				const pages = translationPages(ctx, english, lay.en, lay.enSizes, lay.enFont);
				const starts = pages.map((_, k) => k === 0 ? p.start : p.wordStart[Math.floor(k * words.length / pages.length)]);
				enPages = pages.map((f, k) => ({
					...f,
					start: starts[k],
					end: k + 1 < pages.length ? starts[k + 1] : p.end
				}));
			}
		}
		for (const e of events) if (e.ar.lines.join(" ") !== words.slice(e.first, e.last + 1).join(" ")) throw new Error("Text grouping altered the ayah text");
		const surah = o.surahs?.[i] ?? o.surah;
		return {
			ayah: p.ayah,
			surah,
			ref: reference(surah, p.ayah),
			start: p.start,
			end: p.end,
			events,
			enPages,
			words,
			seq: p.seq
		};
	});
	return {
		duration: o.plan.duration,
		surah: o.surah,
		reciter: o.reciter,
		mode: o.mode,
		layout: lay,
		ayat,
		intro: o.plan.intro ?? 0,
		outro: o.plan.outro ?? 0,
		notes: o.notes ?? [],
		segmented: !!o.surahs,
		translation: o.translation ?? SAHIH,
		scenes: planScenes(o.sceneMode ?? "single", o.sceneCount ?? 1, o.plan.duration, o.plan.ayat, o.sceneLengths)
	};
}
//#endregion
//#region src/engine/series.ts
/** Greedy parts: ayat from..until with their recited lengths (seconds; null = estimate by words). */
function planSeries(from, lengths, target, maxAyat) {
	const parts = [];
	let a = 0;
	while (a < lengths.length) {
		let b = a, len = lengths[a];
		while (b + 1 < lengths.length && b + 1 - a + 1 <= maxAyat && len + lengths[b + 1] <= target) len += lengths[++b];
		parts.push([from + a, from + b]);
		a = b + 1;
	}
	return parts;
}
/** Seconds an ayah takes: its recited span (+ a breath) when timed, else ~0.55 s a word. */
var ayahLength = (span, words) => span ? span[1] - span[0] + .6 : words * .55 + .6;
//#endregion
//#region src/i18n/device.ts
var en$1 = {
	"dv.title": "Device check",
	"dv.checking": "Checking…",
	"dv.intro": "Can this phone make the video itself?",
	"dv.tafsir": "Tafsir beside the translation",
	"dv.errorsOn": "Error reports: on (Sentry; no account or personal data)",
	"dv.errorsOff": "Error reports: off",
	"dv.lite": "Old-phone mode",
	"dv.autoOn": "Auto (on: {why})",
	"dv.autoOff": "Auto (off: {why})",
	"dv.on": "On",
	"dv.off": "Off",
	"dv.saveData": "Data Saver is on",
	"dv.mem": "{n} GB memory",
	"dv.cores": "{n} CPU cores",
	"dv.timingsNone": "Timings: none yet (open the mushaf or the studio first).",
	"dv.timings": "Timings on this device",
	"dv.median": "median {t} ({n})",
	"dv.fpsNone": "Smoothness: open a chest or another reward moment, then come back here.",
	"dv.fps": "Smoothness of reward moments (newest · median)",
	"dv.fpsRow": "{fps} fps · slowest {ms} ms · {p}% slow",
	"dv.fpsMedian": "median {fps} fps ({n})",
	"dv.clear": "Clear",
	"dv.ua": "User agent: {ua}",
	"dv.yes": "Yes",
	"dv.no": "No",
	"dv.webcodecs": "WebCodecs available",
	"dv.aac": "AAC audio (built in)",
	"dv.opus": "Opus audio",
	"dv.path": "Export path",
	"dv.noPath": "none: this browser cannot make the video"
};
var ar$1 = {
	"dv.title": "فحص الجهاز",
	"dv.checking": "جارٍ الفحص…",
	"dv.intro": "هل يستطيع هذا الهاتف صنع الفيديو بنفسه؟",
	"dv.tafsir": "التفسير بجانب الترجمة",
	"dv.errorsOn": "تقارير الأخطاء: مفعّلة (Sentry؛ دون حساب أو بيانات شخصية)",
	"dv.errorsOff": "تقارير الأخطاء: متوقفة",
	"dv.lite": "وضع الهواتف القديمة",
	"dv.autoOn": "تلقائي (مفعّل: {why})",
	"dv.autoOff": "تلقائي (متوقف: {why})",
	"dv.on": "تشغيل",
	"dv.off": "إيقاف",
	"dv.saveData": "توفير البيانات مفعّل",
	"dv.mem": "ذاكرة {n} غيغابايت",
	"dv.cores": "{n} أنوية معالج",
	"dv.timingsNone": "الأوقات: لا شيء بعد (افتح المصحف أو الاستوديو أولًا).",
	"dv.timings": "الأوقات على هذا الجهاز",
	"dv.median": "الوسيط {t} ({n})",
	"dv.fpsNone": "السلاسة: افتح صندوقًا أو لحظة مكافأة أخرى، ثم عد إلى هنا.",
	"dv.fps": "سلاسة لحظات المكافأة (الأحدث · الوسيط)",
	"dv.fpsRow": "{fps} إطارًا/ث · أبطأ إطار {ms} م.ث · {p}% بطيء",
	"dv.fpsMedian": "الوسيط {fps} إطارًا/ث ({n})",
	"dv.clear": "مسح",
	"dv.ua": "وكيل المستخدم: {ua}",
	"dv.yes": "نعم",
	"dv.no": "لا",
	"dv.webcodecs": "WebCodecs متاح",
	"dv.aac": "صوت AAC (مدمج)",
	"dv.opus": "صوت Opus",
	"dv.path": "طريقة التصدير",
	"dv.noPath": "لا شيء: هذا المتصفح لا يستطيع صنع الفيديو"
};
function dvt(key, vars) {
	const s = (lang() === "ar" ? ar$1[key] : tr("device", key)) ?? en$1[key];
	return fill(s, vars);
}
//#endregion
//#region src/ui/debug.ts
var LABELS = {
	"WebCodecs available": "dv.webcodecs",
	"AAC audio (native)": "dv.aac",
	"Opus audio": "dv.opus",
	"Export path": "dv.path"
};
function openDebugPanel() {
	const table = h("table", { class: "caps" }, h("tr", {}, h("td", {}, dvt("dv.checking"))));
	const dialog = h("dialog", { class: "sheet" }, h("div", { class: "sheet-head" }, h("h2", {}, dvt("dv.title")), h("button", {
		class: "icon-btn",
		"aria-label": t("common.close"),
		onclick: () => dialog.close()
	}, "✕")), h("p", { class: "muted" }, dvt("dv.intro")), table, h("label", { class: "sub-row flag-row" }, h("input", {
		type: "checkbox",
		checked: feature("tafsir"),
		onchange: (e) => setFeature("tafsir", e.target.checked)
	}), h("span", {}, dvt("dv.tafsir"))), liteRow(), perfBlock(), fpsBlock(), h("p", { class: "muted small" }, dvt(errorReportsOn() ? "dv.errorsOn" : "dv.errorsOff")), h("p", { class: "muted small" }, dvt("dv.ua", { ua: navigator.userAgent })));
	dialog.addEventListener("close", () => dialog.remove());
	document.body.append(dialog);
	dialog.showModal();
	capabilities(true).then(({ rows }) => {
		table.replaceChildren(...rows.map(([label, v]) => {
			const ok = v === true || v === "hardware" || v === "software";
			const text = typeof v === "string" ? ok ? `${dvt("dv.yes")} · ${v}` : v.startsWith("none") ? dvt("dv.noPath") : v : dvt(v ? "dv.yes" : "dv.no");
			return h("tr", {}, h("td", {}, LABELS[label] ? dvt(LABELS[label]) : label), h("td", { class: typeof v === "string" && !ok ? "" : ok ? "ok" : "no" }, text));
		}));
	});
}
/** Old-phone mode (src/lite.ts): Auto (what this device gets, and why) / On / Off. */
function liteRow() {
	const auto = liteAuto();
	const why = auto.saveData ? dvt("dv.saveData") : [auto.mem ? dvt("dv.mem", { n: auto.mem }) : "", auto.cores ? dvt("dv.cores", { n: auto.cores }) : ""].filter(Boolean).join(", ");
	const row = h("div", { class: "sub-row flag-row" });
	const paint = () => {
		const cur = liteSetting();
		row.replaceChildren(h("span", {}, dvt("dv.lite")), ...[
			"auto",
			"on",
			"off"
		].map((v) => h("button", {
			class: `chip${cur === v ? " on" : ""}`,
			onclick: () => {
				setLiteSetting(v);
				paint();
			}
		}, v === "auto" ? dvt(auto.on ? "dv.autoOn" : "dv.autoOff", { why }) : dvt(v === "on" ? "dv.on" : "dv.off"))));
	};
	paint();
	return row;
}
/** Timings measured on this device (src/perf.ts): newest and median of each moment. */
function perfBlock() {
	const rows = perfSummary();
	if (!rows.length) return h("p", { class: "muted small" }, dvt("dv.timingsNone"));
	const s = (ms) => ms >= 1e4 ? `${Math.round(ms / 1e3)} s` : `${(ms / 1e3).toFixed(2)} s`;
	return h("div", {}, h("h3", { class: "small" }, dvt("dv.timings")), h("table", { class: "caps" }, ...rows.map((r) => h("tr", {}, h("td", {}, r.name), h("td", {}, `${s(r.last)}${r.n > 1 ? ` · ${dvt("dv.median", {
		t: s(r.median),
		n: r.n
	})}` : ""}`)))));
}
/** Reward moments recorded on this device: frames per second, slowest frame, share of slow frames. */
function fpsBlock() {
	const log = fpsLog();
	if (!log.length) return h("p", { class: "muted small" }, dvt("dv.fpsNone"));
	const by = /* @__PURE__ */ new Map();
	for (const e of log) by.set(e.name, [...by.get(e.name) ?? [], e]);
	const box = h("div", {}, h("h3", { class: "small" }, dvt("dv.fps")), h("table", { class: "caps" }, ...[...by].map(([name, v]) => {
		const e = v[v.length - 1];
		const med = [...v].sort((a, b) => a.fps - b.fps)[Math.floor(v.length / 2)].fps;
		return h("tr", {}, h("td", {}, name), h("td", {}, `${dvt("dv.fpsRow", {
			fps: e.fps,
			ms: e.worst,
			p: e.jank
		})}${v.length > 1 ? ` · ${dvt("dv.fpsMedian", {
			fps: med,
			n: v.length
		})}` : ""}`));
	})), h("button", {
		class: "chip",
		onclick: () => {
			clearFpsLog();
			box.replaceWith(fpsBlock());
		}
	}, dvt("dv.clear")));
	return box;
}
//#endregion
//#region src/ui/lanternProgress.ts
function lanternProgress() {
	const el = document.createElement("div");
	el.className = "lantern-progress";
	el.setAttribute("aria-hidden", "true");
	el.innerHTML = `<svg viewBox="0 0 80 120" width="80" height="120">
    <defs>
      <clipPath id="lp-body"><path d="M22 30 Q14 60 22 92 L58 92 Q66 60 58 30 Z"/></clipPath>
      <linearGradient id="lp-fill" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stop-color="#ffb85c"/><stop offset="1" stop-color="#fff1d6"/>
      </linearGradient>
    </defs>
    <path d="M40 6 V18" class="lp-string"/>
    <rect x="28" y="18" width="24" height="12" rx="3" class="lp-cap"/>
    <path d="M22 30 Q14 60 22 92 L58 92 Q66 60 58 30 Z" class="lp-paper"/>
    <rect x="10" y="92" width="60" height="62" fill="url(#lp-fill)" clip-path="url(#lp-body)" class="lp-light"/>
    <path d="M30 30 Q26 60 30 92 M50 30 Q54 60 50 92" class="lp-ribs"/>
    <rect x="28" y="92" width="24" height="10" rx="3" class="lp-cap"/>
  </svg>`;
	const light = el.querySelector(".lp-light");
	return {
		el,
		set(f) {
			const k = Math.min(1, Math.max(0, f));
			light.setAttribute("y", String(92 - 62 * k));
			el.style.setProperty("--lp", k.toFixed(3));
		}
	};
}
//#endregion
//#region src/i18n/media.ts
var en = {
	"media.search": "Search",
	"media.searchHint": "Search calm scenes…",
	"media.adding": "Adding…",
	"media.addingN": "Adding {i} of {n}…",
	"media.removeAsk": "Remove “{name}” from this device? Scenes using it show a plain colour instead.",
	"media.removeFailed": "Could not remove it",
	"media.maxDownloads": "Up to {n} downloads at a time — wait for one to finish",
	"media.fromDevice": "From device",
	"media.remove": "Remove {name}",
	"media.removeTitle": "Remove from this device",
	"media.mineEmpty": "Add your own photos and videos (calm scenes, no faces). They stay on this device and are never uploaded.",
	"media.mineNote": "Videos play without their own sound: the recitation is the only audio. Videos up to {mb} MB.",
	"media.using": "Using {mb} MB on this device.",
	"media.usingUnder": "Using under 1 MB on this device.",
	"media.notSetUp": "The free library is not set up in this build yet.",
	"media.loading": "Loading…",
	"media.videos": "Videos",
	"media.photos": "Photos",
	"media.by": "{tags} · by {user} on {site}",
	"media.saving": "Saving…",
	"media.saved": "Saved",
	"media.try": "Try {name}",
	"media.searching": "Searching…",
	"media.nothing": "Nothing found — try another word.",
	"media.more": "More",
	"media.videosBy": "Videos provided by",
	"media.photosBy": "Photos provided by",
	"media.credit": "(free to use). A picked item is saved to My media; its creator is credited on the export page. Choose calm scenes without people.",
	"media.tabPresets": "Presets",
	"media.tabMine": "My media",
	"media.tabStock": "Free library"
};
var ar = {
	"media.search": "بحث",
	"media.searchHint": "ابحث عن مشاهد هادئة…",
	"media.adding": "جارٍ الإضافة…",
	"media.addingN": "جارٍ إضافة {i} من {n}…",
	"media.removeAsk": "هل تحذف «{name}» من هذا الجهاز؟ المشاهد التي تستخدمه ستظهر بلون واحد بدلًا منه.",
	"media.removeFailed": "تعذّر الحذف",
	"media.maxDownloads": "{n} تنزيلات في وقت واحد على الأكثر، انتظر حتى ينتهي أحدها",
	"media.fromDevice": "من الجهاز",
	"media.remove": "حذف {name}",
	"media.removeTitle": "احذف من هذا الجهاز",
	"media.mineEmpty": "أضف صورك ومقاطعك (مشاهد هادئة بلا وجوه). تبقى على هذا الجهاز ولا تُرفع إلى أي مكان.",
	"media.mineNote": "تُعرض المقاطع دون صوتها: التلاوة هي الصوت الوحيد. حجم الفيديو حتى {mb} ميغابايت.",
	"media.using": "تستخدم {mb} ميغابايت على هذا الجهاز.",
	"media.usingUnder": "تستخدم أقل من 1 ميغابايت على هذا الجهاز.",
	"media.notSetUp": "المكتبة المجانية غير متاحة في هذه النسخة بعد.",
	"media.loading": "جارٍ التحميل…",
	"media.videos": "مقاطع",
	"media.photos": "صور",
	"media.by": "{tags} · من {user} على {site}",
	"media.saving": "جارٍ الحفظ…",
	"media.saved": "محفوظ",
	"media.try": "جرّب {name}",
	"media.searching": "جارٍ البحث…",
	"media.nothing": "لم نجد شيئًا، جرّب كلمة أخرى.",
	"media.more": "المزيد",
	"media.videosBy": "المقاطع مقدّمة من",
	"media.photosBy": "الصور مقدّمة من",
	"media.credit": "(مجانية الاستخدام). ما تختاره يُحفظ في وسائطي، ويُذكر صاحبه في صفحة التصدير. اختر مشاهد هادئة بلا أشخاص.",
	"media.tabPresets": "جاهزة",
	"media.tabMine": "وسائطي",
	"media.tabStock": "المكتبة المجانية"
};
/** A media picker string, with {name} placeholders filled from `vars`. */
function mdt(key, vars) {
	const s = (lang() === "ar" ? ar[key] : tr("media", key)) ?? en[key];
	return fill(s, vars);
}
//#endregion
//#region src/ui/mediaPicker.ts
var MAX_DOWNLOADS = 4;
function createMediaPicker(o) {
	let tab = "presets";
	let opts = null;
	let status = "";
	let working = false;
	let used = null;
	let avail = null;
	let source = "pixabay";
	let type = "video";
	let query = "";
	let collection = null;
	let hits = [];
	let total = 0;
	let page = 0;
	let searching = false;
	let searchError = "";
	const downloads = /* @__PURE__ */ new Map();
	const jobs = [];
	const searchInput = h("input", {
		class: "search-input",
		type: "search",
		placeholder: mdt("media.searchHint"),
		enterKeyHint: "search"
	});
	searchInput.addEventListener("input", () => {
		query = searchInput.value;
	});
	const searchBtn = h("button", {
		class: "chip on",
		type: "submit"
	}, mdt("media.search"));
	const form = h("form", {
		class: "search-row",
		onsubmit: (e) => {
			e.preventDefault();
			searchInput.blur();
			if (query.trim()) {
				collection = null;
				search();
			}
		}
	}, searchInput, searchBtn);
	const wrap = h("div", { class: "media-picker" });
	const fileInput = h("input", {
		type: "file",
		accept: "image/*,video/*",
		multiple: true,
		hidden: true
	});
	fileInput.addEventListener("change", () => {
		const files = [...fileInput.files ?? []];
		fileInput.value = "";
		if (files.length) addFiles(files);
	});
	const note = (text) => h("p", { class: "muted small" }, text);
	const setStatus = (s) => {
		status = s;
		draw();
	};
	const thumbStyle = (b) => b.kind === "color" ? `background:${b.color}` : `background-image:url("${b.thumb}")`;
	const label = (b) => b.kind === "video" ? `▶ ${b.label}` : b.label;
	function choose(id) {
		if (o.busy() || working || !opts) return;
		opts.pick(id);
	}
	async function addFiles(files) {
		if (!opts) return;
		const target = opts;
		working = true;
		const ids = [];
		for (let i = 0; i < files.length; i++) {
			setStatus(files.length > 1 ? mdt("media.addingN", {
				i: i + 1,
				n: files.length
			}) : mdt("media.adding"));
			try {
				ids.push((await importFile(files[i])).id);
			} catch (e) {
				toast(errMsg(e));
			}
		}
		working = false;
		status = "";
		o.libraryChanged();
		refreshUsage();
		for (const id of target.multiple ? ids : ids.slice(0, 1)) target.pick(id);
		draw();
	}
	async function remove(b) {
		if (o.busy() || working) return;
		if (!confirm(mdt("media.removeAsk", { name: b.label }))) return;
		try {
			await deleteMedia(b.id);
		} catch (e) {
			toast(`${mdt("media.removeFailed")}: ${errMsg(e)}`);
		}
		o.libraryChanged();
		refreshUsage();
		draw();
	}
	async function refreshUsage() {
		used = await storageUsed();
		draw();
	}
	async function search(more = false) {
		if (!collection && !query.trim()) return;
		const want = more ? page + 1 : 1;
		const ask = {
			source,
			type,
			q: query,
			collection: collection ?? void 0,
			page: want
		};
		searching = true;
		searchError = "";
		if (!more) hits = [];
		draw();
		try {
			const r = await searchStock(ask);
			if (ask.source !== source || ask.type !== type || ask.q !== query || (ask.collection ?? null) !== collection) return;
			hits = more ? [...hits, ...r.hits] : r.hits;
			total = r.total;
			page = want;
		} catch (e) {
			searchError = errMsg(e);
		}
		searching = false;
		draw();
	}
	/** Opens the library tab: learns what the proxy offers, then shows the first collection. */
	async function openStock() {
		if (avail || !stockEnabled()) return;
		avail = await stockSources();
		if (!avail.pixabay && avail.pexels) source = "pexels";
		if (!hits.length && !query && avail.collections.length) {
			collection = avail.collections[0].id;
			search();
		}
		draw();
	}
	async function pickHit(hit) {
		if (o.busy() || !opts) return;
		const id = stockId(hit);
		if (downloads.has(id)) return;
		if (downloads.size >= MAX_DOWNLOADS) return toast(mdt("media.maxDownloads", { n: MAX_DOWNLOADS }));
		const job = {
			id,
			target: opts,
			state: "busy"
		};
		jobs.push(job);
		downloads.set(id, null);
		draw();
		try {
			await downloadHit(hit, (f) => {
				const pct = Math.round(f * 100);
				if (downloads.has(id) && downloads.get(id) !== pct) {
					downloads.set(id, pct);
					draw();
				}
			});
			job.state = "done";
			o.libraryChanged();
			refreshUsage();
		} catch (e) {
			job.state = "failed";
			toast(errMsg(e));
		}
		downloads.delete(id);
		settle();
		draw();
	}
	/** Applies finished picks in the order they were tapped: each adds a scene, or — when replacing
	*  one scene — only the last one tapped is used (the others stay in My media). */
	function settle() {
		while (jobs.length && jobs[0].state !== "busy") {
			const j = jobs.shift();
			if (j.state !== "done" || o.busy()) continue;
			if (j.target.multiple || !jobs.some((k) => k.target === j.target)) j.target.pick(j.id);
		}
	}
	const tile = (b, extra) => h("div", { class: "bg-cell" }, h("button", {
		class: `bg-thumb${opts?.current === b.id ? " on" : ""}`,
		style: thumbStyle(b),
		title: (b.kind === "image" || b.kind === "video") && b.credit ? `${b.label} · by ${b.credit.author} on ${b.credit.source}` : b.label,
		onclick: () => choose(b.id)
	}, h("span", {}, label(b))), extra ?? null);
	function presets() {
		return [h("div", { class: "bg-grid" }, ...BACKGROUNDS.map((b) => tile(b)))];
	}
	function mine() {
		const items = libraryBackgrounds();
		return [
			h("div", { class: "bg-grid" }, h("div", { class: "bg-cell" }, h("button", {
				class: "bg-thumb bg-add",
				disabled: working,
				onclick: () => fileInput.click()
			}, icon("plus", 26), h("span", {}, mdt("media.fromDevice")))), ...items.map((b) => tile(b, h("div", { class: "bg-tags" }, (b.kind === "image" || b.kind === "video") && b.credit ? h("span", { class: "bg-badge" }, b.credit.source) : null, h("button", {
				class: "bg-del",
				"aria-label": mdt("media.remove", { name: b.label }),
				title: mdt("media.removeTitle"),
				onclick: () => void remove(b)
			}, "✕"))))),
			items.length ? null : note(mdt("media.mineEmpty")),
			note(mdt("media.mineNote", { mb: 250 }) + (used ? ` ${used < 1e6 ? mdt("media.usingUnder") : mdt("media.using", { mb: (used / 1e6).toFixed(0) })}` : ""))
		].filter(Boolean);
	}
	function stock() {
		if (!stockEnabled()) return [note(mdt("media.notSetUp"))];
		if (!avail) return [note(mdt("media.loading"))];
		const both = avail.pixabay && avail.pexels;
		const other = source === "pixabay" ? "pexels" : "pixabay";
		const switchTo = (v) => {
			source = v;
			hits = [];
			page = 0;
			search();
		};
		const choices = h("div", { class: "chips stock-choices" }, ...both ? ["pixabay", "pexels"].map((v) => h("button", {
			class: `chip${source === v ? " on" : ""}`,
			onclick: () => {
				if (source !== v) switchTo(v);
			}
		}, SOURCE_NAME[v])) : [], both ? h("span", { class: "chip-gap" }) : null, ...[["video", mdt("media.videos")], ["image", mdt("media.photos")]].map(([v, l]) => h("button", {
			class: `chip${type === v ? " on" : ""}`,
			onclick: () => {
				if (type !== v) {
					type = v;
					search();
				}
			}
		}, l)));
		if (document.activeElement !== searchInput) searchInput.value = query;
		searchBtn.disabled = searching;
		const ideas = h("div", { class: "chips ideas" }, ...avail.collections.length ? avail.collections.map((c) => h("button", {
			class: `chip${collection === c.id ? " on" : ""}`,
			onclick: () => {
				collection = c.id;
				query = "";
				search();
			}
		}, c.label)) : SUGGESTIONS.map((x) => h("button", {
			class: "chip",
			onclick: () => {
				collection = null;
				query = x;
				search();
			}
		}, x)));
		const owned = new Set(libraryBackgrounds().map((b) => b.id));
		const name = SOURCE_NAME[source];
		const grid = hits.length ? h("div", { class: "bg-grid" }, ...hits.map((x) => {
			const id = stockId(x);
			const dl = downloads.has(id) ? { pct: downloads.get(id) ?? null } : null;
			return h("div", { class: `bg-cell${dl ? " loading" : ""}` }, h("button", {
				class: `bg-thumb${opts?.current === id ? " on" : ""}`,
				style: `background-image:url("${x.thumb}")`,
				title: mdt("media.by", {
					tags: x.tags,
					user: x.user,
					site: name
				}),
				onclick: () => void pickHit(x)
			}, h("span", {}, x.type === "video" ? `▶ ${Math.round(x.duration ?? 0)} s` : x.user)), dl ? h("div", {
				class: "bg-progress",
				role: "progressbar",
				"aria-valuenow": String(dl.pct ?? 0)
			}, h("span", { class: "spinner" }), h("b", {}, dl.pct === null ? mdt("media.saving") : `${dl.pct}%`), h("i", { style: `width:${dl.pct ?? 0}%` })) : null, !dl && owned.has(id) ? h("div", { class: "bg-tags" }, h("span", { class: "bg-badge" }, mdt("media.saved"))) : null);
		})) : null;
		return [
			choices,
			form,
			ideas,
			searchError ? note(searchError) : null,
			searchError && both ? h("button", {
				class: "chip more",
				onclick: () => switchTo(other)
			}, mdt("media.try", { name: SOURCE_NAME[other] })) : null,
			searching && !hits.length ? note(mdt("media.searching")) : null,
			!searching && page > 0 && !hits.length && !searchError ? note(mdt("media.nothing")) : null,
			grid,
			hits.length && hits.length < total ? h("button", {
				class: "chip more",
				disabled: searching,
				onclick: () => void search(true)
			}, searching ? mdt("media.loading") : mdt("media.more")) : null,
			h("p", { class: "muted small" }, `${type === "video" ? mdt("media.videosBy") : mdt("media.photosBy")} `, h("a", {
				href: SOURCE_SITE[source],
				target: "_blank",
				rel: "noopener"
			}, name), ` ${mdt("media.credit")}`)
		].filter(Boolean);
	}
	function draw() {
		if (!opts) return;
		const tabs = [
			["presets", mdt("media.tabPresets")],
			["mine", mdt("media.tabMine")],
			["stock", mdt("media.tabStock")]
		];
		const nodes = [
			note(opts.intro),
			h("div", { class: "tabs" }, ...tabs.map(([v, l]) => h("button", {
				class: `tab${tab === v ? " on" : ""}`,
				onclick: () => {
					tab = v;
					if (v === "mine") refreshUsage();
					if (v === "stock") openStock();
					draw();
				}
			}, l))),
			status ? h("p", { class: "picker-status small" }, status) : null,
			...tab === "presets" ? presets() : tab === "mine" ? mine() : stock(),
			fileInput
		].filter((x) => !!x);
		const keep = new Set(nodes);
		for (const c of [...wrap.childNodes]) if (!keep.has(c)) c.remove();
		let ref = wrap.firstChild;
		for (const n of nodes) if (n === ref) ref = ref.nextSibling;
		else wrap.insertBefore(n, ref);
	}
	return { 
	/** The panel content for the editor (redrawn in place on every call). */
panel(p) {
		if (p.intro !== opts?.intro && p.current && backgroundById(p.current).id === p.current) tab = p.current.includes(":") ? "mine" : "presets";
		opts = p;
		draw();
		return [wrap];
	} };
}
//#endregion
//#region src/ui/reelSource.ts
async function loadReel(r, n, from, arabic, wordMap, progress) {
	if (r.mp3quran) {
		const m = await mp3quranSurah(r, n);
		const p = planQdcReel(m.timings, n, from, arabic, {});
		if (!p) throw new UncheckedRange(`${r.short}: ${n}:${from}-${from + arabic.length - 1} is not verified`);
		progress("Loading recitation…");
		return {
			plan: {
				...p,
				source: "mp3quran"
			},
			audio: await sliceAudio$1(m.audioUrl, p.clip, LEAD_IN, p.duration, m.fileDuration, m.seek)
		};
	}
	if (r.qdc !== false) try {
		const q = await qdcSurah(r.id, n);
		const p = planQdcReel(q.timings, n, from, arabic, wordMap);
		if (p) {
			progress("Loading recitation…");
			return {
				plan: p,
				audio: await sliceAudio$1(q.audioUrl, p.clip, LEAD_IN, p.duration, q.duration)
			};
		}
		console.warn(`QDC has no timing for ${n}:${from}-${from + arabic.length - 1} (reciter ${r.id}); using everyayah`);
	} catch (e) {
		console.warn(`QDC recitation failed (reciter ${r.id}); using everyayah`, e);
	}
	let done = 0;
	progress(`Loading recitation… 0/${arabic.length}`);
	const clips = await Promise.all(arabic.map((_, i) => ayahAudio(r, n, from + i).then((b) => {
		progress(`Loading recitation… ${++done}/${arabic.length}`);
		return b;
	})));
	const words = r.qdc === false ? await alignedWords(r, n) : {};
	const p = planClipReel(from, clips.map((c) => c.duration), {
		texts: arabic,
		segments: arabic.map((_, i) => words[from + i])
	});
	return {
		plan: p,
		audio: mixdown(clips, p.offsets, p.duration)
	};
}
//#endregion
//#region src/ui/spine.ts
var PAD = 16;
var RULER = 24;
var SCENES = 52;
var AUDIO = 52;
var Y_SC = 28;
var Y_AU = 88;
var HANDLE = 20;
var SNAP_PX = 8;
var thumbs = /* @__PURE__ */ new Map();
var mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
/** Ruler label: "00:03", or "00:03.2" between whole seconds when zoomed in. */
var rulerLabel = (s, every) => every >= 1 ? mmss(s) : `${mmss(s)}.${String(Math.round(s % 1 * 10) % 10)}`;
var MAX_PPS = 3e3;
var ms = (x) => Math.round(x * 1e3) / 1e3;
function createSpine(o) {
	const canvas = h("canvas", { class: "spine-canvas" });
	const zoomOut = h("button", {
		class: "spine-zoom",
		"aria-label": "Zoom out",
		onclick: () => zoom(1 / 1.5)
	}, "−");
	const zoomIn = h("button", {
		class: "spine-zoom",
		"aria-label": "Zoom in",
		onclick: () => zoom(1.5)
	}, "+");
	const el = h("div", {
		class: "spine",
		dir: "ltr",
		role: "group",
		"aria-label": "Timeline"
	}, canvas, h("div", { class: "spine-zooms" }, zoomOut, zoomIn));
	const screen = canvas.getContext("2d");
	let ctx = screen;
	const layer = document.createElement("canvas");
	const lctx = layer.getContext("2d");
	let layerLeft = 0, layerPps = 0, layerW = 0, layerDpr = 0, layerH = 0;
	let peaks = null;
	/** Max-pyramid of the peaks: level k holds the loudest of each 2^k peaks (fast when zoomed out). */
	let levels = [];
	let peakRate = 50;
	let dirty = true;
	let tracksDirty = true;
	let pps = 0;
	let left = 0;
	let drag = null;
	const pointers = /* @__PURE__ */ new Map();
	let pinch = null;
	let fling = 0;
	let height = 160;
	const Wc = () => el.clientWidth;
	const X = (s) => PAD + (s - left) * pps;
	const T = (x) => left + (x - PAD) / pps;
	const dur = () => o.timeline()?.duration ?? 0;
	/** The playhead never moves on screen: it sits in the middle and the view follows the time. */
	const follow = () => {
		if (pps) left = o.time() - (Wc() / 2 - PAD) / pps;
	};
	const clampT = (t) => Math.min(Math.max(0, t), dur());
	/** Slide the timeline under the playhead: the playback position follows. */
	function scrubTo(t, snap = true) {
		o.seek(snap ? snapScrub(clampT(t)) : clampT(t));
		follow();
		dirty = true;
	}
	function zoom(f) {
		pps = Math.min(MAX_PPS, Math.max(8, pps * f));
		follow();
		dirty = true;
	}
	const thumb = (src) => {
		let img = thumbs.get(src);
		if (!img) {
			img = new Image();
			img.onload = () => dirty = tracksDirty = true;
			img.src = src;
			thumbs.set(src, img);
		}
		return img.complete && img.naturalWidth ? img : null;
	};
	function resize() {
		const dpr = Math.min(devicePixelRatio || 1, 2);
		height = Math.max(152, el.clientHeight);
		canvas.width = Math.round(el.clientWidth * dpr);
		canvas.height = Math.round(height * dpr);
		canvas.style.height = `${height}px`;
		dirty = true;
	}
	const ro = new ResizeObserver(resize);
	ro.observe(el);
	/** Peak level per 2 ms of the reel's audio, for the waveform (fine enough to trim to the millisecond). */
	function setAudio(buf) {
		peaks = null;
		levels = [];
		dirty = tracksDirty = true;
		if (!buf) return;
		const data = buf.getChannelData(0);
		const step = Math.max(1, Math.round(buf.sampleRate / 500));
		peakRate = buf.sampleRate / step;
		const out = new Float32Array(Math.ceil(data.length / step));
		for (let i = 0; i < out.length; i++) {
			let m = 0;
			const end = Math.min(data.length, (i + 1) * step);
			for (let k = i * step; k < end; k += 2) m = Math.max(m, Math.abs(data[k]));
			out[i] = m;
		}
		let top = 0;
		for (const v of out) top = Math.max(top, v);
		if (top > 0) for (let i = 0; i < out.length; i++) out[i] /= top;
		peaks = out;
		levels = [out];
		for (let lv = out; lv.length > 1;) {
			const up = new Float32Array(Math.ceil(lv.length / 2));
			for (let i = 0; i < up.length; i++) up[i] = Math.max(lv[2 * i], lv[2 * i + 1] ?? 0);
			levels.push(up);
			lv = up;
		}
	}
	/** The loudest peak in [k0, k1): a few reads from the pyramid instead of a scan. */
	function peakMax(k0, k1) {
		if (!peaks) return 0;
		k0 = Math.max(0, k0);
		k1 = Math.min(k1, peaks.length);
		let v = 0, lv = 0;
		while (k0 < k1) {
			while (lv + 1 < levels.length && k0 % (1 << lv + 1) === 0 && k0 + (1 << lv + 1) <= k1) lv++;
			while (lv > 0 && (k0 % (1 << lv) !== 0 || k0 + (1 << lv) > k1)) lv--;
			const x = levels[lv][k0 >> lv];
			if (x > v) v = x;
			k0 += 1 << lv;
		}
		return v;
	}
	function sceneBounds() {
		if (drag?.kind === "scene-edge") return drag.bounds;
		return o.timeline().scenes.slice(1).map((s) => s.start);
	}
	/** Audio block per ayah in reel time, and the waveform offset (reel time of the committed audio). */
	function audioBlocks() {
		const p = o.plan();
		const tl = o.timeline();
		const out = p?.pieces ? p.pieces.map((x) => ({
			a: x.at,
			b: x.at + x.to - x.from,
			off: 0
		})) : tl.ayat.map((x, i) => ({
			a: i ? x.start - .2 : 0,
			b: i + 1 < tl.ayat.length ? tl.ayat[i + 1].start - .2 : tl.duration,
			off: 0
		}));
		if (drag?.kind === "audio-head") out[drag.index].a += drag.head - drag.trim.head;
		if (drag?.kind === "audio-tail") out[drag.index].b -= drag.tail - drag.trim.tail;
		if (drag?.kind === "audio-move") {
			const d = drag.gap - drag.trim.gap;
			for (let i = drag.index; i < out.length; i++) out[i] = {
				a: out[i].a + d,
				b: out[i].b + d,
				off: d
			};
		}
		return out;
	}
	function hit(x, y) {
		const tl = o.timeline();
		if (!tl) return { kind: "empty" };
		if (y < 26) return { kind: "ruler" };
		const t = T(x);
		const sel = o.selection();
		const near = (s) => Math.abs(X(s) - x) <= 30;
		if (y < 84) {
			if (x >= X(tl.duration) + 8 && x <= X(tl.duration) + 8 + SCENES) return { kind: "add" };
			const b = [
				0,
				...sceneBounds(),
				tl.duration
			];
			if (sel?.kind === "scene") {
				if (sel.index > 0 && near(b[sel.index])) return {
					kind: "scene",
					index: sel.index,
					part: "start"
				};
				if (near(b[sel.index + 1])) return {
					kind: "scene",
					index: sel.index,
					part: "end"
				};
			}
			for (let i = 0; i + 1 < b.length; i++) if (t >= b[i] && t < b[i + 1]) return {
				kind: "scene",
				index: i,
				part: "body"
			};
			return { kind: "empty" };
		}
		if (y < 148) {
			const blocks = audioBlocks();
			if (sel?.kind === "audio" && blocks[sel.index]) {
				const bl = blocks[sel.index];
				if (Math.abs(X(bl.a) + HANDLE / 2 - x) <= 26) return {
					kind: "audio",
					index: sel.index,
					part: "start"
				};
				if (Math.abs(X(bl.b) - HANDLE / 2 - x) <= 26) return {
					kind: "audio",
					index: sel.index,
					part: "end"
				};
			}
			const i = blocks.findIndex((bl) => t >= bl.a && t < bl.b);
			return i >= 0 ? {
				kind: "audio",
				index: i,
				part: "body"
			} : { kind: "empty" };
		}
		return { kind: "empty" };
	}
	function round(x, y, w, hh, r) {
		ctx.beginPath();
		ctx.roundRect(x, y, Math.max(0, w), hh, Math.min(r, Math.max(0, w) / 2));
	}
	/** CapCut-style selection: white frame with grip handles at the ends. */
	function handles(x0, x1, y, hh, start, end) {
		ctx.strokeStyle = "#fff";
		ctx.lineWidth = 2;
		round(x0, y - 1, x1 - x0, hh + 2, 4);
		ctx.stroke();
		for (const [on, x] of [[start, x0], [end, x1 - HANDLE]]) {
			if (!on) continue;
			ctx.fillStyle = "#fff";
			round(x, y - 1, HANDLE, hh + 2, 4);
			ctx.fill();
			ctx.fillStyle = "#222";
			ctx.fillRect(x + HANDLE / 2 - 3, y + hh / 2 - 9, 2, 18);
			ctx.fillRect(x + HANDLE / 2 + 1, y + hh / 2 - 9, 2, 18);
		}
	}
	/** The tracks (ruler, scenes, recitation) into the current target, `w` px wide from `left`. */
	function drawTracks(tl, w) {
		const D = tl.duration;
		const sel = o.selection();
		ctx.fillStyle = "#8b929b";
		ctx.font = "10px system-ui, sans-serif";
		ctx.textBaseline = "middle";
		const every = [
			.1,
			.2,
			.5,
			1,
			2,
			5,
			10,
			30
		].find((e) => e * pps >= 60) ?? 30;
		const dot = every / (pps * every >= 100 ? 4 : 2);
		const s0 = Math.max(0, Math.floor(T(0) / dot) * dot), s1 = Math.min(D + every, T(w));
		for (let s = s0; s <= s1 + 1e-9; s += dot) {
			const x = X(s);
			const r = Math.round(s / dot) * dot;
			if (Math.abs(r / every - Math.round(r / every)) < 1e-6) {
				ctx.textAlign = r === 0 ? "left" : "center";
				ctx.fillText(rulerLabel(r, every), x, RULER / 2);
			} else ctx.fillRect(x - 1, RULER / 2 - 1, 2, 2);
		}
		ctx.textAlign = "left";
		const ids = o.scenes();
		const scenes = sceneRects(tl);
		const moving = drag?.kind === "scene-move" ? drag : null;
		scenes.forEach((s, i) => {
			const { x0, x1 } = s;
			if (x1 < 0 || x0 > w) return;
			const bg = backgroundById(ids[s.entry] ?? "");
			ctx.save();
			if (moving?.index === i) ctx.globalAlpha = .85;
			round(x0, Y_SC, x1 - x0, SCENES, 4);
			ctx.clip();
			ctx.fillStyle = bg.kind === "color" ? bg.color : "#222";
			ctx.fillRect(x0, Y_SC, x1 - x0, SCENES);
			const img = bg.kind !== "color" ? thumb(bg.thumb) : null;
			if (img) {
				const tw = SCENES * img.naturalWidth / img.naturalHeight;
				for (let x = x0; x < x1; x += tw) if (x + tw > 0 && x < w) ctx.drawImage(img, x, Y_SC, tw, SCENES);
			}
			ctx.restore();
		});
		if (!moving && scenes.length > 1) sceneSpans(scenes, o.transition()).forEach((sp, i) => {
			if (i === scenes.length - 1) return;
			const x = X(sp.end), y = 54;
			if (x < -10 || x > w + 10) return;
			ctx.fillStyle = "#fff";
			round(x - 9, 45, 18, 18, 4);
			ctx.fill();
			ctx.fillStyle = "#222";
			ctx.beginPath();
			ctx.moveTo(x - 5, 50);
			ctx.lineTo(x, y);
			ctx.lineTo(x - 5, 58);
			ctx.closePath();
			ctx.moveTo(x + 5, 50);
			ctx.lineTo(x, y);
			ctx.lineTo(x + 5, 58);
			ctx.closePath();
			ctx.fill();
		});
		if (sel?.kind === "scene" && scenes[sel.index] && !moving) {
			const s = scenes[sel.index];
			handles(s.x0, s.x1, Y_SC, SCENES, sel.index > 0, true);
		}
		const ax = X(D) + 8;
		if (ax < w) {
			ctx.fillStyle = "#fff";
			round(ax, 37, 34, 34, 6);
			ctx.fill();
			ctx.fillStyle = "#111";
			ctx.fillRect(ax + 10, 53, 14, 2);
			ctx.fillRect(ax + 16, 47, 2, 14);
		}
		audioBlocks().forEach(({ a: a0, b: a1, off }, i) => {
			const x0 = X(a0) + 1, x1 = X(a1) - 1;
			if (x1 < 0 || x0 > w || x1 <= x0) return;
			ctx.save();
			ctx.fillStyle = "#1d4a40";
			round(x0, Y_AU, x1 - x0, AUDIO, 4);
			ctx.fill();
			ctx.clip();
			if (peaks) {
				ctx.fillStyle = "#62d2b6";
				const mid = 120;
				ctx.beginPath();
				for (let x = Math.max(0, Math.floor(x0)); x < Math.min(w, x1); x += 2) {
					const k0 = Math.floor((T(x) - off) * peakRate);
					const v = peakMax(k0, Math.max(k0 + 1, Math.floor((T(x + 2) - off) * peakRate)));
					const hh = Math.max(1, v * 34);
					ctx.rect(x, mid - hh / 2, 1.5, hh);
				}
				ctx.fill();
			}
			const seq = tl.ayat[i]?.seq;
			if (seq) {
				ctx.fillStyle = "rgba(255,255,255,.32)";
				let lastX = -1e9;
				for (const r of seq) {
					const wx = X(r[1] + off);
					if (wx - lastX < 5 || wx < x0 || wx > x1) continue;
					ctx.fillRect(wx - .5, 131, 1, 6);
					lastX = wx;
				}
			}
			const ay = o.plan()?.ayat[i];
			if (ay && sel?.kind === "audio" && sel.index === i) {
				ctx.fillStyle = "rgba(255, 214, 110, .9)";
				for (const at of [ay.start, ay.last]) ctx.fillRect(X(at + off) - .5, 104, 1, 34);
			}
			ctx.restore();
			if (sel?.kind === "audio" && sel.index === i) handles(x0, x1, Y_AU, AUDIO, true, true);
		});
	}
	/** Scene blocks in px (with a drag in progress applied). */
	function sceneRects(tl) {
		const b = [
			0,
			...sceneBounds(),
			tl.duration
		];
		const moving = drag?.kind === "scene-move" ? drag : null;
		return tl.scenes.map((s, i) => {
			const dx = moving?.index === i ? moving.dt * pps : 0;
			return {
				...s,
				start: b[i],
				end: b[i + 1],
				x0: X(b[i]) + 1 + dx,
				x1: X(b[i + 1]) - 1 + dx
			};
		});
	}
	/** What moves with the view: sticky labels, the drag readout, keyframes and the playhead. */
	function drawOverlay(tl, w) {
		const sel = o.selection();
		ctx.textBaseline = "middle";
		ctx.font = "600 10px system-ui, sans-serif";
		sceneRects(tl).forEach((s, i) => {
			if (s.x1 < 0 || s.x0 > w) return;
			const label = `${(s.end - s.start).toFixed(drag?.kind === "scene-edge" || pps >= 400 ? 3 : pps >= 60 ? 2 : 1)}s`;
			const lw = ctx.measureText(label).width + 8;
			const lx = Math.max(s.x0, 0) + 4 + (sel?.kind === "scene" && sel.index === i ? HANDLE : 0);
			if (lx + lw > s.x1) return;
			ctx.fillStyle = "rgba(0,0,0,.5)";
			round(lx, 32, lw, 15, 3);
			ctx.fill();
			ctx.fillStyle = "#fff";
			ctx.fillText(label, lx + 4, 40);
		});
		const blocks = audioBlocks();
		ctx.textBaseline = "top";
		blocks.forEach(({ a: a0, b: a1 }, i) => {
			const x0 = X(a0) + 1, x1 = X(a1) - 1;
			if (x1 < 0 || x0 > w || x1 <= x0) return;
			const pad = sel?.kind === "audio" && sel.index === i ? HANDLE : 0;
			const lx = Math.max(x0, 0) + 5 + pad;
			if (lx + 24 > x1) return;
			ctx.fillStyle = "#fff";
			ctx.fillText(`${tl.surah.n}:${tl.ayat[i].ayah}`, lx, 92);
		});
		if (drag && (drag.kind === "audio-head" || drag.kind === "audio-tail" || drag.kind === "audio-move")) {
			const bl = blocks[drag.index];
			const ay = o.plan()?.ayat[drag.index];
			const msg = drag.kind === "audio-move" ? `${drag.index ? "pause" : "quiet before"} ${drag.gap.toFixed(3)} s` : drag.kind === "audio-head" ? `silence before words ${ay ? (ay.start - bl.a).toFixed(3) : "–"} s${drag.head >= drag.trim.maxHead - .001 ? " · first word" : ""}` : `silence after words ${ay ? (bl.b - ay.last).toFixed(3) : "–"} s${drag.tail >= drag.trim.maxTail - .001 ? " · last word" : ""}`;
			ctx.font = "600 11px system-ui, sans-serif";
			const mw = ctx.measureText(msg).width + 12;
			const mx = Math.min(Math.max(4, X(drag.kind === "audio-tail" ? bl.b : bl.a) - mw / 2), w - mw - 4);
			ctx.fillStyle = "rgba(0,0,0,.75)";
			round(mx, 146, mw, 20, 4);
			ctx.fill();
			ctx.fillStyle = "#fff";
			ctx.fillText(msg, mx + 6, 150);
		}
		if (drag?.kind === "reel-end") {
			const x = X(tl.duration + drag.tail - drag.tail0);
			ctx.fillStyle = "#fff";
			ctx.fillRect(x - 1, 26, 2, 116);
			const msg = `end +${drag.tail.toFixed(1)} s after the last word`;
			ctx.font = "600 11px system-ui, sans-serif";
			const mw = ctx.measureText(msg).width + 12;
			const mx = Math.min(Math.max(4, x - mw / 2), w - mw - 4);
			ctx.fillStyle = "rgba(0,0,0,.75)";
			round(mx, 146, mw, 20, 4);
			ctx.fill();
			ctx.fillStyle = "#fff";
			ctx.fillText(msg, mx + 6, 150);
		}
		for (const k of o.keys?.() ?? []) {
			const x = X(k);
			if (x < -6 || x > w + 6) continue;
			ctx.fillStyle = "#f2c46b";
			ctx.beginPath();
			ctx.moveTo(x, 18);
			ctx.lineTo(x + 5, 23);
			ctx.lineTo(x, 28);
			ctx.lineTo(x - 5, 23);
			ctx.closePath();
			ctx.fill();
		}
		const px = Math.round(w / 2);
		ctx.fillStyle = "#fff";
		ctx.fillRect(px - 1, 2, 2, 146);
		ctx.beginPath();
		ctx.arc(px, 4, 4, 0, Math.PI * 2);
		ctx.fill();
	}
	function draw() {
		const tl = o.timeline();
		const w = Wc();
		const dpr = canvas.width / Math.max(1, w);
		screen.setTransform(dpr, 0, 0, dpr, 0, 0);
		screen.clearRect(0, 0, w, height);
		if (!tl) return;
		if (!pps) pps = Math.min(90, Math.max(30, (w / 2 - PAD) / tl.duration));
		follow();
		const span = w / pps;
		const inside = left >= layerLeft - 1e-9 && (left - layerLeft) * pps + w <= layerW * 3 + .5;
		if (tracksDirty || pps !== layerPps || w !== layerW || dpr !== layerDpr || height !== layerH || !inside) {
			tracksDirty = false;
			layerPps = pps;
			layerW = w;
			layerDpr = dpr;
			layerH = height;
			layerLeft = left - span;
			const lw = Math.round(w * 3 * dpr), lh = Math.round(height * dpr);
			if (layer.width !== lw || layer.height !== lh) {
				layer.width = lw;
				layer.height = lh;
			}
			lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			lctx.clearRect(0, 0, w * 3, height);
			const keep = left;
			left = layerLeft;
			ctx = lctx;
			try {
				drawTracks(tl, w * 3);
			} finally {
				ctx = screen;
				left = keep;
			}
		}
		const sx = Math.round((left - layerLeft) * pps * dpr);
		screen.setTransform(1, 0, 0, 1, 0, 0);
		screen.drawImage(layer, sx, 0, canvas.width, canvas.height, 0, 0, canvas.width, canvas.height);
		screen.setTransform(dpr, 0, 0, dpr, 0, 0);
		drawOverlay(tl, w);
	}
	let snapped = NaN;
	const buzz = (at) => {
		if (at !== snapped && !Number.isNaN(at)) navigator.vibrate?.(8);
		snapped = at;
	};
	/** Scrub time snapped to the nearest ayah or word start within SNAP_PX. */
	function snapScrub(tm) {
		const tl = o.timeline();
		if (!tl) return tm;
		let best = SNAP_PX / pps, to = NaN;
		const take = (x) => {
			const d = Math.abs(x - tm);
			if (d < best) {
				best = d;
				to = x;
			}
		};
		take(0);
		for (const a of tl.ayat) {
			take(a.start);
			if (pps >= 60) for (const r of a.seq ?? []) take(r[1]);
		}
		buzz(to);
		return Number.isNaN(to) ? tm : to;
	}
	const local = (e) => {
		const r = el.getBoundingClientRect();
		return {
			x: e.clientX - r.left,
			y: e.clientY - r.top
		};
	};
	function startDrag(at) {
		const tl = o.timeline();
		if (at.kind === "ruler") return {
			kind: "pan",
			t0: o.time()
		};
		if (at.kind === "scene" && at.part === "end" && at.index === tl.scenes.length - 1) return {
			kind: "reel-end",
			tail0: o.tail(),
			tail: o.tail()
		};
		if (at.kind === "scene" && at.part !== "body") return {
			kind: "scene-edge",
			index: at.part === "start" ? at.index - 1 : at.index,
			bounds: tl.scenes.slice(1).map((s) => s.start)
		};
		const sel = o.selection();
		const selected = (at.kind === "scene" || at.kind === "audio") && sel?.kind === at.kind && sel.index === at.index;
		if (at.kind === "scene" && selected && tl.scenes.length > 1) return {
			kind: "scene-move",
			index: at.index,
			dt: 0
		};
		if (at.kind === "audio" && selected) {
			const trim = o.audioTrim(at.index);
			if (trim && at.part === "start") return {
				kind: "audio-head",
				index: at.index,
				trim,
				head: trim.head
			};
			if (trim && at.part === "end") return {
				kind: "audio-tail",
				index: at.index,
				trim,
				tail: trim.tail
			};
			if (trim) return {
				kind: "audio-move",
				index: at.index,
				trim,
				gap: trim.gap
			};
		}
		return {
			kind: "pan",
			t0: o.time()
		};
	}
	el.addEventListener("pointerdown", (e) => {
		if (e.target.closest(".spine-zoom")) return;
		cancelAnimationFrame(fling);
		el.setPointerCapture(e.pointerId);
		pointers.set(e.pointerId, e.clientX);
		if (pointers.size === 2) {
			const [a, b] = [...pointers.values()];
			pinch = {
				d0: Math.abs(a - b) || 1,
				pps0: pps,
				mid: (a + b) / 2 - el.getBoundingClientRect().left
			};
			drag = null;
			return;
		}
		const p = local(e);
		drag = {
			...startDrag(hit(p.x, p.y)),
			x0: p.x,
			y0: p.y,
			moved: false,
			lastX: p.x,
			lastT: performance.now(),
			v: 0
		};
	});
	el.addEventListener("pointermove", (e) => {
		if (pointers.has(e.pointerId)) pointers.set(e.pointerId, e.clientX);
		if (pinch && pointers.size === 2) {
			const [a, b] = [...pointers.values()];
			pps = Math.min(MAX_PPS, Math.max(8, pinch.pps0 * (Math.abs(a - b) / pinch.d0)));
			follow();
			dirty = true;
			return;
		}
		if (!drag) return;
		const p = local(e);
		if (!drag.moved && Math.abs(p.x - drag.x0) < 6) return;
		if (!drag.moved) {
			o.onScrubStart();
			snapped = NaN;
		}
		drag.moved = true;
		const now = performance.now();
		drag.v = (p.x - drag.lastX) / Math.max(1, now - drag.lastT);
		drag.lastX = p.x;
		drag.lastT = now;
		const tl = o.timeline();
		const plan = o.plan();
		const dx = (p.x - drag.x0) / pps;
		const tm = Math.min(Math.max(0, T(p.x)), tl.duration);
		switch (drag.kind) {
			case "pan":
				scrubTo(drag.t0 - (p.x - drag.x0) / pps);
				break;
			case "scene-edge": {
				const k = drag.index, bs = drag.bounds;
				const lo = (k ? bs[k - 1] : 0) + 1, hi = (k + 1 < bs.length ? bs[k + 1] : tl.duration) - 1;
				let v = Math.min(Math.max(tm, lo), hi);
				if (o.snap() && plan) {
					let best = 14 / pps, snapTo = v;
					for (const s of snapPoints(plan.ayat)) if (s >= lo && s <= hi && Math.abs(s - v) < best) [best, snapTo] = [Math.abs(s - v), s];
					v = snapTo;
					buzz(best < 14 / pps ? snapTo : NaN);
				}
				bs[k] = ms(v);
				break;
			}
			case "scene-move":
				drag.dt = dx;
				break;
			case "audio-head":
				drag.head = ms(Math.min(Math.max(drag.trim.head + dx, 0), drag.trim.maxHead));
				break;
			case "audio-tail":
				drag.tail = ms(Math.min(Math.max(drag.trim.tail - dx, 0), drag.trim.maxTail));
				break;
			case "audio-move":
				drag.gap = ms(Math.min(Math.max(drag.trim.gap + dx, 0), 10));
				break;
			case "reel-end": drag.tail = Math.round(Math.min(Math.max(drag.tail0 + dx, 0), 10) * 10) / 10;
		}
		dirty = true;
		if (drag.kind !== "pan") tracksDirty = true;
	});
	const end = (e) => {
		pointers.delete(e.pointerId);
		if (pinch) {
			if (pointers.size < 2) pinch = null;
			return;
		}
		if (!drag) return;
		const d = drag;
		drag = null;
		dirty = tracksDirty = true;
		const tl = o.timeline();
		if (!tl) return;
		if (!d.moved) {
			const at = hit(d.x0, d.y0);
			if (at.kind === "add") return o.addScene();
			if (at.kind === "ruler") {
				o.onScrubStart();
				snapped = NaN;
				return scrubTo(T(d.x0));
			}
			if (at.kind === "scene" || at.kind === "audio") {
				const sel = o.selection();
				if (sel?.kind !== at.kind || sel.index !== at.index) o.select({
					kind: at.kind,
					index: at.index
				});
			} else if (at.kind === "empty") o.select(null);
			return;
		}
		switch (d.kind) {
			case "scene-edge": return o.resizeScenes(d.bounds);
			case "scene-move": {
				const mid = (tl.scenes[d.index].start + tl.scenes[d.index].end) / 2 + d.dt;
				let to = tl.scenes.findIndex((s) => mid >= s.start && mid < s.end);
				if (to < 0) to = mid < 0 ? 0 : tl.scenes.length - 1;
				if (to !== d.index) o.moveScene(d.index, to);
				return;
			}
			case "audio-head": return o.trimAudio(d.index, d.head, d.trim.tail);
			case "audio-tail": return o.trimAudio(d.index, d.trim.head, d.tail);
			case "audio-move": return o.setGap(d.index, d.gap);
			case "reel-end": return o.setTail(d.tail);
			case "pan": {
				let v = performance.now() - d.lastT < 80 ? d.v : 0;
				let last = performance.now();
				const stepFn = () => {
					const now = performance.now();
					v *= Math.pow(.995, now - last);
					if (Math.abs(v) < .02) return;
					const t = o.time() - v * (now - last) / pps;
					scrubTo(t, false);
					last = now;
					if (t <= 0 || t >= dur()) return;
					fling = requestAnimationFrame(stepFn);
				};
				fling = requestAnimationFrame(stepFn);
			}
		}
	};
	el.addEventListener("pointerup", end);
	el.addEventListener("pointercancel", end);
	el.addEventListener("wheel", (e) => {
		e.preventDefault();
		if (e.ctrlKey || e.metaKey) return zoom(e.deltaY < 0 ? 1.1 : 1 / 1.1);
		o.onScrubStart();
		scrubTo(o.time() + (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) / pps, false);
	}, { passive: false });
	let lastT = -1;
	return {
		el,
		setAudio,
		invalidate: () => dirty = tracksDirty = true,
		/** Redraw the playhead and markers only (the tracks are unchanged). */
		refresh: () => dirty = true,
		/** Redraw if something changed (call once per animation frame); follows the playhead while playing. */
		frame() {
			const t = o.time();
			if (t !== lastT) {
				lastT = t;
				dirty = true;
			}
			follow();
			if (!dirty) return;
			dirty = false;
			draw();
		},
		/** Bring time t into view (after a seek from elsewhere). */
		reveal(_t) {
			dirty = true;
		},
		dispose: () => {
			ro.disconnect();
			cancelAnimationFrame(fling);
		}
	};
}
//#endregion
//#region src/ui/editor.ts
await loadStudioStrings();
var MODES = [
	{
		value: "ayah",
		label: t("ed.ayah")
	},
	{
		value: "line",
		label: t("ed.line")
	},
	{
		value: "half",
		label: t("ed.half-line")
	},
	{
		value: "words",
		label: t("ed.words")
	}
];
/** Text effects by kind, for the effect picker. */
var EFFECT_GROUPS = [
	{
		label: t("ed.fx.motion"),
		items: [
			"fade",
			"rise",
			"descend",
			"drift",
			"still"
		]
	},
	{
		label: t("ed.fx.focus"),
		items: [
			"blur-in",
			"focus",
			"mist",
			"dissolve"
		]
	},
	{
		label: t("ed.fx.light"),
		items: [
			"glow",
			"sweep",
			"bloom"
		]
	},
	{
		label: t("ed.fx.reveal"),
		items: ["ink", "lines"]
	},
	{
		label: t("ed.fx.scale"),
		items: [
			"settle",
			"zoom",
			"push"
		]
	}
];
var TRANSITION_ICONS = {
	crossfade: "◐",
	blur: "◍",
	black: "●",
	white: "○",
	zoom: "⊕",
	leak: "☀",
	mist: "☁",
	parallax: "⇅",
	wipe: "⇠",
	iris: "◎",
	lightbloom: "✺",
	clouddrift: "☁",
	cut: "│"
};
var clock = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
/** `draftId`: reopen a saved draft (its ayat range comes from the address, which may have changed). */
async function showEditor(root, n, from, to, draftId) {
	const perfEditor = perfStart("Open studio → preview ready");
	Promise.all([document.fonts.load("80px \"UthmanicHafs\""), document.fonts.load("40px Nunito", "Aa")]).catch(() => {});
	const [s, allAr, allEn, allWbw, wordMap, , draft] = await Promise.all([
		surahMeta(n),
		surahText(n),
		surahTranslation(n, currentTranslation()),
		surahWordMeanings(n),
		loadWordMap(),
		loadLibrary(),
		draftId ? getDraft(draftId).catch(() => void 0) : void 0
	]);
	from = Math.max(1, Math.min(from || 1, s.ayahs));
	to = Math.max(from, Math.min(to || from, s.ayahs, from + 10 - 1));
	let template = null;
	if (!draftId) try {
		const v = JSON.parse(sessionStorage.getItem("reelTemplate") ?? "null");
		sessionStorage.removeItem("reelTemplate");
		if (v && typeof v.reciter === "number" && typeof v.look === "string") template = v;
	} catch {}
	const tplReciter = template && RECITERS.find((r) => r.id === template.reciter && covers(r, n));
	const project = newProject(n, from, to, tplReciter ? tplReciter.id : reciterFor(reelReciter(7), n).id);
	applyLook(project, reelLook(), isBackground);
	if (draft) restoreProject(project, draft.project, isBackground, (id) => RECITERS.some((r) => r.id === id && covers(r, n)));
	else try {
		project.mark = savedMark();
		project.tightStart = localStorage.getItem("tightStart") !== "0";
		project.cinema = localStorage.getItem("cinema") !== "0";
		project.tajweed = localStorage.getItem("tajweed") === "1";
		const fm = localStorage.getItem("format");
		if (isFormat(fm) && fm !== "9:16") project.format = fm;
		const az = Number(localStorage.getItem("arSize"));
		if (az) project.arSize = clampArSize(az);
		const sm = Number(localStorage.getItem("slowmo"));
		project.slowmo = SLOWMO.includes(sm) ? sm : 1;
	} catch {}
	const draftKey = draft?.id ?? draftId ?? newDraftId();
	const created = draft?.created ?? Date.now();
	let saveTimer = 0;
	const arabic = allAr.slice(from - 1, to);
	project.translation ??= currentTranslation();
	const englishBy = /* @__PURE__ */ new Map([[currentTranslation(), allEn.slice(from - 1, to)]]);
	let english = englishBy.get(project.translation) ?? englishBy.get(currentTranslation());
	const meanings = arabic.map((text, i) => wordMeanings(allWbw[from - 1 + i], parseSpans(wordMap[`${n}:${from + i}`]), displayWords(text).length));
	let alive = true;
	let tl = null;
	let parked = false;
	let parkedAt = null;
	let audio = null;
	/** The recitation alone (before a nature sound), for the waveform and Cinematic breath. */
	let voice = null;
	let plan = null;
	let base = null;
	const measure = document.createElement("canvas").getContext("2d");
	let media = [];
	let mediaReady = false;
	let mediaVersion = 0;
	let previewScale = 1;
	let playScale = (() => {
		try {
			const v = Number(localStorage.getItem("studioPlayScale"));
			if (v === .5 || v === .75) return v;
		} catch {}
		return liteMode() ? .75 : 1;
	})();
	let frameGap = 0, gapCount = 0, lastFrameAt = 0, lastDrawAt = 0, cap30 = false;
	let exporting = null;
	let ac = null;
	let src = null;
	let playing = false;
	let stopAt = 0;
	let t$1 = 0;
	let startCtx = 0;
	let startT = 0;
	let dirty = true;
	/** Work that can wait until the studio has opened and is idle. */
	const idle = (f) => {
		if (typeof requestIdleCallback === "function") requestIdleCallback(f, { timeout: 1500 });
		else setTimeout(f, 300);
	};
	loadLogo(project.mark?.logo).then(() => dirty = true);
	let syncText = t("ed.loadingTimings");
	let quality = exportQuality();
	let picking = null;
	let colourKey = "ar";
	let layerSel = null;
	const drawn = {
		text: null,
		textPose: IDENTITY,
		bgPose: IDENTITY,
		fitText: (p) => p,
		fitBg: (p) => p
	};
	const canvas = h("canvas", {
		class: "preview",
		width: 540,
		height: 960
	});
	const pctx = canvas.getContext("2d", {
		alpha: false,
		willReadFrequently: false
	});
	const status = h("div", { class: "stage-status" });
	const stage = h("div", { class: "stage loading" }, canvas, studioLoader(), status);
	const showPoster = () => {
		if (!stage.classList.contains("loading")) return;
		const b = backgroundById(project.scenes[0] ?? "");
		const th = b && (b.kind === "image" || b.kind === "video") ? b.thumb : "";
		stage.style.backgroundImage = th ? `url("${th}")` : "";
	};
	const firstFrameShown = () => {
		if (!stage.classList.contains("loading")) return;
		stage.classList.remove("loading");
		stage.removeAttribute("aria-busy");
		window.setTimeout(() => {
			stage.querySelector(".studio-load")?.remove();
			stage.style.backgroundImage = "";
		}, 500);
	};
	let shownFormat = "";
	const playBtn = h("button", {
		class: "ctl play",
		"aria-label": t("ed.play"),
		onclick: () => playing ? pause() : void play()
	}, icon("play", 26));
	const restartBtn = h("button", {
		class: "ctl",
		"aria-label": t("ed.restart"),
		title: t("ed.restart"),
		onclick: () => restart()
	}, icon("restart"));
	const timeLabel = h("span", {
		class: "time",
		dir: "ltr"
	}, "00:00 / 00:00");
	const undoBtn = h("button", {
		class: "ctl",
		"aria-label": t("ed.undo"),
		disabled: true,
		onclick: () => undo()
	}, icon("undo"));
	const redoBtn = h("button", {
		class: "ctl",
		"aria-label": t("ed.redo"),
		disabled: true,
		onclick: () => redo()
	}, icon("redo"));
	const fullBtn = h("button", {
		class: "ctl",
		"aria-label": t("ed.fullScreen"),
		onclick: () => setFull(!studio.classList.contains("full"))
	}, icon("full"));
	const setPlayIcon = () => {
		if (!playing) watch(false);
		playBtn.replaceChildren(icon(playing ? "pause" : "play", 26));
		playBtn.setAttribute("aria-label", t(playing ? "ed.pause" : "ed.play"));
	};
	let wasFull = false;
	let built = false;
	function watch(on) {
		if (!built || on === studio.classList.contains("watching")) return;
		if (on) {
			wasFull = studio.classList.contains("full");
			setFull(true);
		}
		studio.classList.toggle("watching", on);
		if (!on) setFull(wasFull);
	}
	stage.addEventListener("click", () => {
		if (studio.classList.contains("watching")) pause();
	});
	const onKey = (e) => {
		if (e.key === "Escape" && studio.classList.contains("watching")) pause();
	};
	document.addEventListener("keydown", onKey);
	function setFull(on) {
		studio.classList.toggle("full", on);
		fullBtn.replaceChildren(icon(on ? "unfull" : "full"));
	}
	const history = [JSON.stringify(project)];
	let hIndex = 0;
	let commitTimer = 0;
	const updateUndo = () => {
		undoBtn.disabled = hIndex === 0 && JSON.stringify(project) === history[0];
		redoBtn.disabled = hIndex >= history.length - 1;
	};
	function commit() {
		clearTimeout(commitTimer);
		commitTimer = 0;
		const json = JSON.stringify(project);
		if (json !== history[hIndex]) {
			history.splice(hIndex + 1);
			history.push(json);
			if (history.length > 80) history.shift();
			hIndex = history.length - 1;
		}
		updateUndo();
	}
	/** A small picture of the preview for the drafts list. */
	function previewThumb() {
		const c = document.createElement("canvas");
		c.width = 135;
		c.height = 240;
		const sw = Math.min(canvas.width, canvas.height * 9 / 16), sh = Math.min(canvas.height, canvas.width * 16 / 9);
		c.getContext("2d").drawImage(canvas, (canvas.width - sw) / 2, (canvas.height - sh) / 2, sw, sh, 0, 0, c.width, c.height);
		return smallImage(c, .75).then((b) => b, () => void 0);
	}
	function scheduleSave() {
		clearTimeout(saveTimer);
		saveTimer = window.setTimeout(() => void saveNow(), 800);
	}
	async function saveNow() {
		clearTimeout(saveTimer);
		saveTimer = 0;
		try {
			const thumb = await previewThumb().catch(() => void 0);
			await saveDraft({
				id: draftKey,
				project: structuredClone(project),
				created,
				updated: Date.now(),
				thumb
			});
			if (alive && location.hash.startsWith(`#/reel/${n}/`) && !location.hash.endsWith(`/${draftKey}`)) window.history.replaceState(null, "", draftHash(project, draftKey));
		} catch (e) {
			console.warn("Draft not saved", e);
		}
	}
	function restore(json) {
		const prev = project;
		const before = {
			reciter: prev.reciterId,
			scenes: JSON.stringify(prev.scenes)
		};
		const snap = JSON.parse(json);
		for (const k of Object.keys(project)) if (!(k in snap)) delete project[k];
		Object.assign(project, snap);
		selection = null;
		layerSel = null;
		loadLogo(project.mark?.logo).then(() => dirty = true);
		option = null;
		setReelLook(lookOf(project));
		if (project.reciterId !== before.reciter) {
			setReelReciter(project.reciterId);
			loadAudio();
		} else arrange();
		if (JSON.stringify(project.scenes) !== before.scenes) loadScenes();
		refreshUI();
		updateUndo();
		scheduleSave();
		dirty = true;
	}
	function undo() {
		if (exporting) return;
		commit();
		if (hIndex === 0) return;
		hIndex--;
		restore(history[hIndex]);
	}
	function redo() {
		if (exporting || hIndex >= history.length - 1) return;
		hIndex++;
		restore(history[hIndex]);
	}
	/** After any change: remember the look, record it for undo, redraw the bar/panel and the preview. */
	const changed = (rerender = true) => {
		setReelLook(lookOf(project));
		clearTimeout(commitTimer);
		commitTimer = window.setTimeout(commit, 400);
		undoBtn.disabled = false;
		if (rerender) refreshUI();
		spine.invalidate();
		scheduleSave();
		dirty = true;
	};
	const chips = (items, get, set, enabled = () => true) => h("div", { class: "chips" }, ...items.map((it) => h("button", {
		class: `chip${get() === it.value ? " on" : ""}`,
		style: it.style,
		disabled: !enabled(it.value),
		onclick: () => {
			if (get() !== it.value && !exporting) {
				set(it.value);
				changed();
			}
		}
	}, it.label)));
	const row = (label, ...kids) => h("div", { class: "sub-row" }, h("span", { class: "muted small" }, label), ...kids);
	const note = (text) => h("p", { class: "muted small" }, text);
	/** In place of options that need word timings (rule 8): one line and the way to a reciter who has them. */
	const untimed = () => h("div", { class: "untimed" }, h("p", { class: "muted small" }, t("ed.untimed")), h("button", {
		class: "chip",
		onclick: () => {
			const audioTool = TOOLS.find((x) => x.id === "audio");
			tool = audioTool;
			selection = null;
			layerSel = null;
			option = audioTool.options.find((o) => o.id === "reciter") ?? null;
			refreshUI();
		}
	}, icon("mic", 16), t("ed.pickTimed")));
	const tile = (o) => h("button", {
		class: `tile${o.on ? " on" : ""}`,
		title: o.title ?? o.label,
		onclick: () => {
			if (!exporting) o.onclick();
		}
	}, h("span", { class: "tile-art" }, o.art), h("span", { class: "tile-label" }, o.label));
	const dot = (c) => h("span", {
		class: "dot",
		style: `background:${c}`
	});
	const wordTimed = () => !!plan?.wordTimed;
	const mode = () => wordTimed() ? project.textMode : "ayah";
	const scenesChanged = () => {
		rebuild();
		loadScenes();
	};
	/** A starter nature clip becomes the reel's one scene (slow motion as the user last chose). */
	const useStarter = (id) => {
		project.scenes = [id];
		project.clips = [];
		project.sceneMode = "single";
		project.sceneLengths = [];
		fitClips();
	};
	/** Each scene entry's video settings (`clips`) follow it through every edit: one per entry. */
	const fitClips = () => {
		const c = project.clips ??= [];
		while (c.length < project.scenes.length) c.push(null);
		c.length = project.scenes.length;
		for (let i = 0; i < c.length; i++) c[i] ??= null;
		return c;
	};
	function toCustom() {
		if (!tl || project.sceneMode === "custom") return;
		const clips = fitClips();
		project.clips = tl.scenes.map((x) => clips[x.entry] ?? null);
		project.scenes = tl.scenes.map((x) => project.scenes[x.entry]);
		project.sceneLengths = tl.scenes.map((x) => x.end - x.start);
		project.sceneMode = project.scenes.length > 1 ? "custom" : "single";
	}
	function addScene(id) {
		if (project.scenes.length >= 10 && project.sceneMode !== "single") return toast(t("ed.maxScenes", { n: 10 }));
		toCustom();
		const lens = project.sceneMode === "custom" ? project.sceneLengths : [tl?.duration ?? 1];
		const sum = lens.reduce((a, b) => a + b, 0);
		fitClips().push(null);
		project.scenes.push(id);
		project.sceneLengths = [...lens, sum / lens.length];
		project.sceneMode = "custom";
		selection = {
			kind: "scene",
			index: project.scenes.length - 1
		};
		tool = null;
		option = null;
		scenesChanged();
		changed();
	}
	function removeScene(i) {
		toCustom();
		if (project.scenes.length < 2) return;
		fitClips().splice(i, 1);
		project.scenes.splice(i, 1);
		project.sceneLengths.splice(i, 1);
		if (project.scenes.length === 1) project.sceneMode = "single";
		selection = null;
		scenesChanged();
		changed();
	}
	function moveScene(i, j) {
		toCustom();
		if (j < 0 || j >= project.scenes.length || i === j) return;
		const [id] = project.scenes.splice(i, 1);
		const [len] = project.sceneLengths.splice(i, 1);
		const [clip] = fitClips().splice(i, 1);
		project.clips.splice(j, 0, clip);
		project.scenes.splice(j, 0, id);
		project.sceneLengths.splice(j, 0, len);
		selection = {
			kind: "scene",
			index: j
		};
		scenesChanged();
		changed();
	}
	/** Split scene i at the playhead into two scenes of the same background (CapCut "Split"). */
	function splitScene(i) {
		if (!tl) return;
		const sc = tl.scenes[i];
		if (!sc || t$1 - sc.start < 1 || sc.end - t$1 < 1) return toast(t("ed.splitWhere", { s: 1 }));
		if (project.scenes.length >= 10) return toast(t("ed.maxScenes", { n: 10 }));
		const v = media[sc.entry]?.video;
		const clip = fitClips()[sc.entry];
		const second = v ? {
			in: videoTime(sceneSpans(tl.scenes, project.transition)[i], t$1, clip, v.duration, project.slowmo ?? 1),
			fit: clip?.fit ?? "loop"
		} : clip;
		toCustom();
		if (project.sceneMode === "single") project.sceneLengths = [tl.duration];
		fitClips().splice(i + 1, 0, second);
		project.scenes.splice(i + 1, 0, project.scenes[i]);
		project.sceneLengths.splice(i, 1, t$1 - sc.start, sc.end - t$1);
		project.sceneMode = "custom";
		selection = {
			kind: "scene",
			index: i + 1
		};
		scenesChanged();
		changed();
	}
	const sceneAtPlayhead = () => Math.max(0, tl?.scenes.findIndex((x) => t$1 >= x.start && t$1 < x.end) ?? 0);
	/** Background picker (presets, the device's library, Pixabay / Pexels): add a new scene (replace = null), or replace scene `replace`. */
	const picker = createMediaPicker({
		busy: () => !!exporting,
		libraryChanged: () => {
			loadScenes();
			spine.invalidate();
		}
	});
	function bgPicker(replace) {
		return picker.panel({
			intro: replace !== null ? t("ed.pickFor", { n: replace + 1 }) : t("ed.pickAdd"),
			current: replace !== null ? project.scenes[tl?.scenes[replace]?.entry ?? replace] ?? null : null,
			multiple: replace === null,
			pick: (id) => {
				if (exporting || !alive) return;
				if (replace === null) return addScene(id);
				if (project.sceneMode === "ayah" && project.scenes.length < (tl?.scenes.length ?? 0)) toCustom();
				const k = project.sceneMode === "custom" || project.sceneMode === "single" ? replace : tl?.scenes[replace]?.entry ?? replace;
				if (k >= project.scenes.length) return;
				project.scenes[k] = id;
				fitClips()[k] = null;
				scenesChanged();
				changed();
			}
		});
	}
	/** A value in seconds with −100/−10/+10/+100 ms steps (hold to repeat) and a box to type it exactly.
	*  The nodes stay while the panel redraws, so a held button keeps repeating and the keyboard stays open. */
	function stepper(get, set, label) {
		const input = h("input", {
			class: "tune-input",
			type: "number",
			inputMode: "decimal",
			step: "0.001",
			min: "0",
			"aria-label": `${label} in seconds`
		});
		input.addEventListener("change", () => {
			const v = Number(input.value.replace(",", "."));
			if (Number.isFinite(v) && !exporting) set(v);
			update();
		});
		input.addEventListener("keydown", (e) => {
			if (e.key === "Enter") input.blur();
		});
		const btn = (d, text) => {
			const b = h("button", {
				class: "chip tune-step",
				type: "button",
				"aria-label": `${d > 0 ? "Longer" : "Shorter"} by ${Math.abs(d * 1e3)} ms`
			}, text);
			let timer = 0;
			const stop = () => {
				clearTimeout(timer);
				timer = 0;
			};
			const step = () => {
				if (!exporting) set(get() + d);
			};
			b.addEventListener("pointerdown", (e) => {
				e.preventDefault();
				stop();
				let delay = 450;
				const go = () => {
					step();
					timer = window.setTimeout(go, delay);
					delay = Math.max(50, delay * .75);
				};
				go();
			});
			for (const ev of [
				"pointerup",
				"pointerleave",
				"pointercancel"
			]) b.addEventListener(ev, stop);
			b.addEventListener("click", (e) => {
				if (e.detail === 0) step();
			});
			return b;
		};
		const update = () => {
			if (document.activeElement !== input) input.value = get().toFixed(3);
		};
		update();
		return {
			node: h("div", { class: "tune-row" }, btn(-.1, "−100"), btn(-.01, "−10"), h("label", { class: "tune-value" }, input, h("span", {}, "s")), btn(.01, "+10"), btn(.1, "+100")),
			update
		};
	}
	let tuneCache = null;
	function cachedTune(key, make) {
		if (tuneCache?.key !== key) tuneCache = {
			key,
			...make()
		};
		tuneCache.update();
		return tuneCache.nodes;
	}
	const listenBtn = (around) => h("button", {
		class: "chip",
		type: "button",
		onclick: () => {
			const r = around();
			if (r) playAround(r[0], r[1]);
		}
	}, "▶ Listen");
	/** Selected ayah → the silence before it and after it, to the millisecond. */
	function audioTune(i) {
		const count = base?.plan.ayat.length ?? 0;
		if (!base || i >= count) return [note(t("ed.loading-the-recitation"))];
		const ref = (k) => `${n}:${ayahNo(k)}`;
		return cachedTune(`audio:${i}:${from}-${to}:${count}`, () => {
			const parts = [];
			const section = (title, get, set, range, around) => {
				const st = stepper(get, set, title);
				const hint = h("p", { class: "muted small tune-hint" });
				parts.push({
					node: h("div", { class: "tune" }, h("div", { class: "tune-head" }, h("b", {}, title), listenBtn(around)), st.node, hint),
					update: () => {
						st.update();
						const [lo, hi] = range();
						hint.textContent = hi < 29 ? `From ${lo.toFixed(3)} s to ${hi.toFixed(3)} s.` : `At least ${lo.toFixed(3)} s, so no word is cut.`;
					}
				});
			};
			const gapAt = (k) => plan ? [plan.ayat[k - 1].last, plan.ayat[k].start] : null;
			if (i === 0) section(t("ed.silence-at-the-start"), () => silenceBefore(0), (v) => setSilenceBefore(0, v), () => silenceBeforeRange(0), () => plan ? [0, plan.ayat[0].start] : null);
			else section(t("ed.silenceBetween", {
				a: ref(i - 1),
				b: ref(i)
			}), () => silenceBefore(i), (v) => setSilenceBefore(i, v), () => silenceBeforeRange(i), () => gapAt(i));
			if (i < count - 1) section(t("ed.silenceBetween", {
				a: ref(i),
				b: ref(i + 1)
			}), () => silenceBefore(i + 1), (v) => setSilenceBefore(i + 1, v), () => silenceBeforeRange(i + 1), () => gapAt(i + 1));
			else section(t("ed.silence-at-the-end"), silenceEnd, setSilenceEnd, silenceEndRange, () => plan ? [plan.ayat[count - 1].last, plan.duration - (plan.outro ?? 0)] : null);
			return {
				nodes: [note(t("ed.set-each-silence-to-the-millisecond-tap-")), ...parts.map((x) => x.node)],
				update: () => parts.forEach((x) => x.update())
			};
		});
	}
	/** Selected scene → its exact length (the neighbour after it — or before the last one — gives way). */
	function sceneTune(i) {
		if (!tl || tl.scenes.length < 2) return [note(t("ed.add-another-scene-to-change-lengths"))];
		return cachedTune(`scene:${i}:${tl.scenes.length}`, () => {
			const k = () => i < (tl?.scenes.length ?? 0) - 1 ? i : i - 1;
			const len = () => {
				const sc = tl.scenes[i];
				return sc ? sc.end - sc.start : 0;
			};
			const set = (v) => {
				if (!tl) return;
				const bounds = tl.scenes.slice(1).map((x) => x.start);
				const b = k(), lo = (b ? bounds[b - 1] : 0) + 1, hi = (b + 1 < bounds.length ? bounds[b + 1] : tl.duration) - 1;
				const sc = tl.scenes[i];
				const at = b === i ? sc.start + v : sc.end - v;
				bounds[b] = ms(Math.min(Math.max(at, lo), hi));
				resizeScenes(bounds);
			};
			const st = stepper(len, set, t("ed.scene-length"));
			const where = h("p", { class: "muted small tune-hint" });
			return {
				nodes: [h("div", { class: "tune" }, h("div", { class: "tune-head" }, h("b", {}, t("ed.sceneNLength", { n: i + 1 })), listenBtn(() => {
					const sc = tl?.scenes[k()];
					return sc ? [sc.end, sc.end] : null;
				})), st.node, where), note(t("ed.sceneMin", { s: 1 }))],
				update: () => {
					st.update();
					const sc = tl?.scenes[k()];
					where.textContent = sc ? `${i < (tl?.scenes.length ?? 0) - 1 ? "Changes to the next scene" : "Starts"} at ${sc.end.toFixed(3)} s.` : "";
				}
			};
		});
	}
	/** A scene's video: where it starts, and how a clip shorter than the scene fills it. */
	const secs = (x) => `${Math.floor(x / 60)}:${(x % 60).toFixed(1).padStart(4, "0")}`;
	function videoPanel(i) {
		const sc = tl?.scenes[i];
		const v = sc && media[sc.entry]?.video;
		if (!tl || !sc || !v) return [note(t("ed.this-scene-is-a-photo-or-a-colour-photos"))];
		const span = sceneSpans(tl.scenes, project.transition)[i];
		const D = v.duration, slot = span.to - span.from;
		const clip = () => fitClips()[sc.entry] ?? {
			in: 0,
			fit: "loop"
		};
		const start = () => clipIn(clip(), D);
		const label = h("span", { class: "clip-time" });
		const info = h("p", { class: "muted small" });
		const show = () => {
			const avail = D - start();
			label.textContent = `${secs(start())} / ${secs(D)}`;
			info.textContent = avail >= slot ? `The scene uses ${slot.toFixed(1)} s of the clip, from ${secs(start())}.` : `From here the clip lasts ${avail.toFixed(1)} s, shorter than the scene (${slot.toFixed(1)} s): ` + (clip().fit === "loop" ? "it plays again from the start point." : clip().fit === "slow" ? `it plays at ${Math.round(Math.max(MIN_RATE, avail / slot) * 100)}% speed${avail / slot < .25 ? ", then loops" : ""}.` : "it stops on its last frame.");
		};
		const slider = h("input", {
			class: "clip-slider",
			type: "range",
			min: "0",
			max: String(Math.max(0, D - .1).toFixed(1)),
			step: "0.1",
			value: String(start())
		});
		slider.addEventListener("input", () => {
			if (exporting) return;
			pause();
			fitClips()[sc.entry] = {
				...clip(),
				in: Number(slider.value)
			};
			t$1 = Math.min(sc.end - .05, 2 * sc.start - span.from);
			spine.reveal(t$1);
			show();
			changed(false);
		});
		slider.addEventListener("change", () => changed());
		show();
		const short = D - start() < slot;
		return [
			row(t("ed.start-from"), label),
			slider,
			short ? row(t("ed.clip-too-short"), chips(CLIP_FITS.map((c) => ({
				...c,
				label: tOr(`clip.${c.value}`, c.label)
			})), () => clip().fit, (f) => {
				fitClips()[sc.entry] = {
					...clip(),
					fit: f
				};
			})) : null,
			info,
			project.sceneMode === "ayah" && project.scenes.length < tl.scenes.length ? note(t("ed.this-video-repeats-in-other-scenes-they-")) : null,
			note(t("ed.background-videos-play-without-their-own"))
		].filter(Boolean);
	}
	function resizeScenes(bounds) {
		if (!tl || exporting) return;
		toCustom();
		const edges = [
			0,
			...bounds,
			tl.duration
		];
		project.sceneLengths = edges.slice(1).map((e, i) => e - edges[i]);
		project.sceneMode = "custom";
		rebuild();
		changed();
	}
	const ayahNo = (i) => from + i;
	function audioTrim(i) {
		if (!base) return null;
		const [maxHead, maxTail] = trimLimits(base.plan, i);
		const [head, tail] = project.trims[ayahNo(i)] ?? [0, 0];
		return {
			head: i === 0 && project.tightStart ? maxHead : Math.min(head, maxHead),
			tail: Math.min(tail, maxTail),
			maxHead,
			maxTail,
			gap: i > 0 ? Math.max(0, project.pause + (project.gaps[ayahNo(i)] ?? 0)) : project.lead ?? 0
		};
	}
	const ms = (x) => Math.round(x * 1e3) / 1e3;
	function trimAudio(i, head, tail) {
		if (i === 0 && project.tightStart && Math.abs(head - audioTrim(0).maxHead) > 5e-4) setTightStart(false);
		project.trims[ayahNo(i)] = [ms(head), ms(tail)];
		arrange();
		changed();
	}
	function setGap(i, gap) {
		if (i === 0) return setLead(gap);
		project.gaps[ayahNo(i)] = ms(gap - project.pause);
		arrange();
		changed();
	}
	/** The recording's own silence around ayah i's words (before any trim): [before, after]. */
	function natural(i) {
		const [a, b] = audioSpans(base.plan)[i];
		const A = base.plan.ayat[i];
		return [(i === 0 ? voiceStart(base.plan) : A.start) - a, b - A.last];
	}
	/** Silence before ayah i's first word (from the previous ayah's last word; for the first ayah, from the start). */
	function silenceBefore(i) {
		const tr = audioTrim(i);
		if (i === 0) return natural(0)[0] - tr.head;
		return natural(i - 1)[1] - audioTrim(i - 1).tail + tr.gap + natural(i)[0] - tr.head;
	}
	const silenceEnd = () => {
		const k = base.plan.ayat.length - 1;
		return natural(k)[1] - audioTrim(k).tail;
	};
	/** The shortest silence before ayah i (every word kept whole) and the longest. */
	function silenceBeforeRange(i) {
		const tr = audioTrim(i);
		if (i === 0) return [natural(0)[0] - tr.maxHead, natural(0)[0]];
		return [natural(i - 1)[1] - audioTrim(i - 1).maxTail + natural(i)[0] - tr.maxHead, 30];
	}
	const silenceEndRange = () => {
		const k = base.plan.ayat.length - 1;
		return [natural(k)[1] - audioTrim(k).maxTail, natural(k)[1]];
	};
	/** Make the silence before ayah i exactly `v` seconds: trim the recording's silence (evenly from both
	*  sides of the cut) when shorter than it, add a pause when longer. */
	function setSilenceBefore(i, v) {
		const [lo, hi] = silenceBeforeRange(i);
		v = ms(Math.min(Math.max(v, lo), hi));
		const tr = audioTrim(i);
		if (i === 0) {
			setTightStart(false);
			project.trims[ayahNo(0)] = [ms(natural(0)[0] - v), ms(tr.tail)];
		} else {
			const prev = audioTrim(i - 1);
			const own = natural(i - 1)[1] + natural(i)[0];
			let head = 0, tail = 0;
			const cut = Math.max(0, own - v);
			tail = Math.min(prev.maxTail, cut / 2);
			head = Math.min(tr.maxHead, cut - tail);
			tail = Math.min(prev.maxTail, cut - head);
			project.trims[ayahNo(i - 1)] = [ms(prev.head), ms(tail)];
			project.trims[ayahNo(i)] = [ms(head), ms(tr.tail)];
			project.gaps[ayahNo(i)] = ms(Math.max(0, v - own) - project.pause);
		}
		arrange();
		changed();
	}
	function setSilenceEnd(v) {
		const k = base.plan.ayat.length - 1;
		const [lo, hi] = silenceEndRange();
		project.trims[ayahNo(k)] = [ms(audioTrim(k).head), ms(natural(k)[1] - Math.min(Math.max(v, lo), hi))];
		arrange();
		changed();
	}
	/** Trim every silence to the minimum (start, end and between ayat), CapCut's "remove silences". */
	function removeSilences(only) {
		if (!base) return;
		for (let i = 0; i < base.plan.ayat.length; i++) {
			if (only !== void 0 && i !== only) continue;
			const [mh, mt] = trimLimits(base.plan, i);
			project.trims[ayahNo(i)] = [ms(mh), ms(mt)];
			if (only === void 0 && i > 0) project.gaps[ayahNo(i)] = -project.pause;
		}
		if (only === void 0) project.pause = 0;
		arrange();
		changed();
		toast(t("ed.silencesTrimmed"));
	}
	/** Start on the first word (only the reel's start); remembered on this device for the next reel. */
	function setTightStart(on) {
		project.tightStart = on;
		try {
			localStorage.setItem("tightStart", on ? "1" : "0");
		} catch {}
	}
	/** Cinematic touches; remembered on this device for the next reel. */
	function setCinema(on) {
		project.cinema = on;
		try {
			localStorage.setItem("cinema", on ? "1" : "0");
		} catch {}
	}
	/** Tajweed colours on the Arabic; remembered on this device for the next reel. */
	function setTajweed(on) {
		project.tajweed = on;
		try {
			localStorage.setItem("tajweed", on ? "1" : "0");
		} catch {}
		rebuild();
		changed();
		if (on) previewText();
	}
	const tajweedRow = () => row(t("ed.tajweed"), chips([{
		value: "off",
		label: t("ed.off")
	}, {
		value: "on",
		label: t("qr.on")
	}], () => project.tajweed ? "on" : "off", (v) => setTajweed(v === "on")));
	/** Learning reel: one word at a time with its meaning large under it (needs word timings, rule 8). */
	function setLearn(on) {
		project.learn = on;
		if (on) {
			project.textMode = "words";
			project.wordsPerStep = 1;
			project.showTranslation = true;
			project.translationMode = "words";
		}
		rebuild();
		changed();
		if (on) previewText();
	}
	const learning = () => !!project.learn && frameStyle(project).learn === true;
	const learnRow = () => !wordTimed() ? [] : [row(t("ed.learn"), chips([{
		value: "off",
		label: t("ed.off")
	}, {
		value: "on",
		label: t("qr.on")
	}], () => learning() ? "on" : "off", (v) => {
		setLearn(v === "on");
	}, (v) => v === "off" || wordTimed())), note(t(wordTimed() ? "ed.learn-note" : "ed.learn-needs-timings"))];
	const tajweedLegend = () => h("div", { class: "tajweed-legend" }, ...TAJWEED_LEGEND.map((x) => h("span", {}, h("i", { style: `background:${x.color}` }), t(`tj.${x.group}`))));
	/** Slow motion for the background videos (never the recitation); remembered on this device. */
	function setSlowmo(v) {
		project.slowmo = v;
		try {
			localStorage.setItem("slowmo", String(v));
		} catch {}
		changed();
	}
	/** Arabic text size: a slider from the smallest readable size to the largest (0–100 %). */
	const sizePct = (v) => Math.round((v - 52) / 40 * 100);
	const sizeSlider = () => {
		const cur = () => project.arSize ?? {
			s: 70,
			m: 80,
			l: 92
		}[project.textSize];
		const label = h("span", { class: "clip-time" }, `${sizePct(cur())} %`);
		const slider = h("input", {
			class: "clip-slider",
			type: "range",
			min: String(52),
			max: String(92),
			step: "1",
			value: String(cur()),
			"aria-label": t("ed.text-size")
		});
		let raf = 0;
		const set = (save) => {
			if (exporting) return;
			const v = clampArSize(Number(slider.value));
			project.arSize = v;
			project.textSize = nearestTextSize(v);
			label.textContent = `${sizePct(v)} %`;
			if (save) try {
				localStorage.setItem("arSize", String(v));
			} catch {}
			cancelAnimationFrame(raf);
			raf = requestAnimationFrame(() => {
				rebuild();
				previewText();
			});
			changed(false);
		};
		slider.addEventListener("input", () => set(false));
		slider.addEventListener("change", () => set(true));
		return [
			row(t("ed.text-size"), label),
			slider,
			note(t("ed.text-size-note", { m: sizePct(80) }))
		];
	};
	/** Quiet time before the first word and after the last (silent, rule 3: the background, the reference
	*  and the marks go on). Also dragged on the timeline: the first audio block and the end of the reel. */
	function setLead(v) {
		if (v > 0) project.lead = ms(Math.min(10, v));
		else delete project.lead;
		arrange();
		changed(false);
	}
	function setTail(v) {
		v = Math.min(10, Math.round(v * 10) / 10);
		if (v > 0) project.tail = v;
		else delete project.tail;
		arrange();
		changed(false);
	}
	const tailPanel = () => {
		const fmt = (v) => v ? `+${v.toFixed(1)} s` : t("ed.off");
		const slider = (get, set, label, show) => {
			const out = h("span", { class: "clip-time" }, fmt(get()));
			const el = h("input", {
				class: "clip-slider",
				type: "range",
				min: "0",
				max: String(10),
				step: "0.5",
				value: String(get()),
				"aria-label": label
			});
			el.addEventListener("input", () => {
				out.textContent = fmt(Number(el.value));
			});
			el.addEventListener("change", () => {
				if (exporting) return;
				set(Number(el.value));
				if (tl) {
					pause();
					t$1 = Math.max(0, Math.min(tl.duration, show()));
					dirty = true;
				}
			});
			return [row(label, out), el];
		};
		return [
			...slider(() => project.lead ?? 0, setLead, t("ed.lead-before"), () => 0),
			...slider(() => project.tail ?? 0, setTail, t("ed.tail-after"), () => tl.duration - Math.min(tl.duration, (project.tail ?? 0) + 1.5)),
			note(t("ed.tail-note"))
		];
	};
	/** Video format: 9:16 (default), square or 16:9; remembered on this device for the next reel. */
	function setFormat(f) {
		project.format = f === "9:16" ? void 0 : f;
		try {
			localStorage.setItem("format", f);
		} catch {}
		rebuild();
		changed();
		previewText();
	}
	const formatRow = () => [row(t("ed.format"), chips([
		{
			value: "9:16",
			label: t("ed.format-916")
		},
		{
			value: "1:1",
			label: t("ed.format-11")
		},
		{
			value: "16:9",
			label: t("ed.format-169")
		}
	], () => project.format ?? "9:16", setFormat)), note(t("ed.format-note"))];
	const slowmoRow = () => row(t("ed.slowmo"), chips(SLOWMO.map((v) => ({
		value: String(v),
		label: v === 1 ? t("ed.off") : t(v === .75 ? "ed.slowmo-slow" : "ed.slowmo-very")
	})), () => String(project.slowmo ?? 1), (v) => setSlowmo(Number(v))));
	const resetAudio = () => {
		project.gaps = {};
		project.trims = {};
		project.holds = {};
		arrange();
		changed();
	};
	const hasAudioEdits = () => [
		project.gaps,
		project.trims,
		project.holds
	].some((x) => Object.keys(x).length > 0);
	/** Whole ayat only (rule 1): change the selection at either end; the look is kept. */
	const goRange = (a, b) => {
		project.from = a;
		project.to = b;
		saveNow().finally(() => {
			location.hash = draftHash(project, draftKey);
		});
	};
	const pickReciter = (r) => {
		if (exporting || r.id === project.reciterId) return;
		project.reciterId = r.id;
		setReelReciter(r.id);
		changed();
		loadAudio();
	};
	const reciterButton = (r, tag, grouped = false) => h("button", {
		class: `list-item${r.id === project.reciterId ? " on" : ""}`,
		onclick: () => pickReciter(r)
	}, h("span", {}, grouped ? r.name : reciterPickerLabel(r), tag ? h("span", { class: "pill" }, tag) : null, r.qdc === false && !hasAlignedWords(r, n) ? h("span", { class: "muted small block" }, t("ed.reciter-ayah-only")) : null), starButton(r, n, () => {
		if (option?.id === "reciter") refreshUI();
	}), sampleButton(r), r.id === project.reciterId ? icon("check", 18) : null);
	/** mp3quran reciters whose recording is not verified for this reel's ayat (filled when the picker opens). */
	const unchecked = /* @__PURE__ */ new Set();
	let rangesChecked = false;
	const offered = (r) => covers(r, n) && !unchecked.has(r.id);
	const checkRanges = () => {
		if (rangesChecked) return;
		rangesChecked = true;
		for (const r of RECITERS) if (r.mp3quran && covers(r, n)) mp3quranRange(r, n, from, to).then((ok) => {
			if (ok || unchecked.has(r.id)) return;
			unchecked.add(r.id);
			if (option?.id === "reciter") refreshUI();
		}, () => {});
	};
	let popular = [];
	popularReciters().then((p) => {
		popular = p;
		if (option?.id === "reciter") refreshUI();
	}, () => {});
	const reciterPanel = () => {
		checkRanges();
		const top = popular.map((p) => ({
			r: RECITERS.find((x) => x.id === p.id && offered(x)),
			trending: p.trending
		})).filter((x) => x.r).slice(0, 3);
		const list = h("div", { class: "list reciter-list" }, ...groupRecordings(favouritesFirst(RECITERS.filter(offered))).map((g) => {
			const r = g.find((x) => x.id === project.reciterId) ?? g[0];
			return h("div", { class: "rec-group" }, reciterButton(r, void 0, g.length > 1), recordingChips(g, project.reciterId, pickReciter));
		}));
		const search = reciterSearchBox(list, t("ed.reciter-search"));
		return [
			top.length ? h("p", { class: "muted small" }, t("ed.popular")) : null,
			top.length ? h("div", { class: "list" }, ...top.map((x) => reciterButton(x.r, x.trending ? t("ed.trending") : void 0))) : null,
			top.length ? h("p", { class: "muted small" }, t("ed.all-reciters")) : null,
			search,
			list
		].filter(Boolean);
	};
	const extraOf = () => ({
		cinema: !!project.cinema,
		tajweed: !!project.tajweed,
		arSize: project.arSize,
		slowmo: project.slowmo ?? 1
	});
	function applyExtra(x) {
		if (!x || typeof x !== "object") return;
		if (typeof x.cinema === "boolean") project.cinema = x.cinema;
		if (typeof x.tajweed === "boolean") project.tajweed = x.tajweed;
		if (typeof x.arSize === "number" && Number.isFinite(x.arSize)) {
			project.arSize = clampArSize(x.arSize);
			project.textSize = nearestTextSize(project.arSize);
		}
		if (SLOWMO.includes(x.slowmo)) project.slowmo = x.slowmo;
	}
	const renameStyle = (id, label) => {
		const st = myStyles().find((x) => x.id === id);
		if (!st) return;
		const input = h("input", {
			class: "search my-style-name",
			type: "text",
			maxlength: "24",
			value: st.name,
			"aria-label": t("ed.my-style-rename")
		});
		const done = () => {
			const v = input.value.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 24);
			if (v && v !== st.name) saveMyStyles(myStyles().map((x) => x.id === id ? {
				...x,
				name: v
			} : x));
			refreshUI();
		};
		input.addEventListener("change", done);
		input.addEventListener("keydown", (e) => {
			if (e.key === "Enter") input.blur();
			if (e.key === "Escape") refreshUI();
		});
		input.addEventListener("blur", done, { once: true });
		label.replaceWith(input);
		input.focus();
		input.select();
	};
	const myStyles = () => {
		try {
			const v = JSON.parse(readPref("myStyles") ?? "[]");
			return Array.isArray(v) ? v.filter((x) => x && typeof x.id === "string" && x.look) : [];
		} catch {
			return [];
		}
	};
	const saveMyStyles = (list) => savePref("myStyles", JSON.stringify(list.slice(0, 8)));
	function myStylesRow() {
		const list = myStyles();
		const mine = JSON.stringify(lookOf(project));
		return h("div", { class: "tiles compact my-styles" }, ...list.map((st) => {
			const b = backgroundById(st.look.scenes?.[0] ?? "");
			const bgCss = "thumb" in b ? `background-image:url(${b.thumb})` : b.kind === "color" ? `background:${b.color}` : "";
			return h("div", { class: "my-style" }, tile({
				on: JSON.stringify(st.look) === mine && (!st.extra || JSON.stringify(st.extra) === JSON.stringify(extraOf())),
				label: st.name,
				art: h("span", {
					class: "style-art",
					style: bgCss
				}, h("span", {
					class: `style-words${st.look.highlight ? " lit" : ""}`,
					style: `--hl:${st.look.colors?.hl ?? "#f2c46b"}`
				}, h("i", {}), h("i", {}), h("i", {}))),
				onclick: () => {
					applyLook(project, structuredClone(st.look), isBackground);
					applyExtra(st.extra);
					rebuild();
					fitClips();
					arrange();
					loadScenes();
					changed();
					previewText();
				}
			}), h("button", {
				class: "mark-logo-x",
				"aria-label": t("ed.my-style-delete"),
				onclick: () => {
					saveMyStyles(myStyles().filter((x) => x.id !== st.id));
					refreshUI();
				}
			}, "✕"), h("button", {
				class: "mark-logo-x my-style-edit",
				"aria-label": t("ed.my-style-rename"),
				onclick: (e) => {
					const label = e.currentTarget.parentElement?.querySelector(".tile");
					if (label) renameStyle(st.id, label);
				}
			}, "✎"));
		}), list.length < 8 ? tile({
			on: false,
			label: t("ed.my-style-save"),
			art: h("span", { class: "glyph" }, "+"),
			onclick: () => {
				const all = myStyles();
				saveMyStyles([...all, {
					id: `s${Date.now().toString(36)}`,
					name: t("ed.my-style-name", { n: all.length + 1 }),
					look: lookOf(project),
					extra: extraOf()
				}]);
				toast(t("ed.my-style-saved"));
				refreshUI();
			}
		}) : h("span", {}));
	}
	const stylePanel = () => [
		row(t("ed.my-styles"), h("span", {})),
		myStylesRow(),
		row(t("ed.styles"), h("span", {})),
		h("div", { class: "tiles compact" }, ...STYLES.map((st) => {
			const b = backgroundById(st.scene);
			const bgCss = "thumb" in b ? `background-image:url(${b.thumb})` : b.kind === "color" ? `background:${b.color}` : "";
			return tile({
				on: currentStyle(project) === st.id,
				label: tOr(`style.${st.id}`, st.label),
				art: h("span", {
					class: `style-art${st.grain ? " grain" : ""}${st.vignette ? " vignette" : ""}`,
					style: bgCss
				}, h("span", {
					class: `style-words${st.highlight ? " lit" : ""}`,
					style: `--hl:${st.hl}`
				}, h("i", {}), h("i", {}), h("i", {}))),
				onclick: () => {
					const own = project.scenes.every((id) => !BACKGROUNDS.some((b) => b.id === id)) ? {
						scenes: project.scenes,
						clips: project.clips,
						sceneMode: project.sceneMode,
						sceneLengths: project.sceneLengths
					} : null;
					applyStyle(project, st);
					if (own) Object.assign(project, own);
					fitClips();
					arrange();
					loadScenes();
					changed();
					previewText();
				}
			});
		})),
		note(t("ed.styles-note"))
	];
	const readPref = (k) => {
		try {
			return localStorage.getItem(k);
		} catch {
			return null;
		}
	};
	const savePref = (k, v) => {
		try {
			localStorage.setItem(k, v);
		} catch {}
	};
	/** Layout → Watermark: Ayah Studio mark, the user's own text or logo, or none at all. */
	let markRaf = 0;
	function watermarkPanel() {
		return markPanel({
			project,
			busy: () => !!exporting,
			duration: () => tl?.duration ?? 0,
			time: () => t$1,
			seek: (x) => {
				pause();
				t$1 = x;
				spine.reveal(x);
				dirty = true;
				refreshUI();
			},
			playAround: (a, b) => playAround(a, b),
			refresh: () => refreshUI(),
			changed: (live) => {
				loadLogo(project.mark?.logo).then(() => dirty = true);
				cancelAnimationFrame(markRaf);
				markRaf = requestAnimationFrame(() => rebuild());
				changed(!live);
			}
		});
	}
	/** Touches: calm finishing effects (water, light, weather) plus Cinematic, grain and vignette.
	*  Each tile plays the effect itself over a small dark scene while the panel is open. */
	function touchTile(draw) {
		const c = h("canvas", {
			class: "touch-art",
			width: "108",
			height: "108"
		});
		const g = c.getContext("2d");
		const frame = (now) => {
			if (c.dataset.started && !c.isConnected) return;
			c.dataset.started = "1";
			const t = now / 1e3;
			g.setTransform(108 / 1080, 0, 0, 108 / 1080, 0, 0);
			const bg = g.createLinearGradient(0, 0, 0, 1080);
			bg.addColorStop(0, "#2b4a63");
			bg.addColorStop(.55, "#173041");
			bg.addColorStop(1, "#0b1720");
			g.fillStyle = bg;
			g.fillRect(0, 0, 1080, 1080);
			g.fillStyle = "rgba(255,236,190,0.9)";
			g.beginPath();
			g.arc(760, 300, 110, 0, Math.PI * 2);
			g.fill();
			g.fillStyle = "rgba(255,255,255,0.22)";
			for (let y = 620; y < 1080; y += 70) g.fillRect(0, y, 1080, 22);
			draw(g, t);
			if (!reducedMotion()) requestAnimationFrame(frame);
		};
		requestAnimationFrame(frame);
		return c;
	}
	const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
	function touchesPanel() {
		const list = () => project.touches ?? [];
		const toggle = (x) => {
			if (exporting) return;
			const cur = list();
			if (cur.includes(x)) project.touches = cur.filter((y) => y !== x);
			else if (cur.length >= 4) return toast(t("ed.touches-max", { n: 4 }));
			else project.touches = [...cur, x];
			changed();
			if (!playing && project.touches.includes(x)) previewText();
		};
		const fns = {
			ripple: (c, t) => ripple(c, t, 6),
			caustics: (c, t) => caustics(c, t, 2.5),
			motes: (c, t) => motes(c, t),
			bokeh: (c, t) => bokeh(c, t),
			bloom: (c) => bloom(c),
			leak: (c, t) => leak(c, t * 3),
			mist: (c, t) => {
				mist(c, t * 4);
				mist(c, t * 4 + 30);
			},
			rain: (c, t) => rain(c, t),
			snow: (c, t) => snow(c, t)
		};
		const art = (_id, f) => touchTile(f);
		const flags = [
			{
				id: "cinema",
				label: t("ed.cinema"),
				on: () => !!project.cinema,
				set: (v) => setCinema(v),
				draw: (c, t) => {
					c.fillStyle = `rgba(0,0,0,${.25 + .25 * Math.sin(t)})`;
					c.fillRect(0, 0, 1080, 1080);
				}
			},
			{
				id: "grain",
				label: t("ed.grain"),
				on: () => project.grain,
				set: (v) => {
					project.grain = v;
				},
				draw: (c, t) => {
					const k = Math.floor(t * 12);
					for (let i = 0; i < 3e3; i++) {
						c.fillStyle = `rgba(255,255,255,${(i * 7919 + k * 31) % 97 / 700})`;
						c.fillRect((i * 7919 + k * 131) % 1080, (i * 104729 + k * 57) % 1080, 6, 6);
					}
				}
			},
			{
				id: "vignette",
				label: t("ed.vignette"),
				on: () => project.vignette,
				set: (v) => {
					project.vignette = v;
				},
				draw: (c) => {
					const g = c.createRadialGradient(540, 540, 200, 540, 540, 780);
					g.addColorStop(0, "rgba(0,0,0,0)");
					g.addColorStop(1, "rgba(0,0,0,0.85)");
					c.fillStyle = g;
					c.fillRect(0, 0, 1080, 1080);
				}
			}
		];
		return [
			h("div", { class: "tiles compact" }, ...TOUCHES.map((x) => tile({
				on: list().includes(x),
				label: t(`touch.${x}`),
				art: art(x, fns[x]),
				onclick: () => toggle(x)
			})), ...flags.map((f) => tile({
				on: f.on(),
				label: f.label,
				art: art(f.id, f.draw),
				onclick: () => {
					if (exporting) return;
					f.set(!f.on());
					changed();
					refreshUI();
				}
			}))),
			...project.grain ? amountSlider(t("ed.grain"), () => project.amounts?.grain ?? .5, (v) => setAmount("grain", v)) : [],
			...project.vignette ? amountSlider(t("ed.vignette"), () => project.amounts?.vignette ?? .5, (v) => setAmount("vignette", v)) : [],
			note(t("ed.touches-note", { n: 4 }))
		];
	}
	/** Cover: the frame at the playhead becomes the video's cover (MP4 cover art + an image to upload). */
	function coverPanel() {
		const has = project.cover !== void 0;
		const at = has ? clock(project.cover) : "";
		return [
			row(t("ed.cover"), h("span", { class: "clip-time" }, has ? at : t("ed.cover-none"))),
			h("div", { class: "chips" }, h("button", {
				class: "chip on",
				onclick: () => {
					if (exporting) return;
					project.cover = ms(t$1);
					changed();
					toast(t("ed.cover-set", { t: clock(t$1) }));
				}
			}, t("ed.cover-here")), has && h("button", {
				class: "chip",
				onclick: () => {
					pause();
					t$1 = project.cover;
					spine.reveal(t$1);
					dirty = true;
				}
			}, t("ed.cover-go")), has && h("button", {
				class: "chip",
				onclick: () => {
					if (exporting) return;
					delete project.cover;
					changed();
				}
			}, t("ed.cover-clear"))),
			note(t("ed.cover-note"))
		];
	}
	/** A dedication in the user's own words on the closing card (which it turns on). */
	function dedicationField() {
		const input = h("input", {
			class: "search",
			type: "text",
			maxlength: String(60),
			placeholder: t("ed.dedication-ph"),
			value: project.dedication ?? "",
			"aria-label": t("ed.dedication")
		});
		input.addEventListener("change", () => {
			if (exporting) return;
			const v = cleanDedication(input.value);
			input.value = v;
			if ((project.dedication ?? "") === v) return;
			project.dedication = v || void 0;
			if (v && (project.tail ?? 0) < 3) {
				giveEnding(project);
				arrange();
			}
			changed(false);
			if (v && tl) {
				pause();
				t$1 = Math.max(0, tl.duration - 2);
				dirty = true;
			}
		});
		return [
			row(t("ed.dedication"), h("span", {})),
			input,
			note(t("ed.dedication-note"))
		];
	}
	/** Series mode: the passage from this reel's first ayah to a later one, split into reels of about the
	*  same length (never inside an ayah), saved as drafts "Part 1 of N"… with this reel's look. */
	const series = {
		until: 0,
		target: 60
	};
	function seriesField() {
		const max = Math.min(s.ayahs, from + 199);
		series.until ||= Math.min(max, Math.max(to, from + 19));
		const until = h("input", {
			class: "search series-until",
			type: "number",
			min: String(from),
			max: String(max),
			value: String(series.until),
			"aria-label": t("ed.series-until")
		});
		let parts = [];
		const info = h("p", { class: "muted small" }, "…");
		const make = h("button", {
			class: "chip",
			disabled: true,
			onclick: () => void makeSeries()
		}, t("ed.series-make", { n: 0 }));
		const targetChips = h("div", { class: "chips" });
		let seq = 0;
		async function plan() {
			const b = Math.max(from, Math.min(max, Math.round(Number(until.value)) || from));
			series.until = b;
			const my = ++seq;
			const r = reciterById(project.reciterId);
			const timings = await (r.mp3quran ? mp3quranSurah(r, n) : r.qdc === false ? Promise.reject() : qdcSurah(r.id, n)).then((x) => x.timings, () => null);
			if (my !== seq || !alive) return;
			const lengths = [];
			for (let a = from; a <= b; a++) {
				const v = timings?.get(`${n}:${a}`);
				lengths.push(ayahLength(v ? recitedSpan(v) : null, displayWords(allAr[a - 1]).length) + project.pause);
			}
			const card = (project.lead ?? 0) + Math.max(project.tail ?? 0, 3);
			parts = planSeries(from, lengths, Math.max(10, series.target - card), 10);
			const big = parts.length > 30;
			info.textContent = big ? t("ed.series-too-many") : t("ed.series-info", {
				n: parts.length,
				list: parts.slice(0, 4).map(([x, y]) => x === y ? `${x}` : `${x}–${y}`).join(", ") + (parts.length > 4 ? ", …" : "")
			});
			make.textContent = t("ed.series-make", { n: parts.length });
			make.disabled = big || parts.length < 2;
		}
		const drawTargets = () => targetChips.replaceChildren(...[
			"30",
			"60",
			"90"
		].map((v) => h("button", {
			class: `chip${String(series.target) === v ? " on" : ""}`,
			onclick: () => {
				series.target = Number(v);
				drawTargets();
				plan();
			}
		}, `~${v} s`)));
		drawTargets();
		until.addEventListener("change", () => void plan());
		plan();
		async function makeSeries() {
			if (exporting || parts.length < 2) return;
			make.disabled = true;
			const thumb = await previewThumb().catch(() => void 0);
			const now = Date.now();
			const of = parts.length;
			try {
				for (let k = 0; k < of; k++) {
					const p = structuredClone(project);
					[p.from, p.to] = parts[k];
					p.series = {
						part: k + 1,
						of
					};
					giveEnding(p);
					p.trims = {};
					p.gaps = {};
					p.holds = {};
					if (k === 0) Object.assign(project, structuredClone(p));
					await saveDraft({
						id: k === 0 ? draftKey : newDraftId(),
						project: p,
						created: now,
						updated: now - k,
						thumb
					});
				}
			} catch (e) {
				console.warn("Series not saved", e);
				toast(t("ed.series-failed"));
				make.disabled = false;
				return;
			}
			toast(t("ed.series-made", { n: of }));
			location.hash = "#/drafts";
		}
		return [
			row(t("ed.series"), h("span", {})),
			note(t("ed.series-note")),
			row(t("ed.series-until"), until),
			row(t("ed.series-length"), targetChips),
			info,
			make
		];
	}
	const HL_COLOURS = [
		"#f2c46b",
		"#e8c77a",
		"#f2c98a",
		"#f8e7b9",
		"#ffffff",
		"#a9d6bd",
		"#7fbf9d",
		"#a7bde0",
		"#e9c3c9",
		"#c7a6d6",
		"#d9a0ab",
		"#c9a24a"
	];
	const highlightPanel = () => !wordTimed() ? [untimed()] : [
		chips([{
			value: "on",
			label: t("ed.highlight-on")
		}, {
			value: "off",
			label: t("ed.off")
		}], () => project.highlight ? "on" : "off", (v) => {
			project.highlight = v === "on";
			if (project.highlight) previewText();
		}, (v) => v === "off" || wordTimed()),
		h("div", { class: "colour-grid" }, ...HL_COLOURS.map((c) => h("button", {
			class: `swatch${project.colors.hl === c ? " on" : ""}`,
			style: `background:${c}`,
			"aria-label": `${t("ed.highlight")}: ${c}`,
			onclick: () => {
				if (!exporting) {
					project.colors.hl = c;
					project.highlight = true;
					changed();
					previewText();
				}
			}
		}))),
		note(t("ed.highlight-note"))
	];
	const moodPanel = () => [h("div", { class: "tiles compact" }, ...MOODS.map((m) => tile({
		on: currentMood(project) === m.id,
		label: tOr(`mood.${m.id}`, m.label),
		art: h("span", { class: `mood-art grade-${m.set.grade}` }, dot(m.set.colors.ar), dot(m.set.colors.en), dot(m.set.colors.title)),
		onclick: () => {
			applyMood(project, m);
			arrange();
			changed();
			previewText();
		}
	}))), note(t("ed.a-mood-sets-the-text-effect-transition-c"))];
	const effectPanel = () => {
		const wrap = h("div", {});
		let group = Math.max(0, EFFECT_GROUPS.findIndex((g) => g.items.includes(project.textEffect)));
		const draw = () => wrap.replaceChildren(h("div", { class: "tabs" }, ...EFFECT_GROUPS.map((g, i) => h("button", {
			class: `tab${i === group ? " on" : ""}`,
			onclick: () => {
				group = i;
				draw();
			}
		}, g.label))), h("div", { class: "tiles" }, ...EFFECT_GROUPS[group].items.map((fx) => tile({
			on: project.textEffect === fx,
			label: tOr(`fx.${fx}`, TEXT_EFFECTS.find((e) => e.value === fx).label),
			art: h("span", { class: `fx-sample fx-${fx}` }, "آية"),
			onclick: () => {
				project.textEffect = fx;
				changed(false);
				draw();
				previewText();
			}
		}))));
		draw();
		return [wrap, note(t("ed.calm-effects-only-ink-reveal-and-light-s"))];
	};
	const transitionPanel = () => [(tl?.scenes.length ?? 1) < 2 ? note(t("ed.transitions-play-between-scenes-add-a-se")) : null, h("div", { class: "tiles" }, ...TRANSITIONS.map((tr) => tile({
		on: project.transition === tr.value,
		label: tOr(`tr.${tr.value}`, tr.label),
		art: h("span", { class: "glyph" }, TRANSITION_ICONS[tr.value]),
		onclick: () => {
			project.transition = tr.value;
			changed();
			previewTransition();
		}
	})))].filter(Boolean);
	/** Colour grid (no hue/saturation picker) + eyedropper to take a colour from the video. */
	const colourPanel = (key, label) => () => [h("div", { class: "colour-grid" }, h("button", {
		class: `swatch eyedropper${picking === key ? " on" : ""}`,
		"aria-label": `${label}: ${t("ed.pickFromVideo")}`,
		title: t("ed.pickFromVideo"),
		onclick: () => {
			picking = picking === key ? null : key;
			refreshUI();
			if (picking) toast(t("ed.tapVideo"));
		}
	}, icon("eyedropper", 20)), ...COLOURS.map((c) => h("button", {
		class: `swatch${project.colors[key] === c ? " on" : ""}`,
		style: `background:${c}`,
		"aria-label": `${label}: ${c}`,
		onclick: () => {
			if (!exporting) {
				project.colors[key] = c;
				picking = null;
				changed();
			}
		}
	}))), note(t("ed.a-soft-shadow-keeps-the-text-readable-on"))];
	const sceneLayoutPanel = () => {
		const k = project.scenes.length, na = to - from + 1;
		return [chips([
			{
				value: "single",
				label: t("ed.single")
			},
			{
				value: "ayah",
				label: t("ed.per-ayah")
			},
			{
				value: "even",
				label: t("ed.even-split")
			},
			{
				value: "custom",
				label: t("ed.custom")
			}
		], () => project.sceneMode, (v) => {
			if (v !== "single" && project.scenes.length < 2) {
				const i = BACKGROUNDS.findIndex((b) => b.id === project.scenes[0]);
				project.scenes.push(BACKGROUNDS[(i + 1) % BACKGROUNDS.length].id);
				fitClips();
			}
			if (v === "custom" && project.sceneLengths.length !== project.scenes.length) project.sceneLengths = project.scenes.map(() => 1);
			project.sceneMode = v;
			scenesChanged();
		}), note(project.sceneMode === "ayah" ? na < 2 ? t("ed.sc.oneAyah") : t(k < na ? "ed.sc.perAyahRepeat" : "ed.sc.perAyah") : project.sceneMode === "even" ? t("ed.sc.even") : project.sceneMode === "custom" ? t("ed.sc.custom") : t("ed.sc.single"))];
	};
	const onOff = (get, set, enabled) => chips([{
		value: "off",
		label: t("ed.off")
	}, {
		value: "on",
		label: t("qr.on")
	}], () => get() ? "on" : "off", (v) => set(v === "on"), enabled);
	/** A 0–100 % slider for a fine amount; the preview follows while dragging. */
	const amountSlider = (label, get, set) => {
		const pct = (v) => `${Math.round(v * 100)} %`;
		const out = h("span", { class: "clip-time" }, pct(get()));
		const el = h("input", {
			class: "clip-slider",
			type: "range",
			min: "0",
			max: "1",
			step: "0.01",
			value: String(get()),
			"aria-label": label
		});
		const apply = (done) => {
			if (exporting) return;
			const v = Number(el.value);
			out.textContent = pct(v);
			set(v);
			dirty = true;
			if (done) changed(false);
		};
		el.addEventListener("input", () => apply(false));
		el.addEventListener("change", () => apply(true));
		return [row(label, out), el];
	};
	const setAmount = (k, v) => {
		project.amounts = {
			...project.amounts,
			[k]: Math.round(v * 100) / 100
		};
	};
	const section = (label) => h("p", { class: "panel-section" }, label);
	/** Look → Looks: My styles, the styles and the moods in one place (tabs). */
	let lookTab = "styles";
	const looksPanel = () => {
		const tabs = [
			["mine", t("ed.my-styles")],
			["styles", t("ed.styles")],
			["moods", t("ed.mood")]
		];
		const body = lookTab === "mine" ? [myStylesRow()] : lookTab === "moods" ? moodPanel() : stylePanel().slice(3);
		return [h("div", { class: "tabs" }, ...tabs.map(([k, label]) => h("button", {
			class: `tab${k === lookTab ? " on" : ""}`,
			onclick: () => {
				lookTab = k;
				refreshUI();
			}
		}, label))), ...body];
	};
	/** Text → Mode: how the text steps along, words per step and the learning reel. */
	const modePanel = () => !wordTimed() ? [untimed()] : [
		chips(MODES, mode, (v) => {
			if (v !== "words") project.learn = false;
			project.textMode = v;
			rebuild();
		}),
		mode() === "words" ? row(t("ed.per-step"), chips([
			{
				value: "1",
				label: t("ed.1-word")
			},
			{
				value: "2",
				label: t("ed.2-words")
			},
			{
				value: "3",
				label: t("ed.3-words")
			}
		], () => String(project.wordsPerStep), (v) => {
			project.wordsPerStep = Number(v);
			rebuild();
		})) : null,
		note(syncText),
		...learnRow()
	].filter(Boolean);
	/** Text → Size & place: the Arabic size, where the block sits, and moving it by hand. */
	const placePanel = () => [
		...sizeSlider(),
		row(t("ed.position"), chips([
			{
				value: "upper",
				label: t("ed.higher")
			},
			{
				value: "center",
				label: t("ed.centre")
			},
			{
				value: "lower",
				label: t("ed.lower")
			}
		], () => project.textPos, (v) => {
			project.textPos = v;
		})),
		h("div", { class: "chips" }, h("button", {
			class: "chip",
			onclick: () => selectLayer("text")
		}, icon("move", 16), t("ed.move-text")))
	];
	/** Text → Translation: on/off, synced or whole ayah, the font and which translation, in one panel. */
	const translationPanel = () => {
		const on = project.showTranslation;
		const nodes = [row(t("ed.translation"), onOff(() => project.showTranslation, (v) => {
			project.showTranslation = v;
			rebuild();
			changed();
		}))];
		if (!on) return nodes;
		nodes.push(row(t("ed.sync"), chips([{
			value: "words",
			label: t("ed.synced-to-the-words")
		}, {
			value: "ayah",
			label: t("ed.whole-ayah")
		}], () => project.translationMode, (v) => {
			project.translationMode = v;
			rebuild();
		})), note(`Synced: word-by-word meanings (Quran.com, English) of the Arabic on screen. Whole ayah: ${translationInfo(project.translation).translator}.`), row(t("ed.font"), chips([
			{
				value: "serif",
				label: t("ed.serif"),
				style: `font-family:${FONT_EN}`
			},
			{
				value: "sans",
				label: t("ed.sans"),
				style: `font-family:${FONT_EN_SANS}`
			},
			{
				value: "round",
				label: t("ed.round"),
				style: `font-family:${FONT_EN_ROUND};font-weight:600`
			}
		], () => project.enFont, (v) => {
			project.enFont = v;
			rebuild();
		})), section(t("tr.which")), translationList(() => project.translation ?? currentTranslation(), (id) => {
			project.translation = id;
			if (project.translationMode === "words") project.translationMode = "ayah";
			setTranslation(id);
			rebuild();
			changed();
		}));
		return nodes;
	};
	/** Scenes → Arrange: how scenes share the reel, snapping, slow motion and moving the background. */
	const arrangePanel = () => [
		...sceneLayoutPanel(),
		row(t("ed.snap"), onOff(() => project.sceneSnap, (v) => {
			project.sceneSnap = v;
			changed();
		})),
		slowmoRow(),
		row(t("ed.frame"), chips([{
			value: "fill",
			label: t("ed.frame-fill")
		}, {
			value: "whole",
			label: t("ed.frame-whole")
		}], () => {
			const c = fitClips();
			return project.scenes.length && project.scenes.every((_, k) => c[k]?.whole) ? "whole" : "fill";
		}, (v) => {
			const c = fitClips();
			project.scenes.forEach((_, k) => setWhole(c, k, v === "whole"));
			scenesChanged();
			changed();
		})),
		note(t("ed.frame-note")),
		h("div", { class: "chips" }, h("button", {
			class: "chip",
			onclick: () => selectLayer("bg")
		}, icon("move", 16), t("ed.move-bg")))
	];
	/** Shows scene k whole (fitted) or cropped to fill the frame. */
	function setWhole(c, k, on) {
		if (on) (c[k] ??= {
			in: 0,
			fit: "loop"
		}).whole = true;
		else if (c[k]) delete c[k].whole;
	}
	/** Scenes → Adjust: how dark the background gets behind the text, and the colour grade with its strength. */
	const adjustPanel = () => [
		...amountSlider(t("ed.darken"), () => project.amounts?.dark ?? darkOf(SCRIM_STRENGTH[project.scrim] ?? 1), (v) => setAmount("dark", v)),
		note(t("ed.darken-note")),
		section(t("ed.grade")),
		h("div", { class: "tiles compact" }, ...Object.keys(GRADES).map((g) => tile({
			on: project.grade === g,
			label: tOr(`grade.${g}`, GRADES[g].label),
			art: h("span", { class: `mood-art grade-${g}` }),
			onclick: () => {
				project.grade = g;
				changed();
			}
		}))),
		...project.grade !== "none" ? amountSlider(t("ed.grade-amount"), () => project.amounts?.grade ?? 1, (v) => setAmount("grade", v)) : []
	];
	/** Audio → Echo: presets and four sliders; the reel's audio is remade when you let go. */
	let echoTimer = 0;
	const echoPanel = () => {
		const e = () => project.echo ?? {
			amount: 0,
			space: .5,
			tail: .5,
			repeat: 0
		};
		const apply = (next, live) => {
			if (exporting) return;
			project.echo = next && next.amount > 0 ? next : void 0;
			clearTimeout(echoTimer);
			if (live) echoTimer = window.setTimeout(() => arrange(), 350);
			else {
				arrange();
				changed(false);
			}
		};
		const names = [
			["off", t("ed.off")],
			["room", t("ed.echo-room")],
			["hall", t("ed.echo-hall")],
			["masjid", t("ed.echo-masjid")],
			["mountain", t("ed.echo-mountain")]
		];
		const curPreset = () => !project.echo ? "off" : Object.keys(ECHO_PRESETS).find((k) => JSON.stringify(ECHO_PRESETS[k]) === JSON.stringify(project.echo)) ?? null;
		const slider = (key, label) => {
			const pct = (v) => `${Math.round(v * 100)} %`;
			const out = h("span", { class: "clip-time" }, pct(e()[key]));
			const el = h("input", {
				class: "clip-slider",
				type: "range",
				min: "0",
				max: "1",
				step: "0.01",
				value: String(e()[key]),
				"aria-label": label
			});
			el.addEventListener("input", () => {
				out.textContent = pct(Number(el.value));
				apply({
					...e(),
					[key]: Number(el.value),
					...key !== "amount" && !project.echo ? { amount: .3 } : {}
				}, true);
			});
			el.addEventListener("change", () => apply({
				...e(),
				[key]: Number(el.value)
			}, false));
			return [row(label, out), el];
		};
		return [
			chips(names.map(([v, label]) => ({
				value: v,
				label
			})), curPreset, (v) => {
				apply(v === "off" ? void 0 : { ...ECHO_PRESETS[v] }, false);
				refreshUI();
				if (v !== "off") previewText();
			}),
			...slider("amount", t("ed.echo-amount")),
			...slider("space", t("ed.echo-space")),
			...slider("tail", t("ed.echo-tail")),
			...slider("repeat", t("ed.echo-repeat")),
			note(t("ed.echo-note"))
		];
	};
	/** Audio → Sound → Nature: one calm nature sound quietly under the recitation (owner decision
	*  2026-10-29), with a level capped far under the voice. */
	const naturePanel = () => {
		const apply = (next, live) => {
			if (exporting) return;
			project.ambience = next && next.vol > 0 ? next : void 0;
			clearTimeout(echoTimer);
			if (live) echoTimer = window.setTimeout(() => arrange(), 350);
			else {
				arrange();
				changed(false);
			}
		};
		const names = [["off", t("ed.off")], ...AMBIENCES.map((id) => [id, t(`amb.${id}`)])];
		const vol = () => project.ambience?.vol ?? .4;
		const out = h("span", { class: "clip-time" }, `${Math.round(vol() * 100)} %`);
		const el = h("input", {
			class: "clip-slider",
			type: "range",
			min: "0.05",
			max: "1",
			step: "0.01",
			value: String(vol()),
			"aria-label": t("ed.nature-vol")
		});
		el.addEventListener("input", () => {
			out.textContent = `${Math.round(Number(el.value) * 100)} %`;
			if (project.ambience) apply({
				...project.ambience,
				vol: Number(el.value)
			}, true);
		});
		el.addEventListener("change", () => {
			if (project.ambience) apply({
				...project.ambience,
				vol: Number(el.value)
			}, false);
		});
		return [
			chips(names.map(([v, label]) => ({
				value: v,
				label
			})), () => project.ambience?.id ?? "off", (v) => {
				apply(v === "off" ? void 0 : {
					id: v,
					vol: vol()
				}, false);
				refreshUI();
				if (v !== "off") previewText();
			}),
			...project.ambience ? [row(t("ed.nature-vol"), out), el] : [],
			note(t("ed.nature-note"))
		];
	};
	let soundTab = "echo";
	const soundPanel = () => {
		const tabs = [["echo", t("ed.echo")], ["nature", t("ed.nature")]];
		return [h("div", { class: "tabs" }, ...tabs.map(([k, label]) => h("button", {
			class: `tab${k === soundTab ? " on" : ""}`,
			onclick: () => {
				soundTab = k;
				refreshUI();
			}
		}, label))), ...soundTab === "echo" ? echoPanel() : naturePanel()];
	};
	const TOOLS = [
		{
			id: "styles",
			icon: "sparkle",
			label: t("ed.look"),
			options: [{
				id: "styles",
				icon: "mood",
				label: t("ed.looks"),
				panel: looksPanel
			}, {
				id: "colours",
				icon: "colours",
				label: t("ed.colours"),
				panel: () => {
					const parts = [
						[
							"ar",
							t("ed.ayah"),
							"Ayah"
						],
						[
							"en",
							t("ed.translation"),
							"Translation"
						],
						[
							"title",
							t("ed.surah-name"),
							"Surah name"
						]
					];
					const cur = parts.find((x) => x[0] === colourKey);
					return [h("div", { class: "tabs" }, ...parts.map(([k, label]) => h("button", {
						class: `tab${k === colourKey ? " on" : ""}`,
						onclick: () => {
							colourKey = k;
							picking = null;
							refreshUI();
						}
					}, h("span", {
						class: "dot",
						style: `background:${project.colors[k]};margin-inline-end:6px;vertical-align:-3px`
					}), label))), ...colourPanel(cur[0], cur[2])()];
				}
			}]
		},
		{
			id: "text",
			icon: "text",
			label: t("ed.text"),
			options: [
				{
					id: "mode",
					icon: "mode",
					label: t("ed.text-mode"),
					panel: modePanel
				},
				{
					id: "text-effect",
					icon: "effects",
					label: t("ed.text-effect"),
					panel: effectPanel
				},
				{
					id: "highlight",
					icon: "highlight",
					label: t("ed.highlight"),
					panel: highlightPanel
				},
				{
					id: "tajweed",
					icon: "colours",
					label: t("ed.tajweed"),
					panel: () => [
						tajweedRow(),
						tajweedLegend(),
						note(t("ed.tajweed-note"))
					]
				},
				{
					id: "size",
					icon: "size",
					label: t("ed.size-place"),
					panel: placePanel
				},
				{
					id: "translation",
					icon: "translation",
					label: t("ed.translation"),
					panel: translationPanel
				}
			]
		},
		{
			id: "audio",
			icon: "audio",
			label: t("ed.audio"),
			options: [
				{
					id: "reciter",
					icon: "mic",
					label: t("ed.reciter"),
					panel: reciterPanel
				},
				{
					id: "silences",
					icon: "silence",
					label: t("ed.remove-silences"),
					action: () => removeSilences()
				},
				{
					id: "pause",
					icon: "gap",
					label: t("ed.pauses"),
					panel: () => [
						row(t("ed.between-all-ayat"), chips(PAUSES.map((x) => ({
							value: String(x),
							label: x ? `+${x} s` : t("ed.natural")
						})), () => String(project.pause), (v) => {
							project.pause = Number(v);
							arrange();
						})),
						note(t("ed.for-one-ayah-tap-its-audio-in-the-timeli")),
						row(t("ed.between-ayat"), chips([{
							value: "hold",
							label: t("ed.keep-the-ayah")
						}, {
							value: "clear",
							label: t("ed.clear")
						}], () => project.gap, (v) => {
							project.gap = v;
							arrange();
						})),
						note(t("ed.what-the-text-does-in-the-pause-between-"))
					]
				},
				{
					id: "tail",
					icon: "gap",
					label: t("ed.tail"),
					panel: () => [row(t("ed.tight-bar"), onOff(() => !!project.tightStart, (v) => {
						setTightStart(v);
						arrange();
						changed();
					})), ...tailPanel()]
				},
				{
					id: "echo",
					icon: "audio",
					label: t("ed.sound"),
					panel: soundPanel
				},
				{
					id: "reset",
					icon: "reset",
					label: t("ed.reset-audio"),
					disabled: () => !hasAudioEdits(),
					action: resetAudio
				}
			]
		},
		{
			id: "scenes",
			icon: "scenes",
			label: t("ed.scenes"),
			options: [
				{
					id: "add",
					icon: "plus",
					label: t("ed.add"),
					panel: () => bgPicker(null)
				},
				{
					id: "change",
					icon: "replace",
					label: t("ed.change"),
					panel: () => bgPicker(sceneAtPlayhead())
				},
				{
					id: "layout",
					icon: "layout",
					label: t("ed.arrange"),
					panel: arrangePanel
				},
				{
					id: "transition",
					icon: "transition",
					label: t("ed.transition"),
					panel: transitionPanel
				},
				{
					id: "adjust",
					icon: "darken",
					label: t("ed.adjust"),
					panel: adjustPanel
				},
				{
					id: "touches",
					icon: "sparkle",
					label: t("ed.touches"),
					panel: touchesPanel
				}
			]
		},
		{
			id: "layout",
			icon: "layout",
			label: t("ed.layout"),
			options: [
				{
					id: "format",
					icon: "full",
					label: t("ed.format"),
					panel: formatRow
				},
				{
					id: "title",
					icon: "text",
					label: t("ed.names"),
					panel: () => [
						row(t("ed.place"), chips([
							{
								value: "top",
								label: t("ed.top")
							},
							{
								value: "below",
								label: t("ed.below-the-ayah")
							},
							{
								value: "bottom",
								label: t("ed.bottom")
							}
						], () => project.titlePos, (v) => {
							project.titlePos = v;
							rebuild();
						})),
						row(t("ed.size"), chips([
							{
								value: "s",
								label: t("ed.small")
							},
							{
								value: "m",
								label: t("ed.medium")
							},
							{
								value: "l",
								label: t("ed.large")
							}
						], () => project.titleSize, (v) => {
							project.titleSize = v;
							rebuild();
						})),
						row(t("ed.surah-name"), chips([{
							value: "show",
							label: t("ed.show")
						}, {
							value: "hide",
							label: t("ed.hide")
						}], () => project.surahName ? "show" : "hide", (v) => {
							project.surahName = v === "show";
							rebuild();
						})),
						note(t("ed.the-reference-e-g-al-fatiha-1-1-always-s")),
						row(t("ed.reciter-name"), onOff(() => project.credit, (v) => {
							project.credit = v;
							rebuild();
							changed();
						}))
					]
				},
				{
					id: "watermark",
					icon: "watermark",
					label: t("ed.watermark"),
					panel: watermarkPanel
				},
				{
					id: "cover",
					icon: "card",
					label: t("ed.cover"),
					panel: coverPanel
				},
				{
					id: "dedication",
					icon: "card",
					label: t("ed.dedication"),
					panel: dedicationField
				},
				{
					id: "series",
					icon: "scenes",
					label: t("ed.series"),
					panel: seriesField
				}
			]
		}
	];
	function selectLayer(l) {
		layerSel = l;
		selection = null;
		tool = null;
		option = null;
		if (l && !moveHinted) {
			moveHinted = true;
			toast(t("mv.hint"));
		}
		refreshUI();
		dirty = true;
	}
	const keyTimes = (l) => project.motion?.[l]?.anim ? project.motion[l].keys.map((k) => k.t) : [];
	function layerOptions(l) {
		const tr = project.motion?.[l];
		const on = keyIndex(tr, t$1) >= 0;
		const ks = keyTimes(l);
		const seek = (x) => {
			if (x === void 0) return;
			pause();
			t$1 = x;
			spine.reveal(x);
			dirty = true;
			refreshUI();
		};
		const setTrack = (next) => {
			const m = {
				...project.motion,
				[l]: next
			};
			if (!next) delete m[l];
			project.motion = m.text || m.bg ? m : void 0;
			changed();
		};
		return [
			{
				id: "key",
				icon: "keyframe",
				label: t(on ? "mv.key-remove" : "mv.key-add"),
				action: () => setTrack(on && tr ? removeKey(tr, t$1) : addKey(tr, t$1))
			},
			{
				id: "key-prev",
				icon: "prev",
				label: t("mv.key-prev"),
				disabled: () => !ks.some((x) => x < t$1 - .05),
				action: () => seek([...ks].reverse().find((x) => x < t$1 - .05))
			},
			{
				id: "key-next",
				icon: "next",
				label: t("mv.key-next"),
				disabled: () => !ks.some((x) => x > t$1 + .05),
				action: () => seek(ks.find((x) => x > t$1 + .05))
			},
			{
				id: "mv-reset",
				icon: "reset",
				label: t("ed.reset"),
				disabled: () => !tr,
				action: () => setTrack(void 0)
			}
		];
	}
	let shownOnKey = false;
	let moveHinted = false;
	/** A selected scene's brightness and blur, and for a video its start and fit (one panel). */
	function sceneAdjust(i) {
		const entry = tl?.scenes[i]?.entry ?? i;
		const clipOf = () => {
			const c = fitClips();
			return c[entry] ??= {
				in: 0,
				fit: "loop"
			};
		};
		const cur = project.clips?.[entry];
		const slider = (label, min, get, put, fmt) => {
			const out = h("span", { class: "clip-time" }, fmt(get()));
			const el = h("input", {
				class: "clip-slider",
				type: "range",
				min: String(min),
				max: "1",
				step: "0.01",
				value: String(get()),
				"aria-label": label
			});
			const apply = (done) => {
				if (exporting) return;
				const v = Number(el.value);
				out.textContent = fmt(v);
				put(v);
				dirty = true;
				if (done) changed(false);
			};
			el.addEventListener("input", () => apply(false));
			el.addEventListener("change", () => apply(true));
			return [row(label, out), el];
		};
		const signed = (v) => Math.abs(v) < .005 ? "0" : `${v > 0 ? "+" : "−"}${Math.round(Math.abs(v) * 100)}`;
		const nodes = [
			row(t("ed.frame"), chips([{
				value: "fill",
				label: t("ed.frame-fill")
			}, {
				value: "whole",
				label: t("ed.frame-whole")
			}], () => project.clips?.[entry]?.whole ? "whole" : "fill", (v) => {
				if (exporting) return;
				setWhole(fitClips(), entry, v === "whole");
				dirty = true;
				changed();
			})),
			...slider(t("ed.brightness"), -1, () => cur?.b ?? 0, (v) => {
				const c = clipOf();
				if (Math.abs(v) < .005) delete c.b;
				else c.b = Math.round(v * 100) / 100;
			}, signed),
			...slider(t("ed.blur"), 0, () => cur?.blur ?? 0, (v) => {
				const c = clipOf();
				if (v < .005) delete c.blur;
				else c.blur = Math.round(v * 100) / 100;
			}, (v) => `${Math.round(v * 100)} %`),
			note(t("ed.scene-adjust-note"))
		];
		if (media[entry]?.video) nodes.push(section(t("ed.video")), ...videoPanel(i));
		return nodes;
	}
	function selectionOptions(sel) {
		const i = sel.index;
		if (sel.kind === "scene") {
			const count = tl?.scenes.length ?? 1;
			return [
				{
					id: "split",
					icon: "split",
					label: t("ed.split"),
					action: () => splitScene(i)
				},
				{
					id: "length",
					icon: "gap",
					label: t("ed.length"),
					disabled: () => count < 2,
					panel: () => sceneTune(i)
				},
				{
					id: "replace",
					icon: "replace",
					label: t("ed.replace"),
					panel: () => bgPicker(i)
				},
				{
					id: "adjust",
					icon: "darken",
					label: t("ed.adjust"),
					panel: () => sceneAdjust(i)
				},
				{
					id: "order",
					icon: "right",
					label: t("ed.order"),
					disabled: () => count < 2,
					panel: () => [h("div", { class: "chips" }, h("button", {
						class: "chip",
						disabled: i === 0,
						onclick: () => moveScene(i, i - 1)
					}, icon("left", 16), t("ed.move-left")), h("button", {
						class: "chip",
						disabled: i >= count - 1,
						onclick: () => moveScene(i, i + 1)
					}, t("ed.move-right"), icon("right", 16))), note(t("ed.order-note"))]
				},
				{
					id: "delete",
					icon: "trash",
					label: t("ed.delete"),
					disabled: () => count < 2,
					action: () => removeScene(i)
				}
			];
		}
		const out = [{
			id: "tune",
			icon: "gap",
			label: t("ed.fine-tune"),
			disabled: () => !base,
			panel: () => audioTune(i)
		}, {
			id: "silence",
			icon: "silence",
			label: t("ed.trim-silence"),
			action: () => removeSilences(i)
		}];
		out.push({
			id: "audio-reset",
			icon: "reset",
			label: t("ed.reset"),
			disabled: () => project.gaps[ayahNo(i)] === void 0 && project.trims[ayahNo(i)] === void 0,
			action: () => {
				delete project.gaps[ayahNo(i)];
				delete project.trims[ayahNo(i)];
				arrange();
				changed();
			}
		});
		const last = i === (tl?.ayat.length ?? 1) - 1;
		if (i === 0 && from > 1 && to - from + 1 < 10) out.push({
			id: "add-prev",
			icon: "plus",
			label: t("ed.addAyah", { ref: `${n}:${from - 1}` }),
			action: () => goRange(from - 1, to)
		});
		if (last && to < s.ayahs && to - from + 1 < 10) out.push({
			id: "add-next",
			icon: "plus",
			label: t("ed.addAyah", { ref: `${n}:${to + 1}` }),
			action: () => goRange(from, to + 1)
		});
		if ((i === 0 || last) && to > from) out.push({
			id: "remove",
			icon: "trash",
			label: t("ed.removeAyah", { ref: `${n}:${ayahNo(i)}` }),
			action: () => i === 0 ? goRange(from + 1, to) : goRange(from, to - 1)
		});
		return out;
	}
	let tool = null;
	let option = null;
	let selection = null;
	const panelTitle = h("h2", {});
	const panelBody = h("div", { class: "sheet-body panel" });
	const panelScrub = h("input", {
		class: "panel-scrub",
		type: "range",
		min: "0",
		max: "1",
		step: "0.01",
		value: "0",
		"aria-label": t("ed.scrub")
	});
	panelScrub.addEventListener("input", () => {
		if (!tl || exporting) return;
		if (playing) pause();
		t$1 = Math.min(tl.duration, Math.max(0, Number(panelScrub.value)));
		spine.reveal(t$1);
		dirty = true;
	});
	const panel = h("section", {
		class: "sheet",
		hidden: true
	}, panelScrub, h("div", { class: "sheet-head" }, panelTitle, h("button", {
		class: "icon-btn sheet-close",
		"aria-label": t("common.done"),
		onclick: () => {
			picking = null;
			openOption(null);
		}
	}, icon("check"))), panelBody);
	const bar = h("nav", {
		class: "toolbar",
		"aria-label": t("ed.tools")
	});
	const iconOf = (o) => typeof o.icon === "function" ? o.icon() : icon(o.icon);
	function barButton(o, onclick) {
		const on = o.toggle ? o.toggle.get() : option?.id === o.id;
		return h("button", {
			class: `tool${on ? " on" : ""}${o.toggle ? " toggle-tool" : ""}`,
			disabled: o.disabled?.() ?? false,
			onclick,
			"aria-pressed": o.toggle ? String(on) : void 0
		}, h("span", { class: "tool-icon" }, iconOf(o)), h("span", {}, o.label));
	}
	function runOption(o) {
		if (exporting) return;
		if (o.toggle) {
			o.toggle.set(!o.toggle.get());
			changed();
		} else if (o.action) {
			o.action();
			refreshUI();
		} else openOption(o);
	}
	function openTool(x) {
		tool = x;
		if (x) savePref("lastTool", x.id);
		selection = null;
		layerSel = null;
		option = null;
		if (x && x.options.length === 1 && x.options[0].panel) option = x.options[0];
		refreshUI();
	}
	function openOption(o) {
		option = o;
		if (!o && tool && tool.options.length === 1) tool = null;
		refreshUI();
	}
	function select(sel) {
		selection = sel;
		layerSel = null;
		tool = null;
		option = null;
		refreshUI();
	}
	const back = (label, onclick) => h("button", {
		class: "tool back",
		"aria-label": t("common.back"),
		onclick
	}, h("span", { class: "tool-icon" }, icon("back")), h("span", {}, label));
	function refreshUI() {
		if (layerSel) {
			shownOnKey = keyIndex(project.motion?.[layerSel], t$1) >= 0;
			bar.replaceChildren(back(t(layerSel === "text" ? "mv.text" : "mv.bg"), () => selectLayer(null)), ...layerOptions(layerSel).map((o) => barButton(o, () => runOption(o))));
		} else if (selection) bar.replaceChildren(back(t(selection.kind === "scene" ? "ed.scene" : "ed.audio"), () => select(null)), ...selectionOptions(selection).map((o) => barButton(o, () => runOption(o))));
		else if (tool) bar.replaceChildren(back(tool.label, () => openTool(null)), ...tool.options.map((o) => barButton(o, () => runOption(o))));
		else bar.replaceChildren(...TOOLS.map((x) => h("button", {
			class: "tool",
			onclick: () => openTool(x)
		}, h("span", { class: "tool-icon" }, icon(x.icon)), h("span", {}, x.label))));
		const content = option?.panel?.();
		panel.hidden = !content;
		if (content && tl) {
			panelScrub.max = String(tl.duration);
			panelScrub.value = String(t$1);
		}
		studio.classList.toggle("panel-open", !!content);
		panelTitle.textContent = option ? option.id.startsWith("c-") ? t("ed.colourOf", { what: option.label }) : option.label : "";
		const next = content ?? [];
		if (next.length !== panelBody.childNodes.length || next.some((x, i) => panelBody.childNodes[i] !== x)) panelBody.replaceChildren(...next);
		canvas.classList.toggle("picking", !!picking);
		spine.invalidate();
	}
	/** Show an effect: play from the start of the text on screen (or the first). */
	function previewText() {
		if (!tl || playing) return;
		const evs = tl.ayat.flatMap((a) => a.events.filter((e) => e.start < a.end));
		const ev = evs.find((e) => t$1 >= e.start && t$1 < e.end) ?? evs.find((e) => e.start >= t$1) ?? evs[0];
		if (!ev) return;
		t$1 = Math.max(0, ev.start - .05);
		spine.reveal(t$1);
		play();
	}
	/** Show a transition: play across the nearest scene change. */
	function previewTransition() {
		if (!tl || playing || tl.scenes.length < 2) return;
		const c = tl.scenes.slice(1).map((x) => x.start).reduce((a, b) => Math.abs(b - t$1) < Math.abs(a - t$1) ? b : a);
		t$1 = Math.max(0, c - 1.5);
		spine.reveal(t$1);
		play();
	}
	const spine = createSpine({
		timeline: () => tl,
		plan: () => plan,
		time: () => t$1,
		playing: () => playing,
		scenes: () => project.scenes,
		transition: () => project.transition,
		snap: () => project.sceneSnap,
		selection: () => selection,
		select: (sel) => {
			if (!exporting) select(sel);
		},
		onScrubStart: () => pause(),
		seek: (x) => {
			t$1 = x;
			dirty = true;
		},
		resizeScenes,
		moveScene: (a, b) => {
			if (!exporting) moveScene(a, b);
		},
		addScene: () => {
			if (!exporting) {
				tool = TOOLS.find((x) => x.id === "scenes");
				selection = null;
				option = tool.options.find((o) => o.id === "add");
				refreshUI();
			}
		},
		audioTrim,
		trimAudio: (i, hd, tlv) => {
			if (!exporting) trimAudio(i, hd, tlv);
		},
		setGap: (i, g) => {
			if (!exporting) setGap(i, g);
		},
		tail: () => project.tail ?? 0,
		setTail: (v) => {
			if (!exporting) setTail(v);
		},
		keys: () => layerSel ? keyTimes(layerSel) : option?.id === "watermark" ? project.mark?.anim?.keys.map((k) => k.t) ?? [] : []
	});
	const touch = attachTouch({
		canvas,
		project: () => project,
		time: () => t$1,
		info: () => drawn,
		enabled: () => !!tl && !exporting && !picking && !studio.classList.contains("watching") && !studio.classList.contains("premiere"),
		layer: () => layerSel,
		select: (l) => selectLayer(l),
		onStart: () => {
			if (playing) pause();
		},
		live: () => {
			dirty = true;
			spine.refresh();
		},
		done: () => changed(),
		hint: () => toast(t("mv.bg-zoom")),
		markMove: (x, top, live) => {
			const m = project.mark;
			if (!m || exporting) return;
			const wasTop = m.pos === "tl" || m.pos === "tr";
			markPlaced(m, t$1, { x: Math.round(x * 1e3) / 1e3 });
			m.pos = top ? x < .5 ? "tl" : "tr" : x < .34 ? "bl" : x > .66 ? "br" : "bc";
			saveMark(m);
			if (top !== wasTop) rebuild();
			dirty = true;
			if (!live) changed(option?.id === "watermark");
		},
		wmMove: (x, live) => {
			if (exporting) return;
			if (Math.abs(x - .5) < .02) delete project.wmX;
			else project.wmX = Math.round(x * 1e3) / 1e3;
			dirty = true;
			if (!live) changed();
		}
	});
	canvas.addEventListener("pointerdown", (e) => {
		if (!picking) return;
		const r = canvas.getBoundingClientRect();
		const x = Math.round((e.clientX - r.left) / r.width * canvas.width), y = Math.round((e.clientY - r.top) / r.height * canvas.height);
		const [R, G, B] = pctx.getImageData(x, y, 1, 1).data;
		project.colors[picking] = `#${[
			R,
			G,
			B
		].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
		picking = null;
		changed();
	});
	const qualityLabel = h("span", {}, quality === 1280 ? "720P" : "1080P");
	const qualityMenu = h("div", {
		class: "quality-menu",
		hidden: true
	});
	const drawQualityMenu = () => qualityMenu.replaceChildren(...[[
		1920,
		"1080P",
		t("ed.q1080")
	], [
		1280,
		"720P",
		t("ed.q720")
	]].map(([q, l, d]) => h("button", {
		class: `menu-item${quality === q ? " on" : ""}`,
		onclick: () => {
			quality = q;
			setExportQuality(q);
			qualityLabel.textContent = l;
			qualityMenu.hidden = true;
		}
	}, h("b", {}, l), h("span", { class: "muted small" }, d))), h("button", {
		class: "menu-item",
		onclick: () => {
			qualityMenu.hidden = true;
			openDebugPanel();
		}
	}, h("b", {}, t("list.deviceCheck")), h("span", { class: "muted small" }, t("ed.deviceCheckSub"))));
	const qualityBtn = h("button", {
		class: "quality",
		onclick: () => {
			drawQualityMenu();
			qualityMenu.hidden = !qualityMenu.hidden;
		}
	}, qualityLabel, icon("down", 16));
	const exportBtn = h("button", {
		class: "primary brand-btn export-open",
		onclick: () => exportTapped()
	}, t("ed.export"));
	let premiered = "";
	const premiereTitle = h("p", { class: "premiere-title" }, t("ed.premiere"));
	const premiereBar = h("div", { class: "premiere-bar" }, premiereTitle, h("div", { class: "premiere-actions" }, h("button", {
		class: "chip",
		onclick: () => endPremiere()
	}, t("ed.keep-editing")), h("button", {
		class: "primary brand-btn",
		onclick: () => {
			premiered = JSON.stringify(project);
			endPremiere();
			doExport();
		}
	}, t("ed.export"))));
	function exportTapped() {
		if (exportBtn.disabled) return;
		if (premiered === JSON.stringify(project)) return void doExport();
		startPremiere(t("ed.premiere"));
	}
	async function startPremiere(title) {
		if (!audio || !tl || !mediaReady) return toast(t("ed.stillLoading"));
		pause();
		t$1 = 0;
		premiereTitle.textContent = title;
		studio.classList.add("premiere");
		await play();
		if (!playing || ac?.state !== "running") {
			pause();
			return;
		}
		watch(true);
	}
	function endPremiere() {
		studio.classList.remove("premiere");
		pause();
	}
	const exportPathLabel = h("p", { class: "muted small" });
	const progressBar = lanternProgress();
	const progressText = h("div", { class: "export-pct" }, "0%");
	const cancelBtn = h("button", {
		class: "chip",
		onclick: () => exporting?.abort()
	}, t("common.cancel"));
	const progressRow = h("div", { class: "export-progress" }, progressBar.el, progressText, note(t("ed.keep-this-screen-open-while-the-video-is")), exportPathLabel, cancelBtn);
	const result = h("div", {
		class: "export-result",
		hidden: true
	});
	const shareExtras = h("div", { class: "share-extras" });
	const overlay = h("div", {
		class: "export-overlay",
		hidden: true
	}, progressRow, result, shareExtras);
	const studio = h("div", { class: "studio" }, h("header", { class: "studio-top" }, h("div", { class: "top-left" }, h("a", {
		class: "ctl",
		href: `#/s/${n}/${from}`,
		"aria-label": t("ed.close")
	}, icon("close")), h("button", {
		class: "chip top-ayat",
		"aria-label": t("create.pick"),
		onclick: () => {
			if (exporting) return;
			setReelLook(lookOf(project));
			__vitePreload(() => import("./ayahPicker-CvC2O_U0.js").then((m) => m.openAyahPicker(n, true, from, to)), __vite__mapDeps([4,5,2,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20]), import.meta.url);
		}
	}, uiRef(s, from, to), icon("down", 14)), h("a", {
		class: "ctl",
		href: "#/drafts",
		"aria-label": t("create.drafts"),
		title: t("create.drafts")
	}, icon("film"))), h("div", { class: "top-right" }, qualityBtn, exportBtn, qualityMenu)), h("div", { class: "studio-stage" }, stage), h("div", { class: "transport" }, timeLabel, h("div", { class: "play-group" }, restartBtn, playBtn), h("div", { class: "ctl-group" }, undoBtn, redoBtn, fullBtn)), h("div", { class: "studio-bottom" }, spine.el, bar, panel), premiereBar, overlay);
	root.querySelector(":scope > .studio-shell")?.remove();
	root.append(studio);
	built = true;
	let firstReel = false;
	let starterWanted = false;
	if (draft) tool = TOOLS.find((x) => x.id === readPref("lastTool")) ?? null;
	else {
		let keepLook = false;
		try {
			keepLook = sessionStorage.getItem("reelKeepLook") === "1";
			sessionStorage.removeItem("reelKeepLook");
		} catch {}
		try {
			sessionStorage.removeItem("reelFresh");
		} catch {}
		const tplVibe = template?.look.startsWith("vibe:") ? VIBES.find((v) => `vibe:${v.id}` === template.look) : void 0;
		const tplStyle = template?.look.startsWith("style:") ? STYLES.find((x) => `style:${x.id}` === template.look) : void 0;
		if (template) {
			savePref("studioSeen", "1");
			if (tplVibe) applyVibe(project, tplVibe);
			else if (tplStyle) applyStyle(project, tplStyle);
			fitClips();
		} else if (!keepLook) {
			if (!readPref("studioSeen")) {
				savePref("studioSeen", "1");
				firstReel = true;
				applyVibe(project, recommendVibe(null, (/* @__PURE__ */ new Date()).getHours()).vibe);
				fitClips();
			}
			starterWanted = !project.scenes.some((id) => id.startsWith("u:"));
		}
	}
	if (starterWanted) {
		const id = await takeStarter().catch(() => null);
		if (id) useStarter(id);
		else {
			const was = JSON.stringify(project.scenes);
			waitStarter().then((x) => {
				if (!x || !alive || JSON.stringify(project.scenes) !== was) return;
				useStarter(x);
				showPoster();
				loadScenes();
				rebuild();
				if (hIndex === 0) history[0] = JSON.stringify(project);
			});
		}
	}
	history[0] = JSON.stringify(project);
	showPoster();
	refreshUI();
	if (knownPath() === null) {
		exportBtn.disabled = true;
		exportBtn.title = t("ed.noExport");
	}
	const resize = () => {
		const zoom = Math.max(1, window.visualViewport?.scale ?? 1);
		setFrame(project.format);
		const w = Math.min(W, Math.round(canvas.getBoundingClientRect().width * (devicePixelRatio || 1) * zoom * previewScale)) || 540;
		canvas.width = w;
		canvas.height = Math.round(w * H / W);
		pctx.setTransform(w / W, 0, 0, w / W, 0, 0);
		dirty = true;
	};
	const ro = new ResizeObserver(resize);
	ro.observe(canvas);
	fitStage();
	window.visualViewport?.addEventListener("resize", resize);
	const setStatus = (msg) => {
		status.textContent = msg;
		status.hidden = !msg;
	};
	/** Apply the pacing (pause between ayat, cards) to the loaded recitation, then rebuild the text. */
	function arrange() {
		if (!base) return;
		const pc = pacing(project);
		const was = playing;
		pause();
		plan = arrangeReel(base.plan, pc);
		voice = polishAudio(addEcho(plan.pieces.some((x) => x.from !== x.at) || pc.pause || pc.intro || pc.outro || pc.tail || pc.gaps.some(Boolean) ? arrangeAudio(base.audio, plan.pieces, plan.duration) : base.audio, project.echo));
		audio = addAmbience(voice, project.ambience);
		spine.setAudio(voice);
		rebuild();
		if (was) play();
	}
	/** The preview takes the reel's format (also after undo / redo). */
	function fitStage() {
		const f = project.format ?? "9:16";
		if (f === shownFormat) return;
		shownFormat = f;
		const [fw, fh] = FORMATS[f];
		stage.style.setProperty("--fr", String(fh / fw));
		stage.style.aspectRatio = `${fw} / ${fh}`;
		resize();
	}
	function rebuild() {
		fitStage();
		if (!plan) return;
		const trId = project.translation ?? currentTranslation();
		if (englishBy.has(trId)) english = englishBy.get(trId);
		else surahTranslation(n, trId).then((all) => {
			englishBy.set(trId, all.slice(from - 1, to));
			if (alive) rebuild();
		}, () => toast(t("tr.failed")));
		const info = translationInfo(trId);
		tl = buildTimeline(measure, {
			translation: {
				credit: info.translator,
				dir: info.dir
			},
			surah: s,
			reciter: reciterById(project.reciterId),
			plan,
			arabic,
			english,
			meanings,
			mode: mode(),
			wordsPerStep: project.wordsPerStep,
			translationMode: project.translationMode,
			style: frameStyle(project),
			sceneMode: project.sceneMode,
			sceneCount: project.scenes.length,
			sceneLengths: project.sceneLengths
		});
		const src = voice ?? audio;
		if (src) {
			const known = knownBreath(src);
			if (known) tl.breath = known;
			else if (project.cinema) idle(() => {
				if (!alive || (voice ?? audio) !== src) return;
				const b = breathOf(src);
				if (tl) tl.breath = b;
				dirty = true;
			});
		}
		if (project.tajweed) {
			if (tajweedData) tl.ayat.forEach((a, i) => {
				a.tajweed = tajweedData[i];
			});
			else ensureTajweed();
		}
		spine.invalidate();
		if (t$1 > tl.duration) t$1 = 0;
		if (!parked && t$1 === 0) {
			parked = true;
			const ev = tl.ayat[0]?.events[0];
			if (ev) {
				t$1 = Math.min(Math.max(ev.start + .9, OPEN + .2), Math.max(ev.start, ev.end - .05), tl.duration);
				spine.reveal(t$1);
				parkedAt = t$1;
			}
		}
		if (selection?.kind === "scene" && selection.index >= tl.scenes.length) selection = null;
		dirty = true;
	}
	let tajweedData = null;
	let tajweedLoading = false;
	function ensureTajweed() {
		if (tajweedData || tajweedLoading) return;
		tajweedLoading = true;
		surahTajweed(n).then((all) => {
			tajweedData = all.slice(from - 1, to).map(parseTajweed);
			if (alive) rebuild();
		}, () => {
			tajweedLoading = false;
			toast(t("ed.tajweed-failed"));
		});
	}
	const reels = /* @__PURE__ */ new Map();
	/** Ayat the reciter joins in one breath are never cut apart (owner request 2026-11-02): a selection that
	*  ends inside one breath takes in the next ayah, once per range — taking it out again is kept. */
	function keepBreath(plan) {
		const j = plan.joins;
		if (!j || exporting) return false;
		const key = `joinKept:${n}:${from}-${to}`;
		try {
			if (sessionStorage.getItem(key)) return false;
		} catch {
			return false;
		}
		if (!j[j.length - 1] || to >= s.ayahs || to - from + 1 >= 10) return false;
		try {
			sessionStorage.setItem(key, "1");
		} catch {}
		toast(t("ed.joined", { ref: `${n}:${to + 1}` }));
		goRange(from, to + 1);
		return true;
	}
	let audioReq = 0;
	async function loadAudio() {
		const req = ++audioReq;
		pause();
		const r = reciterById(project.reciterId);
		plan = null;
		audio = null;
		voice = null;
		spine.setAudio(null);
		base = null;
		tl = null;
		setStatus(t("ed.loadingRecitation"));
		syncText = t("ed.loadingTimings");
		try {
			if (!reels.has(r.id)) {
				const p = loadReel(r, n, from, arabic, wordMap, (msg) => {
					if (req === audioReq) setStatus(msg);
				});
				p.catch(() => reels.delete(r.id));
				reels.set(r.id, p);
				while (reels.size > 2) reels.delete(reels.keys().next().value);
			}
			const reel = await reels.get(r.id);
			if (req !== audioReq || !alive) return;
			if (reel.plan.onset === void 0) reel.plan.onset = voiceOnset(reel.audio.getChannelData(0), reel.audio.sampleRate, reel.plan.ayat[0].start);
			if (!reel.plan.joins) reel.plan.joins = breathJoins(reel.plan, reel.audio.getChannelData(0), reel.audio.sampleRate, s.ayahs);
			base = reel;
			if (keepBreath(reel.plan)) return;
			syncText = base.plan.wordTimed ? t("ed.wordSynced") : t(base.plan.source === "everyayah" ? "ed.noTimingsEveryayah" : base.plan.source === "mp3quran" ? "ed.noTimingsMp3quran" : "ed.noTimings");
			arrange();
			refreshUI();
			setStatus(mediaReady ? "" : t("ed.loadingBackground"));
		} catch (e) {
			if (req !== audioReq) return;
			if (e instanceof UncheckedRange) {
				unchecked.add(r.id);
				project.reciterId = 7;
				toast(t("ed.reciter-unchecked", { name: r.short }));
				changed();
				return loadAudio();
			}
			setStatus(navigator.onLine ? t("ed.audioFailed", { msg: errMsg(e) }) : t("ed.offlineAudio"));
		}
	}
	let bgReq = 0;
	async function loadScenes() {
		const req = ++bgReq;
		const pool = [...media];
		const next = await Promise.all(project.scenes.map((id) => {
			const b = backgroundById(id);
			const k = pool.findIndex((m) => m.bg === b);
			if (k >= 0) return pool.splice(k, 1)[0];
			return loadBackground(b).catch((e) => {
				toast(t("ed.bgFailed", { msg: e instanceof Error ? e.message : String(e) }));
				return { bg: backgroundById("charcoal") };
			});
		}));
		if (req !== bgReq || !alive) {
			for (const m of next) if (!media.includes(m)) disposeMedia(m);
			return;
		}
		for (const m of media) if (!next.includes(m)) disposeMedia(m);
		media = next;
		mediaVersion++;
		mediaReady = true;
		if (tl) setStatus("");
		dirty = true;
	}
	await Promise.all([
		document.fonts.load("80px \"UthmanicHafs\"", arabic[0]),
		document.fonts.load("54px \"AmiriQuran\"", s.ar),
		document.fonts.load("40px Nunito", "Aa")
	]).catch(() => {});
	loadAudio();
	loadScenes();
	async function play() {
		if (!audio || !tl || !mediaReady || exporting) return;
		ac ??= new AudioContext();
		await ac.resume();
		if (t$1 >= tl.duration - .05) t$1 = 0;
		if (parkedAt !== null && t$1 === parkedAt) t$1 = 0;
		parkedAt = null;
		src = ac.createBufferSource();
		src.buffer = audio;
		src.connect(ac.destination);
		src.start(0, t$1);
		startCtx = ac.currentTime;
		startT = t$1;
		playing = true;
		setPlayIcon();
	}
	/** Back to the first frame (keeps playing if it was). */
	function restart() {
		const was = playing;
		pause();
		t$1 = 0;
		spine.reveal(0);
		dirty = true;
		if (was) play();
	}
	/** Play a moment around reel time a..b (e.g. a silence just edited), then stop. */
	function playAround(a, b) {
		if (!tl) return;
		pause();
		t$1 = Math.max(0, a - 1.2);
		stopAt = Math.min(tl.duration, b + 1.2);
		play();
	}
	function pause() {
		stopAt = 0;
		if (src) {
			src.onended = null;
			try {
				src.stop();
			} catch {}
			src.disconnect();
			src = null;
		}
		if (playing && ac) t$1 = startT + ac.currentTime - startCtx;
		playing = false;
		setPlayIcon();
		dirty = true;
	}
	let raf = 0;
	let preparedKey = "";
	function setPreviewScale(k) {
		if (k === previewScale) return;
		previewScale = k;
		trialReset();
		trialMean[0] = trialMean[1] = 0;
		resize();
	}
	let trialSide = 0, trialFrom = 0, trialFrames = 0, trialLast = 0;
	const trialMean = [0, 0];
	function trialReset() {
		trialSide = 0;
		trialFrom = 0;
		trialFrames = 0;
		trialLast = 0;
	}
	function gpuTrialStep(now) {
		if (gpuPicked()) return;
		if (!playing) {
			gpuTrial(null);
			trialReset();
			return;
		}
		gpuTrial(trialSide === 0);
		if (!trialFrom) trialFrom = now;
		if (trialLast && ++trialFrames > 3) trialMean[trialSide] += now - trialLast;
		trialLast = now;
		const counted = trialFrames - 3;
		if (counted >= 37 || counted >= 5 && now - trialFrom > 1500) {
			trialMean[trialSide] /= counted;
			if (trialSide === 1) {
				gpuTrial(null);
				gpuPick(!(trialMean[1] < trialMean[0] * .92));
			}
			trialSide++;
			trialFrom = 0;
			trialFrames = 0;
			trialLast = 0;
		}
	}
	function pacePlayback(now) {
		gpuTrialStep(now);
		if (!playing) {
			lastFrameAt = 0;
			gapCount = 0;
			frameGap = 0;
			if (previewScale !== 1) setPreviewScale(1);
			return;
		}
		if (previewScale !== playScale && gapCount === 0) setPreviewScale(playScale);
		if (lastFrameAt) {
			frameGap = frameGap ? frameGap * .92 + (now - lastFrameAt) * .08 : now - lastFrameAt;
			if ((++gapCount > 30 && frameGap > 22 || gapCount > 5 && frameGap > 80) && playScale > .5) {
				playScale = playScale > .75 ? .75 : .5;
				try {
					localStorage.setItem("studioPlayScale", String(playScale));
				} catch {}
				setPreviewScale(playScale);
				gapCount = 1;
				frameGap = 0;
			} else if (!cap30 && playScale <= .5 && gapCount > 30 && frameGap > 22) cap30 = true;
			else if (!cap30 && gapCount > 120 && frameGap < 15 && playScale < 1) {
				playScale = playScale < .75 ? .75 : 1;
				try {
					localStorage.setItem("studioPlayScale", String(playScale));
				} catch {}
				setPreviewScale(playScale);
				gapCount = 1;
				frameGap = 0;
			}
		} else gapCount = 0;
		lastFrameAt = now;
	}
	function frame(now = performance.now()) {
		raf = requestAnimationFrame(frame);
		if (exporting || !tl || !mediaReady) return;
		pacePlayback(now);
		if (firstReel && audio) {
			firstReel = false;
			startPremiere(t("ed.first-reel"));
		}
		if (playing && ac) {
			t$1 = startT + ac.currentTime - startCtx;
			if (t$1 >= tl.duration) {
				pause();
				t$1 = tl.duration;
			} else if (stopAt && t$1 >= stopAt) pause();
			dirty = true;
		}
		const key = `${t$1}|${mediaVersion}|${JSON.stringify(tl.scenes.map((x) => [x.start, x.entry]))}|${JSON.stringify(project.clips)}|${project.slowmo}`;
		if (playing || key !== preparedKey && !media.some((m) => m.video?.isBusy)) {
			preparedKey = key;
			prepareScenes(sceneSpans(tl.scenes, project.transition), t$1, media, project.clips, true, project.slowmo ?? 1)?.then((ch) => {
				if (ch) dirty = true;
			});
		}
		spine.frame();
		if (!dirty) return;
		if (playing && cap30 && now - lastDrawAt < 30) return;
		lastDrawAt = now;
		dirty = false;
		render(pctx, t$1, project, tl, media, drawn);
		firstFrameShown();
		if (mediaReady && audio) perfEditor();
		const guides = touch.guides();
		if (guides) drawGuides(pctx, guides.centred);
		if (layerSel && !studio.classList.contains("watching")) drawSelection(pctx, layerSel, drawn);
		if (layerSel && keyIndex(project.motion?.[layerSel], t$1) >= 0 !== shownOnKey) refreshUI();
		if (option?.id === "watermark" && project.mark) {
			const kb = studio.querySelector(".mk-key"), on = markKeyAt(project.mark, t$1) >= 0;
			if (kb && kb.classList.contains("on") !== on) {
				kb.classList.toggle("on", on);
				kb.textContent = t(on ? "mv.key-remove" : "mv.key-add");
			}
		}
		timeLabel.textContent = `${clock(t$1)} / ${clock(tl.duration)}`;
		if (!panel.hidden) {
			panelScrub.max = String(tl.duration);
			if (document.activeElement !== panelScrub) panelScrub.value = String(t$1);
		}
	}
	raf = requestAnimationFrame(frame);
	let resultUrl = "";
	/** Creators of the stock media in this reel (Pixabay, Pexels), ready to paste into the post's caption. */
	function creditsBlock() {
		const seen = /* @__PURE__ */ new Map();
		for (const id of project.scenes) {
			const b = backgroundById(id);
			if ((b.kind === "image" || b.kind === "video") && b.credit) seen.set(b.credit.url, b.credit);
		}
		if (!seen.size) return null;
		const list = [...seen.values()];
		const text = `Background${list.length > 1 ? "s" : ""}: ${list.map((c) => `${c.author} on ${c.source}`).join(", ")}`;
		return h("div", { class: "export-credits" }, h("p", { class: "small" }, "Background", list.length > 1 ? "s" : "", " by ", ...list.flatMap((c, i) => [
			i ? ", " : "",
			h("a", {
				href: c.url,
				target: "_blank",
				rel: "noopener"
			}, c.author),
			` on ${c.source}`
		])), h("button", {
			class: "chip",
			onclick: () => navigator.clipboard?.writeText(text).then(() => toast(t("ed.creditsCopied")), () => toast(text))
		}, t("ed.copyCredits")));
	}
	/** What the reel promises: the exact text, and timing from the reciter's own words (or none guessed). */
	function trustLine() {
		const r = reciterById(project.reciterId);
		return h("p", { class: "trust-line" }, icon("check", 16), t(wordTimed() ? "ed.trust-timed" : "ed.trust-ayah", { r: reciterCredit(r) }));
	}
	/** The caption's languages and whether it carries the ayat: remembered on this device. */
	const captionLang = () => {
		try {
			const v = localStorage.getItem("captionLang");
			if (v === "ar" || v === "en" || v === "both") return v;
		} catch {}
		return "both";
	};
	const captionAyat = () => {
		try {
			return localStorage.getItem("captionAyat") !== "off";
		} catch {
			return true;
		}
	};
	const setPref = (k, v) => {
		try {
			localStorage.setItem(k, v);
		} catch {}
	};
	const CAP_EN = { part: (k, of) => `Part ${k} of ${of}` };
	/** A caption ready to paste, in Arabic, English or both (the caption's own language, whatever the app's
	*  language): dedication, reference, the ayat themselves (the Arabic exactly as in the reel and/or the
	*  whole-ayah translation; each only when it fits whole: never cut, rule 1), reciter, background
	*  credits, a few calm hashtags and the link. Editable before copying. */
	function captionText(lang = captionLang(), withAyat = captionAyat()) {
		const r = reciterById(project.reciterId);
		const range = `${n}:${from}${to > from ? `–${to}` : ""}`;
		const ar = lang !== "en", en = lang !== "ar";
		const part = project.series ? {
			k: project.series.part,
			n: project.series.of
		} : null;
		const lines = [];
		if (project.dedication) lines.push(project.dedication, "");
		if (ar) lines.push(`${s.ar} · ${range}${part ? ` · الجزء ${part.k} من ${part.n}` : ""}`);
		if (en) lines.push(`${s.en} · ${range}${part ? ` · ${CAP_EN.part(part.k, part.n)}` : ""}`);
		if (withAyat) {
			const arText = arabic.join(" ");
			if (ar && arText.length <= 1400) lines.push("", arText);
			const tr = english.map((x, i) => `${x} (${n}:${from + i})`).join("\n");
			const by = translationInfo(project.translation ?? currentTranslation()).translator;
			if (en && tr.length <= 1400) lines.push("", tr, `— ${by}`);
		}
		lines.push("");
		if (ar) lines.push(`بتلاوة ${reciterCredit(r)}`);
		if (en) lines.push(`Recited by ${reciterCredit(r)}`);
		const credits = /* @__PURE__ */ new Map();
		for (const id of project.scenes) {
			const b = backgroundById(id);
			if ((b.kind === "image" || b.kind === "video") && b.credit) credits.set(b.credit.url, b.credit);
		}
		if (credits.size) {
			const list = [...credits.values()].map((c) => `${c.author} (${c.source})`).join(", ");
			lines.push(`${ar && !en ? "الخلفية" : "Background"}: ${list}`);
		}
		const tag = (x) => "#" + x.normalize("NFKD").replace(/[^A-Za-z0-9]/g, "");
		const arTag = (x) => "#" + x.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "").replace(/ٱ/g, "ا").trim().replace(/\s+/g, "_");
		const tags = [
			...ar ? [
				"#القرآن_الكريم",
				"#تلاوة",
				arTag(s.ar)
			] : [],
			...en ? [
				"#Quran",
				"#QuranRecitation",
				tag(s.en)
			] : [],
			tag(r.short ?? r.name)
		].filter((x) => x.length > 2);
		lines.push("", tags.join(" "), "");
		const link = templateLink();
		if (ar) lines.push(`اصنع هذا المقطع بنفسك في Ayah Studio: ${link}`);
		else lines.push(`Make this reel yourself in Ayah Studio: ${link}`);
		return lines.join("\n");
	}
	/** A link that opens this reel (ayat, reciter, and the look when it is one of our styles or vibes)
	*  as a new reel in Ayah Studio: anyone who sees the post can make their own. */
	function templateLink() {
		const vibe = currentVibe(project);
		const style = vibe ? null : currentStyle(project);
		const look = vibe ? `vibe:${vibe}` : style ? `style:${style}` : "";
		const range = project.to > project.from ? `${project.from}-${project.to}` : String(project.from);
		return shareableLink(`#/t/${n}/${range}/${project.reciterId}${look ? `/${look}` : ""}`);
	}
	let captionEl = null;
	function captionBlock() {
		const box = h("textarea", {
			class: "caption-text",
			rows: "7",
			"aria-label": t("ed.caption")
		});
		captionEl = box;
		box.value = captionText();
		const opts = h("div", { class: "caption-opts" });
		const paint = () => opts.replaceChildren(h("div", { class: "chips" }, ...[
			"ar",
			"en",
			"both"
		].map((v) => h("button", {
			class: `chip${captionLang() === v ? " on" : ""}`,
			onclick: () => {
				setPref("captionLang", v);
				box.value = captionText();
				paint();
			}
		}, t(`ed.cap-lang-${v}`)))), h("div", { class: "chips" }, h("button", {
			class: `chip${captionAyat() ? " on" : ""}`,
			onclick: () => {
				setPref("captionAyat", captionAyat() ? "off" : "on");
				box.value = captionText();
				paint();
			}
		}, t("ed.cap-ayat"))));
		paint();
		return h("div", { class: "caption-box" }, h("p", { class: "small muted" }, t("ed.caption-note")), opts, box, h("button", {
			class: "chip",
			onclick: () => navigator.clipboard?.writeText(box.value).then(() => toast(t("ed.caption-copied")), () => {
				box.select();
			})
		}, t("ed.caption-copy")));
	}
	/** The same look on the next ayat (or ayat picked in the reader). */
	function makeAnother() {
		const len = to - from;
		const a = to + 1, b = Math.min(s.ayahs, to + 1 + len);
		const go = (hash) => {
			try {
				sessionStorage.setItem("reelKeepLook", "1");
			} catch {}
			location.hash = hash;
		};
		return h("div", { class: "make-another" }, h("p", { class: "small" }, t("ed.another")), h("div", { class: "chips" }, a <= s.ayahs ? h("button", {
			class: "chip on",
			onclick: () => go(`#/reel/${n}/${a}-${b}`)
		}, t("ed.another-next", { ref: `${n}:${a}${b > a ? `–${b}` : ""}` })) : null, h("button", {
			class: "chip",
			onclick: () => go(`#/s/${n}/${Math.min(s.ayahs, to + 1)}`)
		}, t("ed.another-pick"))));
	}
	/** Android: a notification when the reel is ready while the app is in the background. */
	async function askToNotify() {
		if (!isNative()) return;
		try {
			const { LocalNotifications } = await __vitePreload(async () => {
				const { LocalNotifications } = await import("./esm-BL2EH6AX.js");
				return { LocalNotifications };
			}, __vite__mapDeps([21,2,19]), import.meta.url);
			const p = await LocalNotifications.checkPermissions();
			if (p.display === "prompt" || p.display === "prompt-with-rationale") await LocalNotifications.requestPermissions();
		} catch {}
	}
	async function notifyReady() {
		if (!isNative()) return;
		try {
			const { LocalNotifications } = await __vitePreload(async () => {
				const { LocalNotifications } = await import("./esm-BL2EH6AX.js");
				return { LocalNotifications };
			}, __vite__mapDeps([21,2,19]), import.meta.url);
			if ((await LocalNotifications.checkPermissions()).display !== "granted") return;
			await LocalNotifications.schedule({ notifications: [{
				id: 7300,
				title: t("ed.ready-title"),
				body: uiRef(s, from, to),
				smallIcon: "ic_stat_crescent"
			}] });
		} catch {}
	}
	/** Save / Share in the Android app: the file is written once, then shared by its URI. */
	function nativeActions(blob, name) {
		let saving = null;
		const saveBtn = h("button", { class: "primary" }, icon("save", 18), t("ed.save"));
		const label = saveBtn.lastChild;
		const save = () => {
			saving ??= saveVideo(blob, name, (f) => {
				label.data = t("ed.saving", { p: Math.round(f * 100) });
			}).then((r) => {
				label.data = t("ed.saved");
				toast(t("ed.savedTo", { where: r.where }));
				return r;
			}, (e) => {
				saving = null;
				label.data = t("ed.save");
				throw e;
			});
			return saving;
		};
		const fail = (what) => (e) => toast(`${what}: ${errMsg(e)}`);
		saveBtn.onclick = () => void save().catch(fail(t("ed.saveFailed")));
		return h("div", { class: "export-actions" }, saveBtn, h("button", {
			class: "primary alt",
			onclick: () => void save().then((r) => {
				const text = captionEl?.value ?? captionText();
				navigator.clipboard?.writeText(text).then(() => toast(t("ed.caption-shared")), () => {});
				addShare();
				return shareFile(r.uri, t("ed.shareTitle"), text).catch((e) => {
					if (!/cancel/i.test(String(e?.message ?? e))) fail(t("ed.shareFailed"))(e);
				});
			}, fail(t("ed.saveFailed")))
		}, icon("share", 18), t("ed.share")));
	}
	async function doExport() {
		const { path } = await capabilities();
		if (!path || !tl || !audio || !mediaReady) {
			toast(path ? t("ed.stillLoading") : t("ed.exportUnsupported"));
			return;
		}
		pause();
		commit();
		exportPathLabel.textContent = describePath(path);
		if (project.cinema && (voice ?? audio)) tl.breath = breathOf(voice ?? audio);
		await loadLogo(project.mark?.logo);
		exporting = new AbortController();
		overlay.hidden = false;
		progressRow.hidden = false;
		result.hidden = true;
		shareExtras.replaceChildren(trustLine(), isIOS() ? h("p", { class: "muted small" }, t("ios.keepOpen")) : "", captionBlock());
		askToNotify();
		const ctrl = exporting;
		const guard = exportGuard(t("ed.exporting-title"), t("ed.exporting-cancel"), () => ctrl.abort());
		const setProgress = (f) => {
			progressBar.set(f);
			progressText.textContent = `${Math.round(f * 100)}%`;
			guard.progress(f);
		};
		setProgress(0);
		const started = performance.now();
		mark("ev:export-start");
		try {
			const signal = exporting.signal;
			let coverJpeg = null;
			const run = (p) => exportVideo({
				project: structuredClone(project),
				timeline: tl,
				audio,
				media: [...media],
				path: p,
				height: quality,
				signal,
				onProgress: setProgress,
				onCover: (b) => {
					coverJpeg = b;
				}
			});
			const blob = await run(path).catch((e) => {
				if (!path.hardware || signal.aborted) throw e;
				console.warn("Hardware encode failed, retrying in software", e);
				return run({
					...path,
					hardware: false
				});
			});
			const ext = path.container;
			const name = `ayah-studio-${n}-${from}${to > from ? `-${to}` : ""}.${ext}`;
			URL.revokeObjectURL(resultUrl);
			resultUrl = URL.createObjectURL(blob);
			const file = new File([blob], name, { type: blob.type });
			const canShare = !!navigator.canShare?.({ files: [file] });
			const secs = ((performance.now() - started) / 1e3).toFixed(1);
			perfRecord(`Make video (${quality === 1920 ? "1080P" : "720P"}, ${Math.round(tl.duration)} s reel)`, performance.now() - started);
			progressRow.hidden = true;
			if (document.hidden) notifyReady();
			recordReel(project.reciterId, n, from, to);
			reelMade();
			result.replaceChildren(h("video", {
				src: resultUrl,
				controls: true,
				playsInline: true,
				class: "result-video",
				style: `aspect-ratio: ${W} / ${H}${W >= H ? "; width: min(360px, 86vw)" : ""}`
			}), h("p", { class: "small" }, `✓ ${t("ed.made", {
				s: secs,
				mb: (blob.size / 1e6).toFixed(1),
				q: quality === 1920 ? "1080P" : "720P"
			})}`), creditsBlock() ?? "", isNative() ? nativeActions(blob, name) : h("div", { class: "export-actions" }, h("a", {
				class: "primary",
				href: resultUrl,
				download: name
			}, icon("save", 18), t("ed.save")), canShare && h("button", {
				class: "primary alt",
				onclick: () => navigator.share({ files: [file] }).then(() => addShare()).catch(() => {})
			}, icon("share", 18), t("ed.share"))), statusBlock(name), coverJpeg ? coverButton(coverJpeg, name.replace(/\.\w+$/, "-cover.jpg")) : "", makeAnother(), h("button", {
				class: "chip done",
				onclick: () => {
					overlay.hidden = true;
				}
			}, t("ed.backToEditing")));
			result.hidden = false;
		} catch (e) {
			overlay.hidden = true;
			if (e.name !== "AbortError" && !exporting.signal.aborted) {
				toast(t("ed.exportFailed", { msg: e instanceof Error ? e.message : String(e) }));
				console.error(e);
			} else toast(t("ed.exportCancelled"));
		} finally {
			guard.stop();
			exporting = null;
			dirty = true;
		}
	}
	/** Result page: the reel again for WhatsApp Status at 720P — whole when it fits a Status (90 s), else
	*  as few similar pieces as possible, cut in the reciter's pauses (between ayat when possible, never
	*  mid-word) — then shared together. */
	function statusBlock(name) {
		if (!tl || !audio) return "";
		const parts = statusParts(tl);
		const label = () => parts.length > 1 ? t("st.button", { n: parts.length }) : t("st.buttonOne");
		const btn = h("button", { class: "chip status-btn" }, icon("share", 16), label());
		const links = h("div", { class: "status-links" });
		let made = null;
		const send = async () => {
			const text = captionEl?.value ?? captionText();
			navigator.clipboard?.writeText(text).catch(() => {});
			if (isNative()) {
				const saved = [];
				for (const m of made) saved.push((await saveVideo(m.blob, m.name)).uri);
				addShare();
				await shareFiles(saved, t("st.title"), text);
				return;
			}
			const files = made.map((m) => new File([m.blob], m.name, { type: m.blob.type }));
			if (navigator.canShare?.({ files })) {
				await navigator.share({
					files,
					text
				}).then(() => addShare()).catch(() => {});
				return;
			}
			links.replaceChildren(...made.map((m, i) => {
				const url = URL.createObjectURL(m.blob);
				coverUrls.push(url);
				return h("a", {
					class: "chip",
					href: url,
					download: m.name
				}, t("st.part", {
					k: i + 1,
					n: made.length
				}));
			}));
		};
		btn.onclick = async () => {
			if (made) return void send().catch((e) => toast(t("ed.exportFailed", { msg: e instanceof Error ? e.message : String(e) })));
			btn.disabled = true;
			try {
				const { path } = await capabilities();
				if (!path) throw new Error(t("ed.exportUnsupported"));
				const out = [];
				for (const [k, r] of parts.entries()) {
					const blob = await exportVideo({
						project: structuredClone(project),
						timeline: tl,
						audio,
						media: [...media],
						path: { ...path },
						height: 1280,
						signal: new AbortController().signal,
						range: r,
						onProgress: (f) => {
							btn.lastChild.textContent = t("st.making", {
								k: k + 1,
								n: parts.length,
								p: Math.round(f * 100)
							});
						}
					});
					out.push({
						blob,
						name: name.replace(/\.(\w+)$/, parts.length > 1 ? `-status-${k + 1}.$1` : "-status.$1")
					});
				}
				made = out;
				btn.lastChild.textContent = t("st.ready", { n: out.length });
				await send();
			} catch (e) {
				btn.lastChild.textContent = label();
				toast(t("ed.exportFailed", { msg: e instanceof Error ? e.message : String(e) }));
			} finally {
				btn.disabled = false;
			}
		};
		return h("div", { class: "status-box" }, btn, h("p", { class: "muted small" }, t(parts.length > 1 ? "st.help" : "st.helpOne", { s: 90 })), links);
	}
	/** Result page: the cover frame as an image, for apps that ask for a cover on upload. */
	function coverButton(jpeg, name) {
		if (isNative()) return h("button", {
			class: "chip",
			onclick: () => {
				saveVideo(jpeg, name).then((f) => toast(t("ed.cover-saved", { where: f.where })), () => toast(t("ed.exportFailed", { msg: "cover" })));
			}
		}, t("ed.cover-save"));
		const url = URL.createObjectURL(jpeg);
		coverUrls.push(url);
		return h("a", {
			class: "chip",
			href: url,
			download: name
		}, t("ed.cover-save"));
	}
	const coverUrls = [];
	return () => {
		for (const u of coverUrls) URL.revokeObjectURL(u);
		if (saveTimer) saveNow();
		alive = false;
		document.removeEventListener("keydown", onKey);
		cancelAnimationFrame(raf);
		ro.disconnect();
		window.visualViewport?.removeEventListener("resize", resize);
		spine.dispose();
		exporting?.abort();
		pause();
		ac?.close();
		for (const m of media) disposeMedia(m);
		URL.revokeObjectURL(resultUrl);
	};
}
//#endregion
export { showEditor };
