import type { Exercise } from './exercise';

export const sampleExercises: Exercise[] = [
	{
		id: 'swing',
		name: 'Swing',
		category: 'kettlebell',
		defaultLoadKg: 24,
		howTo:
			'Hike the bell back between your legs, then snap your hips forward so it floats up to chest height. Let it fall back and hinge again.',
		tips: [
			'The power comes from the hips, not the arms',
			'Stand tall and squeeze the glutes at the top',
			'Breathe out sharply at the top'
		],
		avoid: [
			'Squatting the swing (knees forward, hips low) unless you mean the squat swing',
			'Lifting the bell with the shoulders',
			'Leaning back at the top'
		],
		muscles: { primary: ['glutes', 'hamstrings'], secondary: ['grip', 'core', 'upper-back'] },
		variations: [
			{ id: 'two-hand-swing', name: 'Two-hand swing', perSide: false },
			{
				id: 'one-arm-swing',
				name: 'One-arm swing',
				perSide: true,
				howTo: 'Same swing with one hand; the free arm swings alongside.',
				tips: ['Square your shoulders, don’t let the bell twist you'],
				addsMuscles: { secondary: ['core'] }
			},
			{
				id: 'hand-to-hand-swing',
				name: 'Hand-to-hand swing',
				perSide: false,
				howTo: 'Switch hands at the top, when the bell floats.',
				avoid: ['Switching when the bell is still rising']
			}
		],
		defaultVariationId: 'two-hand-swing'
	},
	{
		id: 'goblet-squat',
		name: 'Goblet squat',
		category: 'kettlebell',
		defaultLoadKg: 16,
		howTo:
			'Hold the bell by the horns against your chest. Sit down between your heels as deep as you can with a flat back, then stand up.',
		tips: [
			'Elbows inside the knees at the bottom',
			'Push the knees out over the toes',
			'Whole foot on the floor'
		],
		avoid: [
			'Heels lifting',
			'Rounding the lower back at the bottom',
			'Letting the bell drift away from the chest'
		],
		muscles: { primary: ['quads', 'glutes'], secondary: ['core', 'upper-back'] },
		variations: [{ id: 'goblet-squat', name: 'Goblet squat', perSide: false }],
		defaultVariationId: 'goblet-squat'
	},
	{
		id: 'halo',
		name: 'Halo',
		category: 'kettlebell',
		defaultLoadKg: 12,
		howTo:
			'Hold the bell upside down by the horns and circle it around your head, close to the skull, then reverse direction.',
		tips: [
			'Keep the bell close to your head',
			'Ribs down, glutes tight',
			'Alternate directions every rep or every set'
		],
		avoid: ['Arching the lower back', 'Moving the head instead of the bell'],
		muscles: { primary: ['shoulders'], secondary: ['grip', 'core'] },
		variations: [
			{ id: 'halo', name: 'Halo', perSide: false },
			{
				id: 'squat-halo',
				name: 'Squat halo',
				perSide: false,
				howTo: 'One halo, then one goblet squat, holding the bell at the chest for the squat.',
				addsMuscles: { primary: ['quads', 'glutes'] }
			},
			{
				id: 'half-kneeling-rotation-halo',
				name: 'Half-kneeling halo with rotation',
				perSide: true,
				howTo: 'Half-kneeling, add a torso rotation towards the front knee as the bell passes.',
				tips: ['Squeeze the glute of the back leg'],
				addsMuscles: { primary: ['core'], secondary: ['hips'] }
			},
			{
				id: 'kneeling-halo',
				name: 'Kneeling halo',
				perSide: false,
				howTo: 'Both knees down, hips extended.',
				tips: ['Removes the legs, so the core works harder to stay still']
			}
		],
		defaultVariationId: 'halo'
	},
	{
		id: 'couch-stretch',
		name: 'Couch stretch',
		category: 'mobility',
		howTo:
			'Back knee on the floor against a wall or couch, shin up the wall, front foot planted. Lift the torso up.',
		tips: ['Squeeze the glute of the back leg', 'Breathe slowly'],
		avoid: ['Arching the lower back to sit up'],
		muscles: { primary: ['hips', 'quads'], secondary: [] },
		variations: [{ id: 'couch-stretch', name: 'Couch stretch', perSide: true }],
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
		muscles: { primary: ['hips', 'glutes'], secondary: [] },
		variations: [{ id: 'pigeon', name: 'Pigeon', perSide: true }],
		defaultVariationId: 'pigeon'
	}
];
