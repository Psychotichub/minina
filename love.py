import math as m
import random as r
import sys
import tkinter as tk
import tkinter.font as tkf

# ------------------------------------------------------------------
#  200 WAYS TO SAY I LOVE YOU
#  Based on the apology wheel by @poornas_tech_talk (Instagram)
# ------------------------------------------------------------------

TICK = 16
INTERVAL = 9            # ticks between each apology appearing
R0 = 182                # where the spokes start
R_MAX = 342             # where the longest spoke may end
SERIF = "Georgia"
SANS = "Helvetica"

BG_TOP = (0.09, 0.02, 0.07)
BG_BOT = (0.25, 0.04, 0.13)
BGC = (0.13, 0.03, 0.09)
CREAM = (1.0, 0.95, 0.88)
GOLD = (0.86, 0.69, 0.40)
FLASH = (1.0, 0.97, 0.92)

STOPS = [
    (0.90, 0.28, 0.50),   # deep rose
    (1.00, 0.34, 0.40),   # red
    (1.00, 0.52, 0.70),   # pink
    (1.00, 0.72, 0.76),   # blush
    (1.00, 0.82, 0.56),   # gold
]

PHRASES = [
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
]
N = len(PHRASES)
assert N == 200, N
SPOKES = 100          # spokes on the wheel; new quotes replace old ones

def hx(c):
    return "#%02x%02x%02x" % tuple(int(max(0, min(1, v)) * 255) for v in c)


def mix(a, b, k):
    return tuple(p + (q - p) * k for p, q in zip(a, b))


def clamp(v):
    return max(0.0, min(1.0, v))


def palette(k):
    k = clamp(k) * (len(STOPS) - 1)
    i = min(int(k), len(STOPS) - 2)
    return mix(STOPS[i], STOPS[i + 1], k - i)


# ---------------- window ----------------
# Windows: use real pixels, so 125% / 150% display scaling can't cut the wheel
if sys.platform == "win32":
    import ctypes
    ctypes.windll.shcore.SetProcessDpiAwareness(1)

SIZE = 800
root = tk.Tk()
root.title("I Love You")
if sys.platform == "win32":
    root.tk.call("tk", "scaling", 96 / 72)   # same font size as before

# put the window in the middle of the screen
left = max(0, (root.winfo_screenwidth() - SIZE) // 2)
top = max(0, (root.winfo_screenheight() - SIZE) // 2 - 40)
root.geometry("%dx%d+%d+%d" % (SIZE, SIZE, left, top))

cv = tk.Canvas(root, bg=hx(BG_TOP), highlightthickness=0, borderwidth=0)
cv.pack(fill="both", expand=True)


def center_view(event):
    """Keep (0, 0), the middle of the wheel, in the middle of the window."""
    w, h = event.width, event.height
    cv.config(scrollregion=(-w / 2, -h / 2, w / 2, h / 2))
    cv.xview_moveto(0)
    cv.yview_moveto(0)


cv.bind("<Configure>", center_view)
rng = r.Random(7)

# ---------------- background: dusk gradient, stars, rings ----------------
BANDS = 80
for i in range(BANDS):
    y0 = -420 + 840 * i / BANDS
    c = mix(BG_TOP, BG_BOT, (i / (BANDS - 1)) ** 1.4)
    cv.create_rectangle(-2000, y0, 2000, y0 + 840 / BANDS + 1,
                        fill=hx(c), outline="")
cv.create_rectangle(-2000, 420, 2000, 2000, fill=hx(BG_BOT), outline="")

stars = []
for _ in range(90):
    x, y = rng.uniform(-400, 400), rng.uniform(-400, 400)
    if m.hypot(x, y) < 372:
        continue
    b = rng.uniform(0.15, 0.5)
    sz = rng.choice((0.8, 1, 1, 1.4))
    stars.append((cv.create_oval(x - sz, y - sz, x + sz, y + sz,
                                 fill=hx(mix(BGC, CREAM, b)), outline=""), b))

for rad, k in ((R0 - 14, 0.35), (R0 - 19, 0.12)):
    cv.create_oval(-rad, -rad, rad, rad, outline=hx(mix(BG_TOP, GOLD, k)),
                   width=1)
RING = 366
cv.create_oval(-RING, -RING, RING, RING,
               outline=hx(mix(BG_TOP, GOLD, 0.18)), width=1)

# ---------------- spokes ----------------
fs = 9
while fs > 6:
    f = tkf.Font(root=cv, family=SANS, size=fs)
    if max(f.measure(p) for p in PHRASES) <= R_MAX - R0:
        break
    fs -= 1

spokes = []
for i, text in enumerate(PHRASES[:SPOKES]):
    th = m.pi / 2 - 2 * m.pi * i / SPOKES         # start at 12 o'clock, go clockwise
    sid = cv.create_text(0, 0, text=text, font=(SANS, fs),
                         fill=hx(BGC), anchor="w")
    spokes.append(dict(id=sid, th=th, color=palette(i / (SPOKES - 1)),
                       born=None))

# ---------------- centre ----------------
title = cv.create_text(0, -72, text="I WANT   T O   S A Y",
                       font=(SANS, 8, "bold"), fill=hx(BGC))
title2 = cv.create_text(0, -56, text="I   L O V E   Y O U",
                        font=(SANS, 8, "bold"), fill=hx(BGC))
phrase = cv.create_text(0, -2, text="", font=(SERIF, 19, "italic"),
                        fill=hx(BGC), width=250, justify="center")
heart = cv.create_text(0, 48, text="♥", font=(SANS, 16), fill=hx(BGC))
counter = cv.create_text(0, 72, text="", font=(SANS, 9, "bold"),
                         fill=hx(BGC))

arc = cv.create_arc(-RING, -RING, RING, RING, start=90, extent=-0.01,
                    style="arc", outline=hx(GOLD), width=2)

# ---------------- state ----------------
tick = 0
rot = 0.0
shown = 0
cur = None            # index of phrase in the centre
cur_t = 0             # tick it appeared
done_t = None


def show_center(i):
    global cur, cur_t
    cur, cur_t = i, tick
    cv.itemconfig(phrase, text=PHRASES[i])
    cv.itemconfig(counter, text="N° %03d" % (i + 1))


def place(p, slide):
    a = (p["th"] + rot) % (2 * m.pi)
    rr = R0 + slide
    x, y = rr * m.cos(a), -rr * m.sin(a)
    if m.pi / 2 < a < 3 * m.pi / 2:
        ang, anc = m.degrees(a) + 180, "e"
    else:
        ang, anc = m.degrees(a), "w"
    cv.coords(p["id"], x, y)
    cv.itemconfig(p["id"], angle=ang % 360, anchor=anc)


def step():
    global tick, rot, shown, done_t
    tick += 1
    rot -= 0.0006 + (0.0006 if shown >= N else 0)

    # reveal the next apology
    if shown < N and tick % INTERVAL == 0:
        p = spokes[shown % SPOKES]
        cv.itemconfig(p["id"], text=PHRASES[shown], fill=hx(BGC))
        p["born"] = tick
        show_center(shown)
        shown += 1
        cv.itemconfig(arc, extent=-max(0.01, min(359.9, 360 * shown / N)))
        if shown == N:
            done_t = tick

    # when finished, keep the centre alive
    if done_t and (tick - done_t) > 150 and (tick - cur_t) > 170:
        show_center(rng.choice([k for k in range(N) if k != cur]))

    # spokes: fade in, slide out, sweeping highlight when complete
    sweep = (tick * 0.22) % SPOKES
    for i, p in enumerate(spokes):
        if p["born"] is None:
            continue
        u = clamp((tick - p["born"]) / 40)
        e = 1 - (1 - u) ** 3
        place(p, (1 - e) * 18)
        glow = 0.0
        if done_t:
            d = abs(i - sweep)
            d = min(d, SPOKES - d)
            glow = m.exp(-(d / 3.0) ** 2) * 0.65
        pop = 0.9 * m.sin(m.pi * clamp((u - 0.1) / 0.5)) if u < 0.6 else 0
        col = mix(mix(BGC, p["color"], 0.82 * e), FLASH, max(glow, pop))
        cv.itemconfig(p["id"], fill=hx(col))

    # centre text
    k = clamp((tick - 8) / 40)
    cv.itemconfig(title, fill=hx(mix(BGC, GOLD, 0.85 * k)))
    cv.itemconfig(title2, fill=hx(mix(BGC, GOLD, 0.85 * k)))
    beat = int(5 * max(0, m.sin(tick * 0.09)) ** 6)
    cv.itemconfig(heart, font=(SANS, 16 + beat),
                  fill=hx(mix(BGC, (1.0, 0.34, 0.45), k)))
    if cur is not None:
        fe = clamp((tick - cur_t) / 14)
        c = mix(BGC, mix(CREAM, spokes[cur % SPOKES]["color"], 0.18), fe)
        cv.itemconfig(phrase, fill=hx(c))
        cv.itemconfig(counter, fill=hx(mix(BGC, GOLD, 0.75 * fe)))

    # twinkle
    for _ in range(2):
        sid, b = rng.choice(stars)
        cv.itemconfig(sid, fill=hx(mix(BGC, CREAM, b * rng.uniform(0.4, 1.3))))

    cv.after(TICK, step)


cv.after(300, step)
root.mainloop()
