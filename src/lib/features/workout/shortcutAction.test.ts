import { describe, expect, it } from 'vitest';
import { shortcutAction, type Controls } from './shortcutAction';

const emom: Controls = {
	status: 'running',
	countingRounds: false,
	canSkipBack: true,
	canSkipForward: true
};

const amrapWork: Controls = {
	status: 'running',
	countingRounds: true,
	canSkipBack: false,
	canSkipForward: false
};

describe('shortcutAction', () => {
	it('starts the workout with Space before it begins', () => {
		expect(shortcutAction(' ', { ...emom, status: 'idle' })).toBe('start');
	});

	it('pauses with Space while running, and resumes while paused', () => {
		expect(shortcutAction(' ', emom)).toBe('pause');
		expect(shortcutAction(' ', { ...emom, status: 'paused' })).toBe('resume');
	});

	it("marks a round with Space during an AMRAP's work", () => {
		expect(shortcutAction(' ', amrapWork)).toBe('markRound');
	});

	it('resumes with Space during a paused AMRAP, where Round done is disabled', () => {
		expect(shortcutAction(' ', { ...amrapWork, status: 'paused' })).toBe('resume');
	});

	it('does nothing with Space once the workout is finished', () => {
		expect(shortcutAction(' ', { ...emom, status: 'finished' })).toBeUndefined();
	});

	it('pauses and resumes with P in every mode, in either case', () => {
		expect(shortcutAction('p', amrapWork)).toBe('pause');
		expect(shortcutAction('P', { ...amrapWork, status: 'paused' })).toBe('resume');
	});

	it('undoes a round with Z only while rounds are counted', () => {
		expect(shortcutAction('z', amrapWork)).toBe('undoRound');
		expect(shortcutAction('z', emom)).toBeUndefined();
	});

	it('skips with the arrows only where the skip buttons are shown', () => {
		expect(shortcutAction('ArrowLeft', emom)).toBe('skipBack');
		expect(shortcutAction('ArrowRight', emom)).toBe('skipForward');
		expect(shortcutAction('ArrowLeft', amrapWork)).toBeUndefined();
		expect(shortcutAction('ArrowRight', amrapWork)).toBeUndefined();
	});

	it('mutes with M only once the workout has started', () => {
		expect(shortcutAction('m', emom)).toBe('toggleMute');
		expect(shortcutAction('m', { ...emom, status: 'idle' })).toBeUndefined();
	});

	it('ignores the workout keys before the start and after the end', () => {
		for (const status of ['idle', 'finished'] as const) {
			for (const key of ['p', 'z', 'ArrowLeft', 'ArrowRight']) {
				expect(shortcutAction(key, { ...emom, status })).toBeUndefined();
			}
		}
	});

	it('toggles fullscreen with F and opens the list with ? at any time', () => {
		for (const status of ['idle', 'running', 'paused', 'finished'] as const) {
			expect(shortcutAction('f', { ...emom, status })).toBe('toggleFullscreen');
			expect(shortcutAction('?', { ...emom, status })).toBe('showShortcuts');
		}
	});

	it('ignores other keys', () => {
		expect(shortcutAction('Enter', emom)).toBeUndefined();
		expect(shortcutAction('x', emom)).toBeUndefined();
	});
});
