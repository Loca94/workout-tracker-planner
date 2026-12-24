import type { AlertType } from '#lib/model/alertType.ts';

type Voice = { frequency: number; beepSec: number; beeps: number };

const VOICES: Record<AlertType, Voice> = {
	announce: { frequency: 660, beepSec: 0.12, beeps: 2 },
	tick: { frequency: 880, beepSec: 0.08, beeps: 1 },
	go: { frequency: 1320, beepSec: 0.45, beeps: 1 },
	switch: { frequency: 990, beepSec: 0.12, beeps: 2 },
	halfway: { frequency: 523, beepSec: 0.25, beeps: 1 },
	end: { frequency: 1320, beepSec: 0.3, beeps: 3 }
};

const GAP_SEC = 0.08;
const PEAK_GAIN = 0.3;
const CLICK_FREE_FADE_SEC = 0.01;

export type ScheduledSound = { startsAt: number; endsAt: number; cancel: () => void };

// Safari's Audio Session API, not yet in TypeScript's DOM types.
type NavigatorWithAudioSession = Navigator & { audioSession?: { type: string } };

export function createAudioContextDuringTap(): AudioContext | undefined {
	if (typeof AudioContext === 'undefined') return undefined;

	mixWithOtherAudio();
	const context = new AudioContext();
	unlockIosAudio(context);

	return context;
}

// Beeps play over the music you're listening to; on an iPhone, the silent switch mutes them.
function mixWithOtherAudio(): void {
	const audioSession = (navigator as NavigatorWithAudioSession).audioSession;
	if (audioSession) audioSession.type = 'ambient';
}

function unlockIosAudio(context: AudioContext): void {
	const silentSample = context.createBufferSource();
	silentSample.buffer = context.createBuffer(1, 1, context.sampleRate);
	silentSample.connect(context.destination);
	silentSample.start();
	void context.resume();
}

export function playAlertSound(
	context: AudioContext,
	type: AlertType,
	atContextSec: number
): ScheduledSound {
	const voice = VOICES[type];
	const startsAt = Math.max(atContextSec, context.currentTime);
	const oscillators: OscillatorNode[] = [];

	for (let beep = 0; beep < voice.beeps; beep++) {
		const beepAt = startsAt + beep * (voice.beepSec + GAP_SEC);
		oscillators.push(playBeep(context, voice, beepAt));
	}

	return {
		startsAt,
		endsAt: startsAt + voice.beeps * (voice.beepSec + GAP_SEC),
		cancel: () => {
			for (const oscillator of oscillators) oscillator.stop();
		}
	};
}

function playBeep(context: AudioContext, voice: Voice, at: number): OscillatorNode {
	const oscillator = context.createOscillator();
	const gain = context.createGain();

	oscillator.type = 'square';
	oscillator.frequency.value = voice.frequency;

	fadeInAndOutToAvoidClicks(gain.gain, at, voice.beepSec);

	oscillator.connect(gain).connect(context.destination);
	oscillator.start(at);
	oscillator.stop(at + voice.beepSec);

	return oscillator;
}

function fadeInAndOutToAvoidClicks(gain: AudioParam, at: number, durationSec: number): void {
	gain.setValueAtTime(0, at);
	gain.linearRampToValueAtTime(PEAK_GAIN, at + CLICK_FREE_FADE_SEC);
	gain.setValueAtTime(PEAK_GAIN, at + durationSec - CLICK_FREE_FADE_SEC);
	gain.linearRampToValueAtTime(0, at + durationSec);
}
