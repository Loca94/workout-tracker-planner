import type { Exercise } from '#lib/model/exercise.ts';

export const bodyweightExercises: Exercise[] = [
	{
		id: 'push-up',
		name: 'Push-up',
		category: 'bodyweight',
		howTo:
			'Hands under the shoulders, body in one line, lower the chest to the floor and push back up.',
		tips: ['Squeeze the glutes', 'Elbows at about 45°', 'Full range: chest close to the floor'],
		avoid: ['Hips sagging or piking', 'Head reaching for the floor'],
		muscles: {
			primary: ['chest', 'triceps'],
			secondary: ['shoulders', 'core']
		},
		variations: [
			{
				id: 'push-up',
				name: 'Push-up',
				perSide: false
			},
			{
				id: 'knee-push-up',
				name: 'Knee push-up',
				perSide: false,
				howTo: 'Knees on the floor, body straight from knees to head.'
			},
			{
				id: 'push-up-on-bells',
				name: 'Push-up on bells',
				perSide: false,
				howTo: 'Hands on two kettlebell handles for a deeper range and a neutral wrist.',
				avoid: ['Bells that can tip over: use flat-bottomed ones']
			},
			{
				id: 'chair-push-up-pike',
				name: 'Chair push-up + pike',
				perSide: false,
				howTo:
					'Feet on a chair, do one push-up, then lift the hips high into a pike and lower back to the plank.',
				tips: ['Hands under the shoulders; push the floor away in the pike'],
				addsMuscles: {
					secondary: ['core']
				}
			},
			{
				id: 'push-up-with-shoulder-tap',
				name: 'Push-up with shoulder tap',
				perSide: false,
				howTo:
					'One push-up, then tap the left shoulder with the right hand and the right shoulder with the left hand.',
				tips: ['Feet wider makes it steadier'],
				avoid: ['Hips rocking side to side'],
				addsMuscles: {
					secondary: ['core']
				}
			}
		],
		defaultVariationId: 'push-up'
	},
	{
		id: 'pull-up',
		name: 'Pull-up',
		category: 'bodyweight',
		howTo:
			'Hang from a bar with straight arms, pull until your chin is over the bar, then lower all the way down.',
		tips: [
			'Start by pulling the shoulders down, away from the ears',
			'Legs together, body still',
			'Full hang at the bottom'
		],
		avoid: ['Kicking or swinging', 'Half reps at the bottom'],
		muscles: {
			primary: ['lats', 'upper-back'],
			secondary: ['biceps', 'grip', 'core']
		},
		variations: [
			{
				id: 'pull-up',
				name: 'Pull-up',
				perSide: false,
				howTo: 'Palms facing away.'
			},
			{
				id: 'chin-up',
				name: 'Chin-up',
				perSide: false,
				howTo: 'Palms facing you.',
				addsMuscles: {
					primary: ['biceps']
				}
			},
			{
				id: 'negative-pull-up',
				name: 'Negative pull-up',
				perSide: false,
				howTo: 'Jump or step up to the top, then lower yourself as slowly as you can.',
				tips: ['Aim for 3–5 seconds down']
			}
		],
		defaultVariationId: 'pull-up'
	},
	{
		id: 'plank',
		name: 'Plank',
		category: 'bodyweight',
		howTo: 'On forearms and toes, body in one straight line. Hold.',
		tips: ['Squeeze the glutes and pull the elbows towards the toes', 'Breathe'],
		avoid: ['Hips sagging', 'Holding your breath'],
		muscles: {
			primary: ['core'],
			secondary: ['shoulders', 'glutes']
		},
		variations: [
			{
				id: 'front-plank',
				name: 'Front plank',
				perSide: false
			},
			{
				id: 'side-plank',
				name: 'Side plank',
				perSide: true,
				howTo: 'On one forearm and the side of the feet, hips lifted.',
				addsMuscles: {
					secondary: ['hips']
				}
			},
			{
				id: 'plank-side-drag',
				name: 'Plank side drag',
				perSide: false,
				howTo:
					'In a high plank, reach under your body and drag a bell from one side to the other (also called pull-through).',
				avoid: ['Hips rotating'],
				addsMuscles: {
					secondary: ['grip', 'shoulders']
				}
			}
		],
		defaultVariationId: 'front-plank'
	},
	{
		id: 'sit-up',
		name: 'Sit-up',
		category: 'bodyweight',
		howTo:
			'Lying on your back, knees bent and feet flat, curl up one vertebra at a time until you’re sitting, then roll back down with control.',
		tips: ['Breathe out on the way up', 'Feet down (hook them under something if needed)'],
		avoid: ['Pulling on the neck', 'Dropping back down'],
		muscles: {
			primary: ['core'],
			secondary: ['hips']
		},
		variations: [
			{
				id: 'sit-up',
				name: 'Sit-up',
				perSide: false
			},
			{
				id: 'goblet-sit-up',
				name: 'Goblet sit-up',
				perSide: false,
				howTo: 'Hold a bell by the horns against your chest.',
				addsMuscles: {
					secondary: ['grip']
				}
			},
			{
				id: 'overhead-sit-up',
				name: 'Overhead sit-up',
				perSide: false,
				howTo:
					'Press the bell up while lying down and keep it locked over your head, arms vertical, for the whole sit-up.',
				tips: ['Eyes on the bell; the arm stays vertical, the torso moves under it'],
				avoid: ['Bending the elbow'],
				addsMuscles: {
					secondary: ['shoulders']
				}
			}
		],
		defaultVariationId: 'sit-up'
	},
	{
		id: 'hollow-body',
		name: 'Hollow body',
		category: 'bodyweight',
		howTo:
			'Lying on your back, press the lower back into the floor and lift legs and shoulders, arms overhead. Hold.',
		tips: ['Lower back glued to the floor', 'Bend the knees to make it easier'],
		avoid: ['Lower back lifting off the floor'],
		muscles: {
			primary: ['core'],
			secondary: ['hips']
		},
		variations: [
			{
				id: 'hollow-hold',
				name: 'Hollow hold',
				perSide: false
			},
			{
				id: 'hollow-rocks',
				name: 'Hollow rocks',
				perSide: false,
				howTo: 'From the hollow hold, rock back and forth without breaking the shape.'
			}
		],
		defaultVariationId: 'hollow-hold'
	},
	{
		id: 'glute-bridge',
		name: 'Glute bridge',
		category: 'bodyweight',
		howTo:
			'On your back, feet flat near the hips, push through the heels and lift the hips until knees, hips and shoulders line up.',
		tips: ['Squeeze the glutes at the top', 'Ribs down'],
		avoid: ['Arching the lower back to go higher'],
		muscles: {
			primary: ['glutes'],
			secondary: ['hamstrings', 'core']
		},
		variations: [
			{
				id: 'glute-bridge',
				name: 'Glute bridge',
				perSide: false
			},
			{
				id: 'single-leg-glute-bridge',
				name: 'Single-leg glute bridge',
				perSide: true,
				howTo: 'One foot on the floor, the other leg straight.',
				tips: ['Hips level']
			}
		],
		defaultVariationId: 'glute-bridge'
	}
];
