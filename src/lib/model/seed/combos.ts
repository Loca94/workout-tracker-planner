import type { Exercise } from '#lib/model/exercise.ts';

export const comboExercises: Exercise[] = [
	{
		id: 'clean-press',
		name: 'Clean + press',
		category: 'kettlebell',
		defaultLoadKg: 16,
		howTo:
			'One clean to the rack, then one strict press. Lower to the rack, then into the next clean.',
		tips: ['Settle in the rack before pressing', 'Brace for both parts'],
		avoid: ['Using the clean’s momentum to press (that’s not a press)'],
		muscles: {
			primary: ['glutes', 'hamstrings', 'shoulders'],
			secondary: ['triceps', 'grip', 'core', 'upper-back']
		},
		variations: [
			{
				id: 'clean-press',
				name: 'Clean + press',
				perSide: true
			},
			{
				id: 'double-clean-press',
				name: 'Double clean + press',
				perSide: false,
				howTo: 'Two bells.'
			}
		],
		defaultVariationId: 'clean-press'
	},
	{
		id: 'clean-thruster',
		name: 'Clean + thruster',
		category: 'kettlebell',
		defaultLoadKg: 16,
		howTo:
			'One clean to the rack, then one thruster: squat and drive the bell overhead as you stand.',
		tips: ['Breathe at the top of each part', 'Keep the elbow tucked as you go into the squat'],
		avoid: ['Squatting before the bell is settled in the rack'],
		muscles: {
			primary: ['glutes', 'hamstrings', 'quads', 'shoulders'],
			secondary: ['triceps', 'grip', 'core']
		},
		variations: [
			{
				id: 'clean-thruster',
				name: 'Clean + thruster',
				perSide: true
			},
			{
				id: 'double-clean-thruster',
				name: 'Double clean + thruster',
				perSide: false,
				howTo: 'Two bells.'
			}
		],
		defaultVariationId: 'clean-thruster'
	},
	{
		id: 'curl-press',
		name: 'Curl + press',
		category: 'kettlebell',
		defaultLoadKg: 12,
		howTo:
			'One curl up to the shoulder, then press the bell overhead from there. Lower it back to the shoulder and down to arm’s length.',
		tips: ['Turn the bell into the rack position before pressing', 'Glutes tight for the press'],
		avoid: ['Leaning back to finish the press'],
		muscles: {
			primary: ['biceps', 'shoulders'],
			secondary: ['triceps', 'core', 'grip']
		},
		variations: [
			{
				id: 'curl-press',
				name: 'Curl + press',
				perSide: true
			},
			{
				id: 'double-curl-press',
				name: 'Double curl + press',
				perSide: false,
				howTo: 'Two bells.'
			}
		],
		defaultVariationId: 'curl-press'
	},
	{
		id: 'halo-squat-thruster',
		name: 'Halo + squat + thruster',
		category: 'kettlebell',
		defaultLoadKg: 12,
		howTo:
			'Holding the bell by the horns: one halo, then one goblet squat, then one thruster (squat down and press the bell overhead with both hands as you stand).',
		tips: ['Bring the bell back to the chest between parts', 'Full depth on both squats'],
		avoid: ['Arching the back when the bell goes overhead'],
		muscles: {
			primary: ['shoulders', 'quads', 'glutes'],
			secondary: ['triceps', 'core', 'grip']
		},
		variations: [
			{
				id: 'halo-squat-thruster',
				name: 'Halo + squat + thruster',
				perSide: false
			}
		],
		defaultVariationId: 'halo-squat-thruster'
	},
	{
		id: 'kneeling-halo-extension',
		name: 'Kneeling halo + extension',
		category: 'kettlebell',
		defaultLoadKg: 12,
		howTo:
			'Kneeling, one halo, then bring the bell to the chest and push it straight out in front with the arms only (like the offset press), then back to the chest.',
		tips: ['Glutes tight so the back doesn’t arch', 'Arms fully straight on the extension'],
		avoid: ['Leaning back to balance the bell'],
		muscles: {
			primary: ['shoulders', 'core'],
			secondary: ['chest', 'grip']
		},
		variations: [
			{
				id: 'kneeling-halo-extension',
				name: 'Kneeling halo + extension',
				perSide: false
			}
		],
		defaultVariationId: 'kneeling-halo-extension'
	},
	{
		id: 'squat-pullover',
		name: 'Squat + pullover',
		category: 'kettlebell',
		defaultLoadKg: 12,
		howTo:
			'One goblet squat, then stand and do one standing pullover: the bell goes in an arc over your head and behind it, then back.',
		tips: ['Stand fully before the pullover', 'Ribs down when the bell is overhead'],
		avoid: ['Starting the pullover while still coming up from the squat'],
		muscles: {
			primary: ['quads', 'glutes', 'lats', 'shoulders'],
			secondary: ['triceps', 'core', 'grip']
		},
		variations: [
			{
				id: 'squat-pullover',
				name: 'Squat + pullover',
				perSide: false
			}
		],
		defaultVariationId: 'squat-pullover'
	},
	{
		id: 'squat-curl-thruster',
		name: 'Squat + curl + thruster',
		category: 'kettlebell',
		defaultLoadKg: 12,
		howTo:
			'Holding the bell by the horns: one goblet squat, then lower the bell to arm’s length and curl it back to the chest, then one thruster.',
		tips: ['Stand fully between the parts', 'Elbows tucked for the curl'],
		avoid: ['Swinging the body during the curl'],
		muscles: {
			primary: ['quads', 'glutes', 'biceps', 'shoulders'],
			secondary: ['triceps', 'core', 'grip']
		},
		variations: [
			{
				id: 'squat-curl-thruster',
				name: 'Squat + curl + thruster',
				perSide: false
			}
		],
		defaultVariationId: 'squat-curl-thruster'
	}
];
