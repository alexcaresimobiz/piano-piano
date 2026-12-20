/* Limber — content: stretch library and curated routines.
   loads: how much a stretch puts weight or strain through a joint (1 = some, 2 = a lot).
   pos: starting position, used to order generated routines (standing → chair → kneeling → seated → lying). */
(function () {
  'use strict';

  var STAND_LEGS = { n: [180, 180, 90], f: [181, 180, 90] };
  var CHAIR_LEGS = { n: [90, 180, 90], f: [92, 182, 90] };
  var FRONT_STAND_LEGS = { l: [184, 180], r: [176, 180] };
  var FRONT_CHAIR_LEGS = { l: [205, 182, 0.42], r: [155, 178, 0.42] };
  var KNEEL_LEGS = { n: [180, 270, 270], f: [182, 270, 270] };
  var HOOK_LEGS = { n: [40, 165, 90], f: [42, 167, 90] };

  var AREAS = {
    lowerBack: 'Lower back', hips: 'Hips', hamstrings: 'Hamstrings', calves: 'Calves',
    shoulders: 'Shoulders', neck: 'Neck', upperBack: 'Upper back', quads: 'Thighs', fullBody: 'Full body'
  };
  var JOINTS = { lowerBack: 'lower back', knees: 'knees', shoulders: 'shoulders', neck: 'neck', wrists: 'wrists', hips: 'hips' };
  var EQUIP = { none: 'No equipment', mat: 'Mat', wall: 'Wall', chair: 'Chair' };
  var DIFF = { 1: 'Easy', 2: 'Moderate', 3: 'Deeper' };

  var S = [
    {
      id: 'neck-tilt', name: 'Seated Neck Tilt', areas: ['neck', 'shoulders'], difficulty: 1, equipment: ['chair'], loads: { neck: 1 },
      pos: 'chair', motion: 'hold', sided: true, hold: 30, view: 'front', props: ['chairFront'],
      poses: [{ seated: true, torso: 0, head: 22, arms: { l: [183, 178], r: [177, 182] }, legs: FRONT_CHAIR_LEGS }],
      how: 'Sit tall with your feet flat. Let one ear drift slowly toward the shoulder on the same side. Keep both shoulders low and relaxed.',
      feel: 'A gentle stretch along the side of your neck, toward the top of the opposite shoulder.',
      avoid: 'Lifting the shoulder up to meet your ear. Let the head move, not the shoulder.',
      why: 'Many of us hold tension along the sides of the neck from screens and phones. A slow side tilt gives those muscles a chance to lengthen.',
      mod: 'Tilt only a little and breathe. You can also do this standing.'
    },
    {
      id: 'neck-forward', name: 'Forward Neck Release', areas: ['neck', 'upperBack'], difficulty: 1, equipment: ['chair'], loads: { neck: 1 },
      pos: 'chair', motion: 'hold', sided: false, hold: 30, props: ['chair'],
      poses: [{ torso: 2, head: 52, arms: { n: [170, 95], f: [172, 97] }, legs: CHAIR_LEGS }],
      how: 'Sit tall, hands resting on your thighs. Slowly lower your chin toward your chest and let the weight of your head do the work.',
      feel: 'A stretch along the back of your neck and maybe between your shoulder blades.',
      avoid: 'Rounding your whole back. Keep sitting tall and only let the head drop.',
      why: 'The back of the neck works hard to hold your head up all day. Letting it hang for a moment can ease that load.',
      mod: 'Only drop your chin part of the way, or place a hand on your chest for the chin to aim toward.'
    },
    {
      id: 'arm-circles', name: 'Slow Arm Circles', areas: ['shoulders', 'upperBack'], difficulty: 1, equipment: ['none'], loads: { shoulders: 1 },
      pos: 'standing', motion: 'loop', period: 5, sided: false, hold: 30,
      poses: [
        { torso: 0, head: 0, arms: { n: [180, 180], f: [182, 182] }, legs: STAND_LEGS },
        { torso: 0, head: 0, arms: { n: [540, 540], f: [542, 542] }, legs: STAND_LEGS }
      ],
      how: 'Stand tall with soft knees. Sweep both arms forward, up, back and down in big, slow circles. Halfway through, reverse direction.',
      feel: 'Your shoulders warming up and moving freely.',
      avoid: 'Rushing or shrugging. Slow circles that feel smooth beat big fast ones.',
      why: 'Moving the shoulder through its full range is a gentle way to warm it up before holding stretches.',
      mod: 'Make smaller circles, or keep the movement below shoulder height.'
    },
    {
      id: 'cross-body', name: 'Cross-Body Shoulder Stretch', areas: ['shoulders', 'upperBack'], difficulty: 1, equipment: ['none'], loads: { shoulders: 1 },
      pos: 'standing', motion: 'hold', sided: true, hold: 30, view: 'front',
      poses: [{ torso: 0, head: 0, armTop: 'l', arms: { l: [150, 10], r: [266, 270] }, legs: FRONT_STAND_LEGS }],
      how: 'Bring one arm across your chest at shoulder height. Use your other forearm to draw it gently closer to your body.',
      feel: 'A stretch across the back of the shoulder.',
      avoid: 'Pulling on the elbow joint itself. Hold the upper arm, just above the elbow.',
      why: 'The back of the shoulder often gets tight from reaching forward all day. This eases it without much effort.',
      mod: 'Keep the arm lower, below shoulder height, and press only lightly.'
    },
    {
      id: 'overhead-triceps', name: 'Overhead Arm Stretch', areas: ['shoulders'], difficulty: 2, equipment: ['none'], loads: { shoulders: 2 },
      pos: 'standing', motion: 'hold', sided: true, hold: 30, view: 'front', gentler: 'cross-body',
      poses: [{ torso: 0, head: -4, behind: ['r'], arms: { l: [186, 182], r: [352, 200] }, legs: FRONT_STAND_LEGS }],
      how: 'Reach one arm up, then bend the elbow so your hand drops behind your head toward your upper back.',
      feel: 'A stretch along the back of the upper arm and the side of your body.',
      avoid: 'Arching your lower back. Keep your ribs gently drawn in.',
      why: 'Reaching overhead opens the shoulder in a direction it rarely goes during desk work.',
      mod: 'Rest your hand on top of your head instead of reaching down your back.'
    },
    {
      id: 'wall-chest', name: 'Wall Chest Opener', areas: ['shoulders', 'upperBack'], difficulty: 1, equipment: ['wall'], loads: { shoulders: 1 },
      pos: 'standing', motion: 'hold', sided: true, hold: 30, props: ['wallLeft'],
      poses: [{ torso: 2, head: 4, arms: { n: [275, 275, 0], f: [182, 182] }, legs: STAND_LEGS }],
      how: 'Stand side-on to a wall. Place your palm on the wall slightly behind you at shoulder height, then slowly turn your chest away from it.',
      feel: 'A stretch across the front of your chest and shoulder.',
      avoid: 'Turning so far that your shoulder feels pinched. Turn only until you feel a gentle pull.',
      why: 'Sitting and typing tends to round the shoulders forward. Opening the chest helps balance that out.',
      mod: 'Place your hand lower on the wall, around waist height.'
    },
    {
      id: 'back-clasp', name: 'Behind-the-Back Chest Opener', areas: ['shoulders', 'upperBack'], difficulty: 1, equipment: ['none'], loads: { shoulders: 1 },
      pos: 'standing', motion: 'hold', sided: false, hold: 30,
      poses: [{ torso: -3, bend: -4, head: -6, arms: { n: [208, 220], f: [206, 218] }, legs: STAND_LEGS }],
      how: 'Clasp your hands behind your back. Straighten your arms, draw your shoulder blades together and lift your chest.',
      feel: 'An opening across the front of your chest and shoulders.',
      avoid: 'Leaning your head back or arching your lower back. Lift through the chest instead.',
      why: 'A quick reset for rounded shoulders, especially after a long stretch of sitting.',
      mod: 'Hold a towel or scarf between your hands if they do not reach each other.'
    },
    {
      id: 'side-bend', name: 'Standing Side Bend', areas: ['fullBody', 'lowerBack'], difficulty: 1, equipment: ['none'], loads: { lowerBack: 1 },
      pos: 'standing', motion: 'hold', sided: true, hold: 30, view: 'front',
      poses: [{ torso: -16, bend: 5, head: -22, arms: { l: [190, 186], r: [335, 302] }, legs: FRONT_STAND_LEGS }],
      how: 'Stand with feet hip-width apart. Reach one arm overhead and lean gently to the opposite side.',
      feel: 'A long stretch down the side of your body, from hip to fingertips.',
      avoid: 'Leaning forward or back. Imagine you are between two panes of glass.',
      why: 'The sides of the body rarely get stretched in everyday life. This one feels good first thing in the morning.',
      mod: 'Keep your top hand on your hip instead of reaching overhead.'
    },
    {
      id: 'forward-fold', name: 'Ragdoll Forward Fold', areas: ['hamstrings', 'lowerBack'], difficulty: 2, equipment: ['none'], loads: { lowerBack: 2 },
      pos: 'standing', motion: 'hold', sided: false, hold: 30, gentler: 'chair-fold',
      poses: [{ torso: 130, bend: 12, head: 152, arms: { n: [180, 180], f: [182, 182] }, legs: { n: [172, 190, 90], f: [173, 191, 90] } }],
      how: 'Stand with feet hip-width apart and knees softly bent. Fold forward from your hips and let your upper body and arms hang heavy.',
      feel: 'A stretch in the backs of your legs and a gentle release through your back.',
      avoid: 'Locking your knees. Keep them bent as much as you need to.',
      why: 'Letting your upper body hang lets gravity do the work, easing the back of the legs and spine.',
      mod: 'Bend your knees more and rest your hands on your thighs, or try the Chair Forward Fold.'
    },
    {
      id: 'standing-quad', name: 'Standing Thigh Stretch', areas: ['quads', 'hips'], difficulty: 2, equipment: ['none'], loads: { knees: 2 },
      pos: 'standing', motion: 'hold', sided: true, hold: 30, gentler: 'standing-hip-flexor',
      poses: [{ torso: 2, head: 0, arms: { n: [200, 192], f: [95, 95] }, legs: { n: [188, 345, 300], f: [180, 180, 90] } }],
      how: 'Stand tall, holding a wall or chair if you like. Bend one knee and hold that ankle behind you, bringing the heel toward your bottom.',
      feel: 'A stretch down the front of your thigh.',
      avoid: 'Letting the bent knee drift forward or out to the side. Keep your knees side by side.',
      why: 'The front of the thighs can get tight from walking, running and sitting. This is a quick way to ease them.',
      mod: 'Loop a towel around your ankle so the knee does not have to bend as far, or try the Standing Hip Flexor Stretch.'
    },
    {
      id: 'wall-calf', name: 'Wall Calf Stretch', areas: ['calves'], difficulty: 1, equipment: ['wall'], loads: {},
      pos: 'standing', motion: 'hold', sided: true, hold: 30, props: ['wall'],
      poses: [{ torso: 22, head: 28, arms: { n: [72, 80, 10], f: [74, 82, 10] }, legs: { n: [203, 203, 90], f: [155, 190, 90] } }],
      how: 'Place your hands on a wall. Step one foot back, keeping that leg straight and the heel on the floor. Bend the front knee and lean in.',
      feel: 'A stretch in the calf of your back leg.',
      avoid: 'Letting the back heel lift. Shorten your step if it does.',
      why: 'Calves work every time you walk. A gentle stretch can help them feel less tight afterwards.',
      mod: 'Take a smaller step back so the stretch is lighter.'
    },
    {
      id: 'wall-calf-bent', name: 'Bent-Knee Calf Stretch', areas: ['calves'], difficulty: 1, equipment: ['wall'], loads: { knees: 1 },
      pos: 'standing', motion: 'hold', sided: true, hold: 30, props: ['wall'],
      poses: [{ torso: 16, head: 22, arms: { n: [76, 82, 10], f: [78, 84, 10] }, legs: { n: [192, 212, 90], f: [155, 186, 90] } }],
      how: 'Same set-up as the wall calf stretch, but with a shorter step. Bend your back knee while keeping that heel down.',
      feel: 'A stretch lower down in the calf, closer to your ankle.',
      avoid: 'Lifting the back heel as the knee bends.',
      why: 'Bending the knee shifts the stretch to the deeper calf muscle, which the straight-leg version misses.',
      mod: 'Bend the back knee only a little.'
    },
    {
      id: 'down-dog', name: 'Downward Dog', areas: ['hamstrings', 'calves', 'shoulders', 'fullBody'], difficulty: 2, equipment: ['mat'], loads: { wrists: 2, shoulders: 1 },
      pos: 'kneeling', motion: 'hold', sided: false, hold: 30, gentler: 'wall-dog',
      poses: [{ torso: 135, head: 140, arms: { n: [135, 135, 90], f: [133, 133, 90] }, legs: { n: [215, 215, 90], f: [213, 213, 90] } }],
      how: 'From hands and knees, tuck your toes and lift your hips up and back, making an upside-down V. Press the floor away with your hands.',
      feel: 'A stretch through the backs of your legs, your calves and along your back and shoulders.',
      avoid: 'Forcing your heels to the floor. Bend your knees as much as you need to keep your back long.',
      why: 'A whole-body stretch that lengthens the back of the legs and the spine at the same time.',
      mod: 'Bend your knees generously, or try Wall Downward Dog to take weight off your wrists.'
    },
    {
      id: 'dog-pedal', name: 'Pedalling Dog', areas: ['calves', 'hamstrings'], difficulty: 2, equipment: ['mat'], loads: { wrists: 2, shoulders: 1 },
      pos: 'kneeling', motion: 'flow', period: 4, sided: false, hold: 30, gentler: 'wall-calf',
      poses: [
        { torso: 135, head: 140, arms: { n: [135, 135, 90], f: [133, 133, 90] }, legs: { n: [200, 238, 140], f: [215, 215, 90] } },
        { torso: 135, head: 140, arms: { n: [135, 135, 90], f: [133, 133, 90] }, legs: { n: [215, 215, 90], f: [200, 238, 140] } }
      ],
      how: 'From Downward Dog, slowly bend one knee and lift that heel while pressing the other heel down. Alternate, like walking on the spot.',
      feel: 'Each calf stretching in turn.',
      avoid: 'Rushing. Move slowly and pause a moment on each side.',
      why: 'Moving between sides gently warms up the calves and ankles.',
      mod: 'Do the Wall Calf Stretch instead if your wrists need a rest.'
    },
    {
      id: 'wall-dog', name: 'Wall Downward Dog', areas: ['shoulders', 'hamstrings', 'upperBack'], difficulty: 1, equipment: ['wall'], loads: { shoulders: 1 },
      pos: 'standing', motion: 'hold', sided: false, hold: 30, props: ['wall'],
      poses: [{ torso: 90, head: 96, arms: { n: [88, 90, 10], f: [89, 91, 10] }, legs: { n: [186, 180, 90], f: [187, 181, 90] } }],
      how: 'Place your hands on a wall at hip height. Walk your feet back and hinge at your hips until your back is long and flat, arms straight.',
      feel: 'A stretch through your shoulders, along your back and in the backs of your legs.',
      avoid: 'Letting your head drop below your arms or your back round. Keep a long, flat line.',
      why: 'Gives many of the benefits of Downward Dog without putting weight through your wrists.',
      mod: 'Place your hands higher on the wall and soften your knees.'
    },
    {
      id: 'cat-cow', name: 'Cat–Cow', areas: ['lowerBack', 'upperBack', 'fullBody'], difficulty: 1, equipment: ['mat'], loads: { wrists: 2, knees: 1 },
      pos: 'kneeling', motion: 'flow', period: 7, sided: false, hold: 40, gentler: 'chair-cat-cow',
      poses: [
        { torso: 79, bend: 15, head: 150, arms: { n: [180, 180, 90], f: [178, 178, 90] }, legs: KNEEL_LEGS },
        { torso: 80, bend: -10, head: 68, arms: { n: [180, 180, 90], f: [178, 178, 90] }, legs: KNEEL_LEGS }
      ],
      how: 'On hands and knees, breathe in as you let your belly drop and lift your gaze (cow). Breathe out as you round your back up toward the ceiling (cat).',
      feel: 'Your whole spine moving and loosening, one section at a time.',
      avoid: 'Moving too fast. Let your breath set the pace.',
      why: 'Gently moving the spine through bending and arching is a kind way to wake up the back.',
      mod: 'Pad your knees with a folded towel, or try the Seated Cat–Cow on a chair to take weight off your wrists and knees.'
    },
    {
      id: 'chair-cat-cow', name: 'Seated Cat–Cow', areas: ['lowerBack', 'upperBack'], difficulty: 1, equipment: ['chair'], loads: {},
      pos: 'chair', motion: 'flow', period: 7, sided: false, hold: 40, props: ['chair'],
      poses: [
        { torso: 15, bend: 12, head: 142, arms: { n: [145, 130], f: [147, 132] }, legs: CHAIR_LEGS },
        { torso: -2, bend: -7, head: 18, arms: { n: [150, 118], f: [152, 120] }, legs: CHAIR_LEGS }
      ],
      how: 'Sit near the front of a chair with your hands on your knees. Breathe in and lift your chest. Breathe out and round your back, dropping your chin.',
      feel: 'Your back gently bending and arching.',
      avoid: 'Slumping into the chair back. Sit forward so your spine can move freely.',
      why: 'A desk-friendly way to move your spine without getting on the floor.',
      mod: 'Make the movement smaller and slower.'
    },
    {
      id: 'childs-pose', name: "Child's Pose", areas: ['lowerBack', 'hips', 'shoulders'], difficulty: 1, equipment: ['mat'], loads: { knees: 2 },
      pos: 'kneeling', motion: 'hold', sided: false, hold: 45, gentler: 'knees-chest',
      poses: [{ torso: 92, bend: 6, head: 100, arms: { n: [100, 95, 90], f: [98, 93, 90] }, legs: { n: [100, 270, 270], f: [102, 270, 270] } }],
      how: 'Kneel and sit your hips back toward your heels. Fold forward, resting your forehead on the mat with your arms stretched out in front.',
      feel: 'A gentle stretch through your lower back, hips and shoulders.',
      avoid: 'Forcing your hips down. Let them hover if they need to.',
      why: 'A resting position that lets your back lengthen while you breathe slowly.',
      mod: 'Put a pillow between your calves and thighs, or under your chest. If kneeling bothers your knees, try Knees to Chest lying down.'
    },
    {
      id: 'puppy', name: 'Puppy Stretch', areas: ['shoulders', 'upperBack'], difficulty: 2, equipment: ['mat'], loads: { knees: 2, shoulders: 1 },
      pos: 'kneeling', motion: 'hold', sided: false, hold: 30, gentler: 'wall-dog',
      poses: [{ torso: 140, bend: -6, head: 100, arms: { n: [110, 95, 90], f: [108, 93, 90] }, legs: KNEEL_LEGS }],
      how: 'From hands and knees, keep your hips over your knees and walk your hands forward. Let your chest sink toward the mat.',
      feel: 'A stretch through your shoulders, armpits and upper back.',
      avoid: 'Letting your hips drift back toward your heels. Keep them stacked over your knees.',
      why: 'Opens the shoulders and upper back, which tend to round forward during the day.',
      mod: 'Rest your forehead on a cushion, or try Wall Downward Dog standing up.'
    },
    {
      id: 'knees-chest', name: 'Knees to Chest', areas: ['lowerBack', 'hips'], difficulty: 1, equipment: ['mat'], loads: { knees: 1 },
      pos: 'lying', motion: 'hold', sided: false, hold: 30,
      poses: [{ torso: 270, head: 270, arms: { n: [40, 70], f: [42, 72] }, legs: { n: [330, 95, 30], f: [332, 97, 30] } }],
      how: 'Lie on your back. Draw both knees toward your chest and wrap your arms around your shins. Let your shoulders relax down.',
      feel: 'A gentle stretch across your lower back and bottom.',
      avoid: 'Lifting your head off the mat. Keep it heavy and relaxed.',
      why: 'A simple, supported way to ease the lower back, especially at the end of the day.',
      mod: 'Hold behind your thighs instead of your shins, so your knees do not bend as much.'
    },
    {
      id: 'pelvic-tilt', name: 'Pelvic Tilts', areas: ['lowerBack'], difficulty: 1, equipment: ['mat'], loads: {},
      pos: 'lying', motion: 'flow', period: 6, sided: false, hold: 40,
      poses: [
        { torso: 270, bend: -6, head: 270, arms: { n: [90, 90], f: [92, 92] }, legs: HOOK_LEGS },
        { torso: 270, bend: 5, head: 270, arms: { n: [90, 90], f: [92, 92] }, legs: HOOK_LEGS }
      ],
      how: 'Lie on your back with knees bent and feet flat. Gently press your lower back into the mat, then let it lift away slightly. Keep it small and slow.',
      feel: 'Your lower back and pelvis rocking gently.',
      avoid: 'Lifting your hips off the floor. This is a small, gentle rock.',
      why: 'A very gentle way to get the lower back moving without any strain.',
      mod: 'Make the movement even smaller, or place a cushion under your head.'
    },
    {
      id: 'supine-twist', name: 'Lying Twist', areas: ['lowerBack', 'hips', 'fullBody'], difficulty: 1, equipment: ['mat'], loads: { lowerBack: 1 },
      pos: 'lying', motion: 'hold', sided: true, hold: 45, view: 'top',
      poses: [{ torso: 270, head: 278, arms: { l: [180, 180], r: [0, 0] }, legs: { l: [150, 62], r: [145, 66] } }],
      how: 'Lie on your back with your arms out wide. Bend your knees and let them fall slowly to one side. Turn your head the other way if that feels comfortable.',
      feel: 'A gentle twist through your lower and middle back.',
      avoid: 'Letting the opposite shoulder lift high off the floor.',
      why: 'Twisting lets the muscles alongside your spine let go, and many people find it calming before sleep.',
      mod: 'Rest your knees on a pillow so they do not drop as far.'
    },
    {
      id: 'banana', name: 'Banana Side Stretch', areas: ['fullBody', 'lowerBack'], difficulty: 1, equipment: ['mat'], loads: {},
      pos: 'lying', motion: 'hold', sided: true, hold: 40, view: 'top',
      poses: [{ torso: 270, bend: -8, head: 276, arms: { l: [282, 288], r: [292, 296] }, legs: { l: [74, 72], r: [70, 68] } }],
      how: 'Lie on your back and reach your arms overhead. Walk your feet and hands toward one side so your body makes a gentle curve.',
      feel: 'A long stretch down the side of your body.',
      avoid: 'Lifting your hips. Keep your back resting on the mat.',
      why: 'A lying-down side stretch that is relaxing and easy on the joints.',
      mod: 'Keep your arms by your sides and just curve your legs.'
    },
    {
      id: 'figure-four', name: 'Lying Figure Four', areas: ['hips', 'lowerBack'], difficulty: 1, equipment: ['mat'], loads: { knees: 1, hips: 1 },
      pos: 'lying', motion: 'hold', sided: true, hold: 40,
      poses: [{ torso: 270, head: 270, arms: { n: [90, 90], f: [92, 92] }, legs: { n: [345, 95, 90], f: [40, 165, 90] } }],
      how: 'Lie on your back with knees bent. Cross one ankle over the opposite knee, letting the crossed knee open outward.',
      feel: 'A stretch deep in the hip and bottom of the crossed leg.',
      avoid: 'Twisting your pelvis. Keep both hips level on the floor.',
      why: 'Targets the deep hip muscles that can feel tight from sitting, in a fully supported position.',
      mod: 'Move the supporting foot further from you to lighten the stretch.'
    },
    {
      id: 'lying-hamstring', name: 'Lying Hamstring Stretch', areas: ['hamstrings'], difficulty: 1, equipment: ['mat'], loads: {},
      pos: 'lying', motion: 'hold', sided: true, hold: 30,
      poses: [{ torso: 270, head: 270, arms: { n: [45, 75], f: [47, 77] }, legs: { n: [355, 355, 270], f: [40, 165, 90] } }],
      how: 'Lie on your back with knees bent. Lift one leg and hold behind the thigh, straightening the knee as much as feels comfortable.',
      feel: 'A stretch along the back of the raised leg.',
      avoid: 'Pulling the leg hard toward you. Let it ease closer on each out-breath.',
      why: 'Lying down supports your back, so you can stretch the hamstrings without any strain on your spine.',
      mod: 'Loop a towel or belt around your foot and hold the ends, keeping the knee slightly bent.'
    },
    {
      id: 'seated-fold', name: 'Seated Forward Fold', areas: ['hamstrings', 'lowerBack'], difficulty: 2, equipment: ['mat'], loads: { lowerBack: 2 },
      pos: 'seated', motion: 'hold', sided: false, hold: 40, gentler: 'lying-hamstring',
      poses: [{ torso: 55, bend: 10, head: 76, arms: { n: [105, 100], f: [103, 98] }, legs: { n: [95, 93, 5], f: [96, 94, 5] } }],
      how: 'Sit with your legs straight out in front. Sit tall, then hinge forward from your hips and reach toward your shins or feet.',
      feel: 'A stretch along the backs of your legs.',
      avoid: 'Hunching your back to reach further. Lead with your chest.',
      why: 'A classic hamstring stretch that also lets you slow down and breathe.',
      mod: 'Bend your knees, or sit on a folded blanket to tip your hips forward.'
    },
    {
      id: 'chair-fold', name: 'Chair Forward Fold', areas: ['lowerBack', 'upperBack'], difficulty: 1, equipment: ['chair'], loads: { lowerBack: 1 },
      pos: 'chair', motion: 'hold', sided: false, hold: 30, props: ['chair'],
      poses: [{ torso: 75, bend: 8, head: 150, arms: { n: [170, 190], f: [172, 192] }, legs: CHAIR_LEGS }],
      how: 'Sit near the front of a chair, feet wider than your hips. Fold forward so your chest rests toward your thighs and let your arms hang.',
      feel: 'A gentle release through your back and neck.',
      avoid: 'Coming up quickly. Roll up slowly when you finish.',
      why: 'Your thighs support your upper body, so your back can relax into the fold.',
      mod: 'Rest your forearms on your thighs and only fold part of the way.'
    },
    {
      id: 'chair-twist', name: 'Seated Chair Twist', areas: ['lowerBack', 'upperBack'], difficulty: 1, equipment: ['chair'], loads: { lowerBack: 1 },
      pos: 'chair', motion: 'hold', sided: true, hold: 30, props: ['chair'],
      poses: [{ torso: 0, head: 16, arms: { n: [150, 104], f: [212, 202] }, legs: CHAIR_LEGS }],
      how: 'Sit tall. Place one hand on the opposite knee and the other hand on the chair behind you. Turn gently, starting from your middle back.',
      feel: 'A twist through your middle and upper back.',
      avoid: 'Cranking round with your arms. Let the turn come from your spine, not a pull.',
      why: 'Twisting helps ease stiffness after long periods sitting still.',
      mod: 'Keep both hands on your knees and turn only a little.'
    },
    {
      id: 'side-reach-chair', name: 'Seated Side Reach', areas: ['lowerBack', 'shoulders', 'fullBody'], difficulty: 1, equipment: ['chair'], loads: {},
      pos: 'chair', motion: 'hold', sided: true, hold: 30, view: 'front', props: ['chairFront'],
      poses: [{ seated: true, torso: -15, bend: 5, head: -20, arms: { l: [183, 178], r: [336, 304] }, legs: FRONT_CHAIR_LEGS }],
      how: 'Sit tall with both feet flat. Reach one arm up and over toward the opposite side, keeping both sit bones on the chair.',
      feel: 'A stretch along the side of your body and under your arm.',
      avoid: 'Lifting your hip off the seat. Stay grounded through both sides.',
      why: 'A quick desk stretch for the side body that is easy to do between tasks.',
      mod: 'Rest your hand on your head instead of reaching up.'
    },
    {
      id: 'low-lunge', name: 'Low Lunge', areas: ['hips', 'quads'], difficulty: 1, equipment: ['mat'], loads: { knees: 2, hips: 1 },
      pos: 'kneeling', motion: 'hold', sided: true, hold: 30, gentler: 'standing-hip-flexor',
      poses: [{ torso: 0, head: 0, arms: { n: [130, 130], f: [132, 132] }, legs: { n: [85, 180, 90], f: [210, 270, 270] } }],
      how: 'Kneel on one knee with the other foot flat in front. Keep your body upright and gently shift your hips forward.',
      feel: 'A stretch at the front of the hip of the kneeling leg.',
      avoid: 'Letting your front knee shoot past your toes, or arching your lower back.',
      why: 'The front of the hip can shorten from lots of sitting. This stretch gently lengthens it.',
      mod: 'Put a folded towel under your back knee, or try the Standing Hip Flexor Stretch.'
    },
    {
      id: 'standing-hip-flexor', name: 'Standing Hip Flexor Stretch', areas: ['hips', 'quads'], difficulty: 1, equipment: ['none'], loads: { knees: 1 },
      pos: 'standing', motion: 'hold', sided: true, hold: 30,
      poses: [{ torso: -3, head: 0, arms: { n: [210, 120], f: [205, 118] }, legs: { n: [200, 200, 110], f: [150, 185, 90] } }],
      how: 'Stand in a split stance, one foot forward. Tuck your tailbone slightly under and gently bend the front knee.',
      feel: 'A stretch at the front of the hip of the back leg.',
      avoid: 'Leaning back. Stay tall and let the hips move forward.',
      why: 'Stretches the front of the hip without kneeling, so it is easy on the knees.',
      mod: 'Take a shorter step and keep the front knee only slightly bent.'
    },
    {
      id: 'pigeon', name: 'Pigeon', areas: ['hips'], difficulty: 3, equipment: ['mat'], loads: { knees: 2, hips: 2 },
      pos: 'kneeling', motion: 'hold', sided: true, hold: 45, gentler: 'figure-four',
      poses: [{ torso: 15, head: 10, arms: { n: [175, 175, 90], f: [177, 177, 90] }, legs: { n: [100, 265, 270], f: [255, 268, 270] } }],
      how: 'From hands and knees, bring one knee forward behind your wrist with that shin angled across the mat. Slide the other leg straight back.',
      feel: 'A deep stretch in the outer hip and bottom of the front leg.',
      avoid: 'Collapsing onto one hip. Put a cushion under the front hip to keep level.',
      why: 'One of the deeper hip openers. Best once you are warm.',
      mod: 'Place a cushion under the front hip, or do the Lying Figure Four instead.'
    },
    {
      id: 'butterfly', name: 'Butterfly', areas: ['hips'], difficulty: 1, equipment: ['mat'], loads: { knees: 1, hips: 1 },
      pos: 'seated', motion: 'hold', sided: false, hold: 40, view: 'front',
      poses: [{ torso: 0, head: 0, arms: { l: [165, 175], r: [195, 185] }, legs: { l: [260, 95], r: [100, 265] } }],
      how: 'Sit tall and bring the soles of your feet together, letting your knees fall out to the sides. Hold your ankles or feet.',
      feel: 'A stretch along your inner thighs and groin.',
      avoid: 'Pushing your knees down with your hands. Let gravity do it.',
      why: 'Gently opens the inner thighs and hips while you sit and breathe.',
      mod: 'Move your feet further away from you, or rest each knee on a cushion.'
    },
    {
      id: 'deep-squat', name: 'Supported Deep Squat', areas: ['hips', 'calves', 'fullBody'], difficulty: 3, equipment: ['none'], loads: { knees: 2, hips: 1 },
      pos: 'standing', motion: 'hold', sided: false, hold: 30, gentler: 'butterfly',
      poses: [{ torso: 25, bend: 4, head: 20, arms: { n: [150, 20], f: [148, 18] }, legs: { n: [70, 200, 90], f: [72, 198, 90] } }],
      how: 'Stand with feet wider than your hips, toes turned slightly out. Lower your hips down between your heels, pressing your elbows gently against your inner knees.',
      feel: 'A stretch through your hips, groin and ankles.',
      avoid: 'Letting your knees cave inward. Keep them in line with your toes.',
      why: 'Squatting low is a natural resting position that keeps hips and ankles moving well.',
      mod: 'Hold onto a sturdy table or door frame, or sit on a low cushion or block.'
    },
    {
      id: 'sphinx', name: 'Sphinx', areas: ['lowerBack', 'upperBack'], difficulty: 1, equipment: ['mat'], loads: { lowerBack: 1 },
      pos: 'lying', motion: 'hold', sided: false, hold: 30,
      poses: [{ torso: 72, bend: -6, head: 62, arms: { n: [145, 90, 90], f: [143, 88, 90] }, legs: { n: [265, 268, 270], f: [266, 269, 270] } }],
      how: 'Lie on your front. Prop yourself up on your forearms with elbows under your shoulders. Let your lower body stay heavy on the mat.',
      feel: 'A gentle arch through your back and an opening across the front of your body.',
      avoid: 'Shrugging your shoulders up to your ears. Press down through your forearms.',
      why: 'A mild backbend that gently balances out all the forward bending we do.',
      mod: 'Slide your elbows further forward so your chest is lower.'
    },
    {
      id: 'cobra', name: 'Cobra Lifts', areas: ['lowerBack', 'upperBack'], difficulty: 2, equipment: ['mat'], loads: { lowerBack: 2, wrists: 1 },
      pos: 'lying', motion: 'flow', period: 6, sided: false, hold: 30, gentler: 'sphinx',
      poses: [
        { torso: 88, head: 86, arms: { n: [255, 95, 90], f: [253, 93, 90] }, legs: { n: [265, 268, 270], f: [266, 269, 270] } },
        { torso: 35, bend: -8, head: 25, arms: { n: [165, 195, 90], f: [163, 193, 90] }, legs: { n: [265, 268, 270], f: [266, 269, 270] } }
      ],
      how: 'Lie on your front with hands under your shoulders. Breathe in and gently lift your chest, keeping your hips on the floor. Breathe out and lower.',
      feel: 'Your back gently arching and the front of your body opening.',
      avoid: 'Pushing up into straight arms if your lower back complains. Only lift as high as feels easy.',
      why: 'Moving in and out of a backbend warms up the spine gently.',
      mod: 'Try Sphinx instead, resting on your forearms.'
    },
    {
      id: 'hamstring-hinge', name: 'Standing Hamstring Hinge', areas: ['hamstrings'], difficulty: 1, equipment: ['none'], loads: { lowerBack: 1 },
      pos: 'standing', motion: 'hold', sided: true, hold: 30,
      poses: [{ torso: 50, head: 64, arms: { n: [178, 178], f: [180, 180] }, legs: { n: [165, 165, 30], f: [195, 165, 90] } }],
      how: 'Step one foot a little forward, heel on the floor and toes lifted. Bend the back knee, and hinge forward from your hips with a long back.',
      feel: 'A stretch along the back of the front leg.',
      avoid: 'Rounding your back to go lower. Keep your chest lifted and hinge from the hips.',
      why: 'A quick standing hamstring stretch you can do anywhere, even outside.',
      mod: 'Place your hands on the bent back thigh for support.'
    },
    {
      id: 'ankle-pumps', name: 'Seated Ankle Pumps', areas: ['calves'], difficulty: 1, equipment: ['mat'], loads: { wrists: 1 },
      pos: 'seated', motion: 'flow', period: 3, sided: false, hold: 30,
      poses: [
        { torso: 350, head: 355, arms: { n: [195, 195, 270], f: [197, 197, 270] }, legs: { n: [95, 93, -10], f: [96, 94, -8] } },
        { torso: 350, head: 355, arms: { n: [195, 195, 270], f: [197, 197, 270] }, legs: { n: [95, 93, 140], f: [96, 94, 142] } }
      ],
      how: 'Sit with your legs out in front, leaning back on your hands. Slowly point your toes away, then pull them back toward you.',
      feel: 'Your calves and the fronts of your ankles stretching in turn.',
      avoid: 'Flicking your feet quickly. Move slowly through the whole range.',
      why: 'A gentle way to get the ankles and calves moving, good for a warm-up.',
      mod: 'Do this sitting on a chair, one foot at a time.'
    },
    {
      id: 'legs-up-wall', name: 'Legs Up the Wall', areas: ['hamstrings', 'lowerBack'], difficulty: 1, equipment: ['wall', 'mat'], loads: {},
      pos: 'lying', motion: 'hold', sided: false, hold: 60, props: ['wall'],
      poses: [{ torso: 270, head: 270, arms: { n: [110, 95], f: [112, 97] }, legs: { n: [8, 8, 270], f: [9, 9, 270] } }],
      how: 'Sit side-on to a wall, then swing your legs up as you lie back. Rest your legs against the wall and your arms by your sides.',
      feel: 'A light stretch in the backs of the legs and a sense of rest.',
      avoid: 'Forcing your bottom right up to the wall. Shuffle back a little if your hamstrings feel tight.',
      why: 'A restful position that many people like before bed.',
      mod: 'Bend your knees and rest your feet flat on the wall.'
    }
  ];

  var byId = {};
  S.forEach(function (s) { byId[s.id] = s; });

  /* ---------- curated routines ---------- */
  var R = [
    {
      id: 'morning', name: 'Morning Loosener', group: 'moment', blurb: 'Wake up your whole body, gently.', icon: 'sun',
      items: ['arm-circles', 'side-bend', 'cat-cow', 'down-dog', 'low-lunge', 'forward-fold', 'back-clasp']
    },
    {
      id: 'desk', name: 'Desk Break', group: 'moment', blurb: 'A posture reset you can do in a chair.', icon: 'desk',
      items: ['neck-tilt', 'neck-forward', 'chair-cat-cow', 'side-reach-chair', 'chair-twist', 'back-clasp', 'cross-body']
    },
    {
      id: 'post-workout', name: 'Post-Workout Recovery', group: 'moment', blurb: 'Ease legs and hips after exercise.', icon: 'run',
      items: ['wall-calf', 'standing-quad', 'hamstring-hinge', 'low-lunge', 'figure-four', 'lying-hamstring', 'cross-body', 'childs-pose']
    },
    {
      id: 'evening', name: 'Evening Flexibility', group: 'moment', blurb: 'Slightly longer holds to build range.', icon: 'moon-rise',
      items: ['cat-cow', 'down-dog', 'low-lunge', 'pigeon', 'seated-fold', 'butterfly', 'sphinx', 'supine-twist']
    },
    {
      id: 'bed', name: 'Before Bed', group: 'moment', blurb: 'Slow, lying-down stretches to unwind.', icon: 'moon',
      items: ['childs-pose', 'knees-chest', 'pelvic-tilt', 'figure-four', 'supine-twist', 'banana', 'legs-up-wall']
    },
    { id: 'area-lowerBack', name: 'Lower Back', group: 'area', area: 'lowerBack', blurb: 'Gentle movement and release.', items: ['pelvic-tilt', 'knees-chest', 'cat-cow', 'childs-pose', 'sphinx', 'figure-four', 'supine-twist'] },
    { id: 'area-hips', name: 'Hips', group: 'area', area: 'hips', blurb: 'Front, back and inner hips.', items: ['standing-hip-flexor', 'low-lunge', 'deep-squat', 'butterfly', 'figure-four', 'pigeon'] },
    { id: 'area-hamstrings', name: 'Hamstrings', group: 'area', area: 'hamstrings', blurb: 'The backs of your legs.', items: ['hamstring-hinge', 'forward-fold', 'down-dog', 'seated-fold', 'lying-hamstring'] },
    { id: 'area-calves', name: 'Calves', group: 'area', area: 'calves', blurb: 'Calves and ankles.', items: ['ankle-pumps', 'wall-calf', 'wall-calf-bent', 'dog-pedal', 'down-dog'] },
    { id: 'area-shoulders', name: 'Shoulders & Neck', group: 'area', area: 'shoulders', blurb: 'Release tension up top.', items: ['neck-tilt', 'neck-forward', 'arm-circles', 'cross-body', 'overhead-triceps', 'wall-chest', 'back-clasp', 'puppy'] },
    { id: 'area-full', name: 'Full Body', group: 'area', area: 'fullBody', blurb: 'A little of everything.', items: ['arm-circles', 'side-bend', 'standing-quad', 'cat-cow', 'down-dog', 'low-lunge', 'seated-fold', 'supine-twist', 'banana'] }
  ];

  var POS_ORDER = { standing: 0, chair: 1, kneeling: 2, seated: 3, lying: 4 };

  // Which moments a stretch suits (used when building "today's stretch").
  function moments(st) {
    var m = [];
    if (st.pos === 'standing' || st.pos === 'kneeling') m.push('morning');
    if (st.pos === 'chair' || (st.pos === 'standing' && st.equipment.indexOf('mat') < 0)) m.push('desk');
    if (st.areas.some(function (a) { return ['calves', 'hamstrings', 'quads', 'hips'].indexOf(a) >= 0; })) m.push('post');
    if (st.pos !== 'chair') m.push('evening');
    if ((st.pos === 'lying' || st.pos === 'seated' || st.id === 'childs-pose') && st.motion !== 'loop' && st.difficulty === 1) m.push('bed');
    return m;
  }
  S.forEach(function (s) { s.moments = moments(s); });

  window.LimberData = {
    stretches: S, byId: byId, routines: R, AREAS: AREAS, JOINTS: JOINTS, EQUIP: EQUIP, DIFF: DIFF, POS_ORDER: POS_ORDER
  };
})();
