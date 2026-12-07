import type { AlertType } from './timeline';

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
const FADE_SEC = 0.01;

export type ScheduledSound = { startsAt: number; endsAt: number; cancel: () => void };

/** Returns undefined where Web Audio isn't available; the workout then runs silently. */
export function createAudioContext(): AudioContext | undefined {
	if (typeof AudioContext === 'undefined') return undefined;

	const context = new AudioContext();
	// iOS only lets audio start inside a tap, so play one silent sample while we're in it.
	const silence = context.createBufferSource();
	silence.buffer = context.createBuffer(1, 1, context.sampleRate);
	silence.connect(context.destination);
	silence.start();
	void context.resume();

	return context;
}

/** `at` is in AudioContext time (seconds). */
export function playAlertSound(context: AudioContext, type: AlertType, at: number): ScheduledSound {
	const voice = VOICES[type];
	const startsAt = Math.max(at, context.currentTime);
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

	// Short fades in and out, or the speaker clicks.
	gain.gain.setValueAtTime(0, at);
	gain.gain.linearRampToValueAtTime(PEAK_GAIN, at + FADE_SEC);
	gain.gain.setValueAtTime(PEAK_GAIN, at + voice.beepSec - FADE_SEC);
	gain.gain.linearRampToValueAtTime(0, at + voice.beepSec);

	oscillator.connect(gain).connect(context.destination);
	oscillator.start(at);
	oscillator.stop(at + voice.beepSec);

	return oscillator;
}
