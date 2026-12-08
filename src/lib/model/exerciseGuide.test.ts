import { describe, expect, it } from 'vitest';
import type { Exercise } from './exercise';
import { exerciseGuide } from './exerciseGuide';

const halo: Exercise = {
	id: 'halo',
	name: 'Halo',
	category: 'kettlebell',
	howTo: 'Circle the bell around your head.',
	tips: ['Keep the bell close to your head'],
	avoid: ['Arching the lower back'],
	muscles: { primary: ['shoulders'], secondary: ['grip', 'core'] },
	variations: [
		{ id: 'halo', name: 'Halo', perSide: false },
		{
			id: 'half-kneeling-rotation-halo',
			name: 'Half-kneeling halo with rotation',
			perSide: true,
			howTo: 'Half-kneeling, add a torso rotation.',
			tips: ['Squeeze the glute of the back leg'],
			avoid: ['Twisting from the lower back']
		}
	],
	defaultVariationId: 'halo'
};

describe('exerciseGuide', () => {
	it("is the exercise's guide for a variation that adds nothing", () => {
		expect(exerciseGuide(halo, halo.variations[0])).toEqual({
			howTo: ['Circle the bell around your head.'],
			tips: ['Keep the bell close to your head'],
			avoid: ['Arching the lower back']
		});
	});

	it("lists the exercise's parts, then the variation's", () => {
		expect(exerciseGuide(halo, halo.variations[1])).toEqual({
			howTo: ['Circle the bell around your head.', 'Half-kneeling, add a torso rotation.'],
			tips: ['Keep the bell close to your head', 'Squeeze the glute of the back leg'],
			avoid: ['Arching the lower back', 'Twisting from the lower back']
		});
	});

	it('is empty when neither has a guide', () => {
		const plain: Exercise = { ...halo, howTo: undefined, tips: undefined, avoid: undefined };

		expect(exerciseGuide(plain, plain.variations[0])).toEqual({ howTo: [], tips: [], avoid: [] });
	});
});
