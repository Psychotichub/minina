export type RGB = readonly [number, number, number];

export type WheelId = 'sorry' | 'love';

export interface WheelConfig {
  id: WheelId;
  label: string;
  windowTitle: string;
  title1: string;
  title2: string;
  decoration: 'rule' | 'heart';
  spokes: number;
  bgTop: RGB;
  bgBot: RGB;
  bgc: RGB;
  cream: RGB;
  gold: RGB;
  flash: RGB;
  stops: readonly RGB[];
  phrases: readonly string[];
}

export const TICK_MS = 16;
export const INTERVAL = 9;
export const R0 = 182;
export const R_MAX = 342;
export const RING = 366;
export const BASE_SIZE = 800;
export const BANDS = 80;
export const SERIF = 'Georgia, serif';
export const SANS = 'Helvetica, Arial, sans-serif';

const CREAM: RGB = [1.0, 0.95, 0.88];
const GOLD: RGB = [0.86, 0.69, 0.40];
const FLASH: RGB = [1.0, 0.97, 0.92];

const SORRY_PHRASES: readonly string[] = [
  "I'm so sorry", "I was wrong", "Please forgive me",
  "I take full responsibility", "That was my mistake",
  "I should have listened", "I owe you an apology",
  "I didn't mean to hurt you", "I'm sorry I let you down", "I messed up",
  "I'm truly sorry", "I regret my words", "I was selfish",
  "I should have been there", "I'm sorry for yelling",
  "I'm sorry I wasn't honest", "I was not thinking of you",
  "I handled it badly", "I'm ashamed of how I acted", "You deserved better",
  "I'm sorry I broke my promise", "I'm sorry I forgot",
  "I put my pride first", "I'm sorry I didn't call", "I was unfair to you",
  "I judged too quickly", "I'm sorry I dismissed you",
  "I should have trusted you", "I'm sorry I interrupted", "I wasn't fair",
  "I made it about me", "I'm sorry I was distant",
  "I'm sorry I was late again", "I ignored what you needed",
  "I let my temper win", "I said things I didn't mean",
  "I'm sorry I made you worry", "I didn't see your side",
  "I should have asked first", "I'm sorry I stayed silent",
  "I took you for granted", "I'm sorry I was careless",
  "My words were unkind", "I'm sorry for the silence",
  "I was too proud to say it", "I'm sorry I wasn't listening",
  "I hurt someone I love", "I'm sorry I broke your trust",
  "I should have said it sooner", "I'm sorry it took so long",
  "I'm sorry I made excuses", "No excuses, just sorry",
  "I want to make it right", "Let me make it up to you",
  "I'm here to listen now", "I'll do better, I promise",
  "I'll be more patient", "I'm learning from this",
  "Tell me how to fix it", "I miss you, and I'm sorry",
  "You matter more than winning", "I can't lose you over this",
  "I'm sorry for the hurt", "I'm sorry for the tears",
  "I wish I could undo it", "I'd take it back if I could",
  "I'm sorry for my harsh words", "I was scared and lashed out",
  "I let stress speak for me", "I'm sorry I wasn't kind",
  "You didn't deserve that", "It was never your fault",
  "I'm sorry I blamed you", "I'm sorry I compared us",
  "I'm sorry I overreacted", "I misunderstood you",
  "I wasn't there for you", "I should have shown up",
  "I'm sorry I missed it", "I forgot what mattered",
  "I was busy, not present", "I took it out on you",
  "I'm sorry for the bad timing", "I made you feel small",
  "I'm sorry I wasn't gentle", "I'm sorry I held a grudge",
  "I let it go on too long", "I should have spoken first",
  "I'm sorry I lied", "I'm sorry I hid the truth",
  "You can trust me again", "Give me another chance", "I'm ready to talk",
  "I'm sorry, and I mean it", "I'm sorry from my heart",
  "Forgive me when you can", "I'm grateful for you",
  "I love you, and I'm sorry", "Can we start over?", "I'm sorry. Always.",
];

const LOVE_PHRASES: readonly string[] = [
  "I love you", "I adore you", "I'm yours", "You are my home",
  "My heart chose you", "You make me smile", "I choose you, always",
  "You feel like peace", "You are my happy place", "I'm crazy about you",
  "You mean the world to me", "My heart is yours", "You are my person",
  "I cherish you", "I'm so lucky to have you", "You are my best friend",
  "Love looks like you", "You are worth it all", "I miss you already",
  "Stay with me forever", "You brighten my day", "You are my calm",
  "You are my dream come true", "I fall for you daily", "Your smile melts me",
  "I love your laugh", "I love your eyes", "I love your kind heart",
  "I love how you care", "I love your silly side", "You are my safe place",
  "My favorite hello", "My hardest goodbye", "You are enough",
  "You are my today", "And all my tomorrows", "I think of you often",
  "You stole my heart", "Keep it, it's yours", "I'm better with you",
  "You are pure magic", "You are my warm light", "You make life sweet",
  "I love us", "Us, always", "You and me, forever", "Grow old with me",
  "Hold my hand", "Come closer", "I need your hug", "Your hug heals me",
  "Your voice calms me", "You are my morning", "You are my last thought",
  "And my first one too", "I smile at your name", "You are my lucky star",
  "My soul knows you", "Found you, found home", "You are my forever",
  "Thank you for loving me", "I'm proud of you", "I believe in you",
  "I'm on your side", "I'll wait for you", "I'll be right beside you",
  "I'll keep you warm", "I'll make you coffee", "I saved you the last bite",
  "Text me when you're home", "Did you eat today?", "Drive safe, I need you",
  "Rest, I've got you", "Tell me about your day", "I could listen for hours",
  "I like you a lot", "I love you more", "No, I love you more",
  "More than words can say", "More than yesterday", "Less than tomorrow",
  "You're my weakness", "You're my strength", "You're my missing piece",
  "We fit together", "You're my sweetest habit", "You're my cup of joy",
  "You're worth the wait", "I'd choose you again", "In every season",
  "On good days and bad", "Through every storm", "Near or far, I'm yours",
  "Distance can't change us", "My heart beats for you",
  "You give me butterflies", "I'm still falling", "You're my favorite view",
  "You look beautiful", "You look wonderful", "Your happiness matters",
  "You come first", "I respect you", "I trust you", "I see you", "I hear you",
  "I've got your back", "We're a team", "Let's build a life",
  "Let's make memories", "Dance with me", "Walk with me", "Laugh with me",
  "Dream with me", "Stay a little longer", "Five more minutes",
  "Come home to me", "I saved you a seat", "My best decision",
  "My heart is full", "My sweetest thought", "My quiet joy",
  "My great adventure", "You make me brave", "You make me better",
  "You make me whole", "You make me laugh", "You make time stop",
  "You make it all okay", "With you, I'm myself", "With you, I'm happy",
  "Life is sweeter with you", "Home is where you are",
  "Every road leads to you", "I'd find you anywhere",
  "You're one in a million", "No one compares to you",
  "I love you as you are", "Be mine", "Always yours", "Forever and a day",
  "My one and only", "My dear", "My sweetheart", "My love", "My everything",
  "My little miracle", "Forehead kisses for you", "Warm hugs for you",
  "Sending you my love", "This heart is for you", "I'm lucky you're mine",
  "You were worth finding", "Let's never stop trying",
  "Good morning, my love", "Good night, my love", "Dream of me tonight",
  "Wake up next to me", "I love our late chats", "I love our quiet time",
  "I love our inside jokes", "I love growing with you",
  "You still make me shy", "I can't stop smiling", "You're on my mind",
  "All day, every day", "I'm glad you exist", "The world is kinder with you",
  "You're my good news", "My favorite story", "Write it with me",
  "Page by page, with you", "Our best days are ahead",
  "You're my sweet surprise", "I want all your stories",
  "I love your messy hair", "You are my comfort", "You are my sunrise",
  "You are my starry night", "My calm in the chaos", "You are my sweet home",
  "I love your voice", "I love your hands", "I love your dreams",
  "I love your courage", "You feel like spring", "You feel like summer",
  "Stay close tonight", "Kiss me slowly", "Hug me a little longer",
  "Let me love you", "Let me take care of you", "I kept your photo",
  "I wear your smile", "You are my inspiration", "You are my proud moment",
  "I'll learn your heart", "Your joy is my joy", "I'm yours on bad days too",
  "I love you. Always.",
];

export const WHEELS: Record<WheelId, WheelConfig> = {
  sorry: {
    id: 'sorry',
    label: '100 Ways to Say Sorry',
    windowTitle: '100 Ways to Say Sorry',
    title1: '1 0 0   W A Y S   T O   S A Y',
    title2: 'S O R R Y',
    decoration: 'rule',
    spokes: 100,
    bgTop: [0.028, 0.035, 0.105],
    bgBot: [0.17, 0.075, 0.19],
    bgc: [0.06, 0.05, 0.13],
    cream: CREAM,
    gold: GOLD,
    flash: FLASH,
    stops: [
      [0.42, 0.52, 0.98],
      [0.68, 0.48, 0.96],
      [0.96, 0.46, 0.68],
      [1.0, 0.62, 0.45],
      [1.0, 0.82, 0.46],
    ],
    phrases: SORRY_PHRASES,
  },
  love: {
    id: 'love',
    label: '200 Ways to Say I Love You',
    windowTitle: 'I Love You',
    title1: 'I WANT   T O   S A Y',
    title2: 'I   L O V E   Y O U',
    decoration: 'heart',
    spokes: 100,
    bgTop: [0.09, 0.02, 0.07],
    bgBot: [0.25, 0.04, 0.13],
    bgc: [0.13, 0.03, 0.09],
    cream: CREAM,
    gold: GOLD,
    flash: FLASH,
    stops: [
      [0.9, 0.28, 0.5],
      [1.0, 0.34, 0.4],
      [1.0, 0.52, 0.7],
      [1.0, 0.72, 0.76],
      [1.0, 0.82, 0.56],
    ],
    phrases: LOVE_PHRASES,
  },
};

export function clamp(v: number): number {
  return Math.max(0.0, Math.min(1.0, v));
}

export function mix(a: RGB, b: RGB, k: number): RGB {
  return [
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k,
  ];
}

export function hx(c: RGB): string {
  const ch = (v: number) =>
    Math.floor(Math.max(0, Math.min(1, v)) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${ch(c[0])}${ch(c[1])}${ch(c[2])}`;
}

export function palette(stops: readonly RGB[], k: number): RGB {
  const s = clamp(k) * (stops.length - 1);
  const i = Math.min(Math.floor(s), stops.length - 2);
  return mix(stops[i], stops[i + 1], s - i);
}
