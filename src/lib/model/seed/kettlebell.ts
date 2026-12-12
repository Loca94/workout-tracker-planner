import type { Exercise } from '#lib/model/exercise.ts';

export const kettlebellExercises: Exercise[] = [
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
		muscles: {
			primary: ['glutes', 'hamstrings'],
			secondary: ['grip', 'core', 'upper-back']
		},
		variations: [
			{
				id: 'two-hand-swing',
				name: 'Two-hand swing',
				perSide: false
			},
			{
				id: 'one-arm-swing',
				name: 'One-arm swing',
				perSide: true,
				howTo: 'Same swing with one hand; the free arm swings alongside.',
				tips: ['Square your shoulders, don’t let the bell twist you'],
				addsMuscles: {
					secondary: ['core']
				}
			},
			{
				id: 'hand-to-hand-swing',
				name: 'Hand-to-hand swing',
				perSide: false,
				howTo: 'Switch hands at the top, when the bell floats.',
				avoid: ['Switching when the bell is still rising']
			},
			{
				id: 'squat-swing',
				name: 'Squat swing',
				perSide: false,
				howTo:
					'Sit down into a squat as the bell goes back, then stand up and drive the bell forward. Hips and knees both work.',
				tips: ['Keep the chest up and the heels down'],
				addsMuscles: {
					primary: ['quads']
				}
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
		muscles: {
			primary: ['quads', 'glutes'],
			secondary: ['core', 'upper-back']
		},
		variations: [
			{
				id: 'goblet-squat',
				name: 'Goblet squat',
				perSide: false
			},
			{
				id: 'pause-goblet-squat',
				name: 'Pause goblet squat',
				perSide: false,
				howTo: 'Hold the bottom position for 2–3 seconds before standing.',
				tips: ['Stay tight during the pause, don’t relax into it']
			},
			{
				id: 'cossack-squat',
				name: 'Cossack squat',
				perSide: true,
				howTo:
					'Wide stance; shift into a deep squat over one leg while the other stays straight with the toes up, then come back through the middle.',
				tips: ['Heel of the squatting leg down; go only as low as you can with a flat back'],
				addsMuscles: {
					primary: ['hips'],
					secondary: ['hamstrings']
				}
			},
			{
				id: 'boxer-squat',
				name: 'Boxer squat',
				perSide: false,
				howTo:
					'Holding the bell at the chest: squat down in the centre, then come up while shifting your weight onto one leg, back down through the centre, and up onto the other leg. Light and rhythmic.',
				tips: ['Stay low and bouncy between sides', 'Bell stays tight to the chest'],
				addsMuscles: {
					secondary: ['hips', 'calves']
				}
			}
		],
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
		muscles: {
			primary: ['shoulders'],
			secondary: ['grip', 'core']
		},
		variations: [
			{
				id: 'halo',
				name: 'Halo',
				perSide: false
			},
			{
				id: 'squat-halo',
				name: 'Squat halo',
				perSide: false,
				howTo: 'One halo, then one goblet squat, holding the bell at the chest for the squat.',
				addsMuscles: {
					primary: ['quads', 'glutes']
				}
			},
			{
				id: 'half-kneeling-rotation-halo',
				name: 'Half-kneeling halo with rotation',
				perSide: true,
				howTo: 'Half-kneeling, add a torso rotation towards the front knee as the bell passes.',
				tips: ['Squeeze the glute of the back leg'],
				addsMuscles: {
					primary: ['core'],
					secondary: ['hips']
				}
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
		id: 'clean',
		name: 'Clean',
		category: 'kettlebell',
		defaultLoadKg: 16,
		howTo:
			'From a swing-like hinge, pull the bell close to your body and let it roll around the hand into the rack position: bell on the forearm, wrist straight, elbow tucked to the ribs.',
		tips: [
			'Keep the bell close, as if zipping up a jacket',
			'Loosen the grip at the top so the bell rolls instead of flipping',
			'Hips do the work, like a swing'
		],
		avoid: [
			'Bell banging on the forearm (it’s travelling too far from the body)',
			'Bent wrist in the rack',
			'Curling the bell up with the arm'
		],
		muscles: {
			primary: ['glutes', 'hamstrings'],
			secondary: ['grip', 'upper-back', 'biceps', 'core']
		},
		variations: [
			{
				id: 'clean',
				name: 'Clean',
				perSide: true
			},
			{
				id: 'dead-clean',
				name: 'Dead clean',
				perSide: true,
				howTo: 'Start each rep from the floor, with no backswing.',
				tips: ['Set the back flat before every pull']
			},
			{
				id: 'punch-clean',
				name: 'Punch clean',
				perSide: true,
				howTo:
					'From the rack, push the bell straight forward like a punch until the arm is straight, let it fall into the backswing, then clean it back to the rack.',
				tips: ['Lock the arm out for a moment before letting go of the tension'],
				avoid: ['Letting the bell drag the shoulder forward as it falls'],
				addsMuscles: {
					secondary: ['shoulders', 'chest']
				}
			},
			{
				id: 'double-clean',
				name: 'Double clean',
				perSide: false,
				howTo: 'One bell in each hand, cleaned together.',
				tips: ['Feet a little wider so the bells pass between the legs']
			}
		],
		defaultVariationId: 'clean'
	},
	{
		id: 'press',
		name: 'Press',
		category: 'kettlebell',
		defaultLoadKg: 16,
		howTo:
			'From the rack, press the bell overhead until the arm is straight and the biceps is next to the ear. Lower it back to the rack with control.',
		tips: [
			'Squeeze the glutes and brace before pressing',
			'Forearm vertical under the bell',
			'Look straight ahead'
		],
		avoid: [
			'Leaning back to finish the press',
			'Flaring the elbow out at the start',
			'Soft elbow at the top'
		],
		muscles: {
			primary: ['shoulders', 'triceps'],
			secondary: ['core', 'upper-back']
		},
		variations: [
			{
				id: 'strict-press',
				name: 'Strict press',
				perSide: true
			},
			{
				id: 'push-press',
				name: 'Push press',
				perSide: true,
				howTo: 'A short knee dip, then drive with the legs and finish with the arm.',
				avoid: ['Turning the dip into a squat (that’s a thruster)'],
				addsMuscles: {
					secondary: ['quads']
				}
			},
			{
				id: 'bottoms-up-press',
				name: 'Bottoms-up press',
				perSide: true,
				howTo:
					'Hold the bell upside down, bottom to the ceiling, and press it without letting it tip.',
				tips: ['Use a lighter bell; crush the handle'],
				addsMuscles: {
					primary: ['grip']
				}
			},
			{
				id: 'half-kneeling-press',
				name: 'Half-kneeling press',
				perSide: true,
				howTo: 'Press from half-kneeling, pressing arm on the side of the down knee.',
				tips: ['Glute of the back leg tight, no leaning'],
				addsMuscles: {
					primary: ['core']
				}
			}
		],
		defaultVariationId: 'strict-press'
	},
	{
		id: 'offset-press',
		name: 'Offset press',
		category: 'kettlebell',
		defaultLoadKg: 12,
		howTo:
			'Hold the bell by the horns against your chest. Push it straight out in front of you until the arms are straight, hold for half a second, then bring it back to the chest.',
		tips: [
			'Squeeze the horns',
			'Ribs down and glutes tight: don’t lean back to balance the bell',
			'Breathe out as you push'
		],
		avoid: ['Arching the lower back', 'Shrugging the shoulders up'],
		muscles: {
			primary: ['shoulders', 'core'],
			secondary: ['chest', 'grip']
		},
		variations: [
			{
				id: 'offset-press',
				name: 'Offset press',
				perSide: false
			}
		],
		defaultVariationId: 'offset-press'
	},
	{
		id: 'thruster',
		name: 'Thruster',
		category: 'kettlebell',
		defaultLoadKg: 16,
		howTo:
			'From the rack, squat down; as you stand up, use the drive of the legs to send the bell straight overhead in one movement. Lower it to the rack and go into the next squat.',
		tips: [
			'One continuous movement, no pause between squat and press',
			'Full depth on the squat',
			'Breathe out at the lockout'
		],
		avoid: [
			'Pressing only after you’re standing (that’s a squat plus a press)',
			'Heels lifting at the bottom',
			'Leaning back at the top'
		],
		muscles: {
			primary: ['quads', 'glutes', 'shoulders'],
			secondary: ['triceps', 'core']
		},
		variations: [
			{
				id: 'single-thruster',
				name: 'Single thruster',
				perSide: true
			},
			{
				id: 'double-thruster',
				name: 'Double thruster',
				perSide: false,
				howTo: 'Two bells in the rack.',
				tips: ['Elbows in front of the bells at the bottom']
			}
		],
		defaultVariationId: 'single-thruster'
	},
	{
		id: 'snatch',
		name: 'Snatch',
		category: 'kettlebell',
		defaultLoadKg: 16,
		howTo:
			'Swing the bell back, then drive the hips and pull it high and close to the body; punch your hand through at the top so the bell lands softly on the forearm, arm locked overhead.',
		tips: [
			'Punch through before the bell flips over',
			'On the way down, let it drop, then hinge',
			'Chalk helps the grip'
		],
		avoid: ['Bell slamming on the forearm', 'Pressing the bell up', 'A loose shoulder at the top'],
		muscles: {
			primary: ['shoulders', 'glutes', 'hamstrings'],
			secondary: ['grip', 'upper-back', 'core']
		},
		variations: [
			{
				id: 'snatch',
				name: 'Snatch',
				perSide: true
			},
			{
				id: 'half-snatch',
				name: 'Half snatch',
				perSide: true,
				howTo:
					'Snatch it up, then bring it down to the rack before dropping it into the backswing.',
				tips: ['Easier on the hands while you learn']
			}
		],
		defaultVariationId: 'snatch'
	},
	{
		id: 'turkish-get-up',
		name: 'Turkish get-up',
		category: 'kettlebell',
		defaultLoadKg: 12,
		howTo:
			'Lying down with the bell pressed up, stand up step by step (elbow, hand, bridge, sweep the leg, kneel, stand) keeping the arm vertical, then reverse every step back to the floor.',
		tips: [
			'Eyes on the bell until you kneel',
			'Arm locked, shoulder packed',
			'Slow and controlled: it’s not about speed'
		],
		avoid: [
			'Bent elbow under the bell',
			'Rushing the transitions',
			'Letting the shoulder shrug up to the ear'
		],
		muscles: {
			primary: ['shoulders', 'core'],
			secondary: ['glutes', 'hips', 'triceps']
		},
		variations: [
			{
				id: 'get-up',
				name: 'Get-up',
				perSide: true
			},
			{
				id: 'half-get-up',
				name: 'Half get-up',
				perSide: true,
				howTo: 'Up to the hand-and-bridge position, then back down.',
				tips: ['Good warm-up and for learning the first steps']
			}
		],
		defaultVariationId: 'get-up'
	},
	{
		id: 'deadlift',
		name: 'Deadlift',
		category: 'kettlebell',
		defaultLoadKg: 24,
		howTo:
			'Bell between the feet. Push the hips back with a flat back, grab the handle, and stand up by driving the hips forward.',
		tips: [
			'Push the floor away',
			'Shoulders over the bell at the start',
			'Lock out with the glutes, not the lower back'
		],
		avoid: ['Rounding the back', 'Squatting it (hips too low)', 'Jerking the bell off the floor'],
		muscles: {
			primary: ['glutes', 'hamstrings'],
			secondary: ['grip', 'upper-back', 'core']
		},
		variations: [
			{
				id: 'two-hand-deadlift',
				name: 'Two-hand deadlift',
				perSide: false
			},
			{
				id: 'suitcase-deadlift',
				name: 'Suitcase deadlift',
				perSide: true,
				howTo: 'Bell beside one foot, lifted with one hand.',
				tips: ['Stay level, don’t lean towards the bell'],
				addsMuscles: {
					primary: ['core']
				}
			},
			{
				id: 'single-leg-deadlift',
				name: 'Single-leg deadlift',
				perSide: true,
				howTo: 'Hinge on one leg while the other reaches back, bell in the opposite hand.',
				tips: ['Hips square to the floor'],
				addsMuscles: {
					secondary: ['hips']
				}
			}
		],
		defaultVariationId: 'two-hand-deadlift'
	},
	{
		id: 'row',
		name: 'Row',
		category: 'kettlebell',
		defaultLoadKg: 16,
		howTo:
			'Hinge forward with a flat back and pull the bell towards the hip, elbow close to the body. Lower it until the arm is straight.',
		tips: [
			'Lead with the elbow',
			'Squeeze the shoulder blade back at the top',
			'Brace so the torso doesn’t twist'
		],
		avoid: [
			'Pulling to the chest with a shrug',
			'Rounding the back',
			'Heaving the bell up by standing up'
		],
		muscles: {
			primary: ['lats', 'upper-back'],
			secondary: ['biceps', 'grip', 'core']
		},
		variations: [
			{
				id: 'bent-over-row',
				name: 'Bent-over row',
				perSide: true
			},
			{
				id: 'gorilla-row',
				name: 'Gorilla row',
				perSide: true,
				howTo: 'Two bells on the floor in a wide deep hinge; row one, then the other.',
				tips: ['Push the other bell into the floor as you row']
			},
			{
				id: 'renegade-row',
				name: 'Renegade row',
				perSide: true,
				howTo: 'In a push-up position on two bells, row one while holding the plank on the other.',
				avoid: ['Hips rotating up'],
				addsMuscles: {
					primary: ['core'],
					secondary: ['chest']
				}
			},
			{
				id: 'ballistic-row',
				name: 'Ballistic row',
				perSide: true,
				howTo:
					'From a hinge, let the bell hang, then row it explosively to the hip with a small drive from the hips; let it drop back to arm’s length under control and go straight into the next rep.',
				tips: [
					'Snap the elbow back and catch the bell at the hip',
					'Keep the back flat while the bell drops'
				],
				avoid: ['Letting the bell yank the shoulder at the bottom'],
				addsMuscles: {
					secondary: ['glutes', 'hamstrings']
				}
			}
		],
		defaultVariationId: 'bent-over-row'
	},
	{
		id: 'lunge',
		name: 'Lunge',
		category: 'kettlebell',
		defaultLoadKg: 12,
		howTo:
			'Step back and lower the back knee towards the floor, then push through the front foot to stand up.',
		tips: ['Front shin about vertical', 'Torso tall', 'Control the knee down, don’t drop it'],
		avoid: ['Front knee caving in', 'Pushing off the back foot'],
		muscles: {
			primary: ['quads', 'glutes'],
			secondary: ['core', 'hamstrings']
		},
		variations: [
			{
				id: 'goblet-reverse-lunge',
				name: 'Goblet reverse lunge',
				perSide: true,
				howTo: 'Bell held at the chest by the horns.'
			},
			{
				id: 'rack-reverse-lunge',
				name: 'Rack reverse lunge',
				perSide: true,
				howTo: 'Bell in the rack on one side.',
				tips: ['Don’t lean towards the bell']
			},
			{
				id: 'split-squat',
				name: 'Split squat',
				perSide: true,
				howTo: 'Feet stay fixed in a split stance; go straight down and up.'
			}
		],
		defaultVariationId: 'goblet-reverse-lunge'
	},
	{
		id: 'front-squat',
		name: 'Front squat',
		category: 'kettlebell',
		defaultLoadKg: 16,
		howTo:
			'With the bell in the rack, squat down with the chest up and the elbow tucked, then stand up.',
		tips: ['Bell close to the body', 'Knees out over the toes', 'Brace before every rep'],
		avoid: ['Elbow dropping and pulling you forward', 'Heels lifting'],
		muscles: {
			primary: ['quads', 'glutes'],
			secondary: ['core', 'upper-back']
		},
		variations: [
			{
				id: 'single-front-squat',
				name: 'Single front squat',
				perSide: true,
				tips: ['Don’t lean away from the bell']
			},
			{
				id: 'double-front-squat',
				name: 'Double front squat',
				perSide: false,
				howTo: 'Two bells in the rack.',
				tips: ['Hard breathing: brace, breathe at the top']
			}
		],
		defaultVariationId: 'single-front-squat'
	},
	{
		id: 'windmill',
		name: 'Windmill',
		category: 'kettlebell',
		defaultLoadKg: 12,
		howTo:
			'Bell locked overhead, feet turned away from it. Push the hip out towards the bell and slide the free hand down the front leg, eyes on the bell, then come back up.',
		tips: [
			'Arm vertical all the time',
			'Hips push back and out, the torso follows',
			'Go only as low as the hamstrings allow'
		],
		avoid: ['Bending the arm overhead', 'Rounding forward instead of hinging sideways'],
		muscles: {
			primary: ['core', 'hips'],
			secondary: ['shoulders', 'hamstrings']
		},
		variations: [
			{
				id: 'windmill',
				name: 'Windmill',
				perSide: true
			},
			{
				id: 'low-windmill',
				name: 'Low windmill',
				perSide: true,
				howTo:
					'The bell is in the bottom hand and you lift it from the floor, free arm pointing up.',
				tips: ['Easier version to learn the hip hinge']
			}
		],
		defaultVariationId: 'windmill'
	},
	{
		id: 'carry',
		name: 'Carry',
		category: 'kettlebell',
		defaultLoadKg: 24,
		howTo: 'Pick up the bell(s) and walk tall with short steps, for a time or a distance.',
		tips: ['Shoulders down and back', 'Steady breathing', 'Timed as a hold in a workout'],
		avoid: ['Leaning to one side', 'Shrugging', 'Walking fast and sloppy'],
		muscles: {
			primary: ['grip', 'core'],
			secondary: ['shoulders', 'upper-back']
		},
		variations: [
			{
				id: 'farmer-carry',
				name: 'Farmer carry',
				perSide: false,
				howTo: 'A bell in each hand, at the sides.'
			},
			{
				id: 'suitcase-carry',
				name: 'Suitcase carry',
				perSide: true,
				howTo: 'One bell at one side.',
				tips: ['Stay perfectly level']
			},
			{
				id: 'rack-carry',
				name: 'Rack carry',
				perSide: true,
				howTo: 'One bell in the rack.'
			},
			{
				id: 'overhead-carry',
				name: 'Overhead carry',
				perSide: true,
				howTo: 'One bell locked overhead.',
				avoid: ['Arching the back'],
				addsMuscles: {
					primary: ['shoulders']
				}
			}
		],
		defaultVariationId: 'farmer-carry'
	},
	{
		id: 'floor-press',
		name: 'Floor press',
		category: 'kettlebell',
		defaultLoadKg: 16,
		howTo:
			'Lying on the floor, knees bent, press the bell from the chest until the arm is straight. Lower until the upper arm touches the floor.',
		tips: [
			'Elbow at about 45° from the body',
			'Wrist straight',
			'Pause lightly with the arm on the floor'
		],
		avoid: ['Bouncing the elbow off the floor', 'Flared elbow at 90°'],
		muscles: {
			primary: ['chest', 'triceps'],
			secondary: ['shoulders']
		},
		variations: [
			{
				id: 'floor-press',
				name: 'Floor press',
				perSide: true
			},
			{
				id: 'double-floor-press',
				name: 'Double floor press',
				perSide: false,
				howTo: 'A bell in each hand, pressed together.'
			}
		],
		defaultVariationId: 'floor-press'
	},
	{
		id: 'around-the-body',
		name: 'Around the body',
		category: 'kettlebell',
		defaultLoadKg: 12,
		howTo:
			'Standing tall, pass the bell around your waist from hand to hand, then switch direction.',
		tips: ['Hips still, only the bell moves', 'Good warm-up'],
		avoid: ['Bending forward', 'Dropping the bell during the hand change'],
		muscles: {
			primary: ['grip', 'core'],
			secondary: ['shoulders']
		},
		variations: [
			{
				id: 'around-the-body',
				name: 'Around the body',
				perSide: false
			},
			{
				id: 'figure-8',
				name: 'Figure 8',
				perSide: false,
				howTo: 'Pass the bell between the legs in a figure 8, hinging slightly.',
				tips: ['Flat back in the hinge'],
				addsMuscles: {
					secondary: ['glutes', 'hamstrings']
				}
			}
		],
		defaultVariationId: 'around-the-body'
	},
	{
		id: 'curl',
		name: 'Curl',
		category: 'kettlebell',
		defaultLoadKg: 12,
		howTo:
			'Standing tall, bell hanging at arm’s length, bend the elbow to bring the bell up to the shoulder, then lower it slowly.',
		tips: ['Elbows pinned to your sides', 'Lower in about 2 seconds'],
		avoid: ['Swinging the body to lift the bell', 'Elbows drifting forward'],
		muscles: {
			primary: ['biceps'],
			secondary: ['grip']
		},
		variations: [
			{
				id: 'curl',
				name: 'Curl',
				perSide: true
			},
			{
				id: 'double-curl',
				name: 'Double curl',
				perSide: false,
				howTo: 'A bell in each hand, curled together.'
			},
			{
				id: 'horn-curl',
				name: 'Horn curl',
				perSide: false,
				howTo: 'One bell held by the horns with both hands.'
			},
			{
				id: 'hammer-curl',
				name: 'Hammer curl',
				perSide: true,
				howTo: 'Hold the handle with the thumb up, bell hanging below.',
				addsMuscles: {
					secondary: ['grip']
				}
			}
		],
		defaultVariationId: 'curl'
	},
	{
		id: 'pullover',
		name: 'Pullover',
		category: 'kettlebell',
		defaultLoadKg: 12,
		howTo:
			'Standing, hold the bell by the horns in front of your hips. Raise it in an arc over your head and let it go down behind your head, then bring it back over the top and down to the start.',
		tips: [
			'The elbows bend a little as the bell goes behind the head',
			'Ribs down and glutes tight when the bell is overhead',
			'Control the bell behind the head, don’t let it drop'
		],
		avoid: [
			'Bending the elbows so much it becomes a triceps extension',
			'Arching the lower back',
			'Hitting your head: keep the bell’s path wide'
		],
		muscles: {
			primary: ['lats', 'shoulders'],
			secondary: ['triceps', 'core', 'grip']
		},
		variations: [
			{
				id: 'pullover',
				name: 'Pullover',
				perSide: false
			},
			{
				id: 'over-shoulder-pullover',
				name: 'Over-shoulder pullover',
				perSide: false,
				howTo:
					'One rep is three arcs: over the left shoulder, then over the right shoulder, then straight over the head.',
				tips: ['Same control on every arc']
			},
			{
				id: 'lying-pullover',
				name: 'Lying pullover',
				perSide: false,
				howTo:
					'Lying on your back, knees bent, bell by the horns above the chest with straight arms. Lower it behind your head in an arc until the arms are next to your ears, then bring it back over the chest.',
				tips: ['Lower back stays on the floor'],
				avoid: ['Bending the elbows to make it a triceps extension'],
				addsMuscles: {
					primary: ['chest']
				}
			}
		],
		defaultVariationId: 'pullover'
	},
	{
		id: 'sand-grabber',
		name: 'Sand grabber (squat + pullover)',
		category: 'kettlebell',
		defaultLoadKg: 12,
		howTo:
			'Holding the bell by the horns, go down into a goblet squat. At the bottom, scoop the bell forward and down like a shovel picking up sand, then stand up and toss it over your head in a pullover arc. Bring it back to the chest for the next rep.',
		tips: [
			'Stay low and flat-backed during the scoop',
			'Use the legs to start the toss, the arms guide it'
		],
		avoid: ['Rounding the back during the scoop', 'Letting the bell pull you backwards at the top'],
		muscles: {
			primary: ['quads', 'glutes', 'lats', 'shoulders'],
			secondary: ['core', 'grip']
		},
		variations: [
			{
				id: 'sand-grabber',
				name: 'Sand grabber (squat + pullover)',
				perSide: false
			}
		],
		defaultVariationId: 'sand-grabber'
	},
	{
		id: 'side-bend',
		name: 'Side bend',
		category: 'kettlebell',
		defaultLoadKg: 16,
		howTo:
			'Standing, bell in one hand at your side. Bend sideways so the bell slides down towards the knee, then straighten up using the side of your waist (the obliques) to return to standing.',
		tips: [
			'Move only sideways, not forwards',
			'The free hand can rest on the head',
			'Slow on the way down'
		],
		avoid: ['Twisting the torso', 'Using momentum to come back up'],
		muscles: {
			primary: ['core'],
			secondary: ['grip']
		},
		variations: [
			{
				id: 'side-bend',
				name: 'Side bend',
				perSide: true
			}
		],
		defaultVariationId: 'side-bend'
	}
];
