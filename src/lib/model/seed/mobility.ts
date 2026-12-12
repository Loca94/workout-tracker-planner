import type { Exercise } from '#lib/model/exercise.ts';

export const mobilityExercises: Exercise[] = [
	{
		id: 'couch-stretch',
		name: 'Couch stretch',
		category: 'mobility',
		howTo:
			'Back knee on the floor against a wall or couch, shin up the wall, front foot planted. Lift the torso up.',
		tips: ['Squeeze the glute of the back leg', 'Breathe slowly'],
		avoid: ['Arching the lower back to sit up'],
		muscles: {
			primary: ['hips', 'quads'],
			secondary: []
		},
		variations: [
			{
				id: 'couch-stretch',
				name: 'Couch stretch',
				perSide: true
			}
		],
		defaultVariationId: 'couch-stretch'
	},
	{
		id: 'pigeon',
		name: 'Pigeon',
		category: 'mobility',
		howTo:
			'Front leg folded in front of you, back leg straight behind. Sink the hips and fold forward over the front leg.',
		tips: ['Keep the hips square', 'Relax into it with every breath'],
		avoid: ['Pain in the front knee: move the foot closer to the hips'],
		muscles: {
			primary: ['hips', 'glutes'],
			secondary: []
		},
		variations: [
			{
				id: 'pigeon',
				name: 'Pigeon',
				perSide: true
			}
		],
		defaultVariationId: 'pigeon'
	},
	{
		id: '90-90',
		name: '90/90',
		category: 'mobility',
		howTo:
			'Sitting with both knees bent at 90°, one in front and one to the side. Sit tall, then lean over the front shin.',
		tips: ['Both sit bones down', 'Hands behind you if needed'],
		avoid: ['Forcing the knees'],
		muscles: {
			primary: ['hips'],
			secondary: ['glutes']
		},
		variations: [
			{
				id: '90-90-hold',
				name: '90/90 hold',
				perSide: true
			},
			{
				id: '90-90-switches',
				name: '90/90 switches',
				perSide: false,
				howTo: 'Rotate both knees from one side to the other, without the hands if you can.'
			}
		],
		defaultVariationId: '90-90-hold'
	},
	{
		id: 'worlds-greatest-stretch',
		name: 'World’s greatest stretch',
		category: 'mobility',
		howTo:
			'From a deep lunge, put the inside hand down, drop the elbow towards the front foot, then rotate and reach the other arm to the ceiling.',
		tips: ['Back knee off the floor, back leg straight', 'Follow the hand with your eyes'],
		avoid: ['Rushing it: hold each position for a breath'],
		muscles: {
			primary: ['hips', 'upper-back'],
			secondary: ['hamstrings', 'shoulders']
		},
		variations: [
			{
				id: 'worlds-greatest-stretch',
				name: 'World’s greatest stretch',
				perSide: true
			}
		],
		defaultVariationId: 'worlds-greatest-stretch'
	},
	{
		id: 'thoracic-rotation',
		name: 'Thoracic rotation',
		category: 'mobility',
		howTo: 'Rotate the upper back while keeping the hips still.',
		tips: ['Breathe out as you rotate'],
		avoid: ['Turning from the lower back'],
		muscles: {
			primary: ['upper-back'],
			secondary: ['shoulders']
		},
		variations: [
			{
				id: 'open-book',
				name: 'Open book',
				perSide: true,
				howTo:
					'Lying on your side, knees bent and stacked, open the top arm like a book to the other side.'
			},
			{
				id: 'quadruped-rotation',
				name: 'Quadruped rotation',
				perSide: true,
				howTo:
					'On hands and knees, one hand behind the head; rotate the elbow down, then up to the ceiling.'
			}
		],
		defaultVariationId: 'open-book'
	},
	{
		id: 'forward-fold',
		name: 'Forward fold',
		category: 'mobility',
		howTo: 'Hinge forward from the hips with soft knees and let the upper body hang.',
		tips: ['Let the head hang', 'Shift the weight towards the toes'],
		avoid: ['Bouncing'],
		muscles: {
			primary: ['hamstrings'],
			secondary: ['calves']
		},
		variations: [
			{
				id: 'standing-forward-fold',
				name: 'Standing forward fold',
				perSide: false
			},
			{
				id: 'seated-pike',
				name: 'Seated pike',
				perSide: false,
				howTo: 'Sitting, legs straight, fold over the legs.',
				tips: ['Lead with the chest, not the head']
			}
		],
		defaultVariationId: 'standing-forward-fold'
	},
	{
		id: 'deep-squat',
		name: 'Deep squat',
		category: 'mobility',
		howTo: 'Sit in the bottom of a squat, heels down, chest up. Hold.',
		tips: ['Elbows push the knees out', 'Hold onto something if you tip back'],
		avoid: ['Heels lifting (a plate under them is fine while you work on it)'],
		muscles: {
			primary: ['hips'],
			secondary: ['quads', 'calves']
		},
		variations: [
			{
				id: 'deep-squat-hold',
				name: 'Deep squat hold',
				perSide: false
			},
			{
				id: 'goblet-squat-pry',
				name: 'Goblet squat pry',
				perSide: false,
				howTo:
					'In the bottom of a goblet squat, use the elbows to pry the knees open and shift side to side.',
				tips: ['A light bell is enough']
			}
		],
		defaultVariationId: 'deep-squat-hold'
	}
];
