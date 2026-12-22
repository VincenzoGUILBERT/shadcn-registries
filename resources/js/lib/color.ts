export interface Oklch {
    l: number;
    c: number;
    h: number;
    alpha: number;
}

const clamp = (value: number, min: number, max: number) =>
    Math.min(max, Math.max(min, value));

const round = (value: number, digits: number) => Number(value.toFixed(digits));

function parseChannel(raw: string, percentScale: number): number {
    if (raw === 'none') {
        return 0;
    }

    return raw.endsWith('%')
        ? (Number.parseFloat(raw) / 100) * percentScale
        : Number.parseFloat(raw);
}

function parseOklch(css: string): Oklch | null {
    const match =
        /^oklch\(\s*([\d.%]+|none)\s+([\d.%]+|none)\s+([\d.]+|none)(?:deg)?\s*(?:\/\s*([\d.%]+)\s*)?\)$/i.exec(
            css.trim(),
        );

    return match
        ? {
              l: parseChannel(match[1], 1),
              c: parseChannel(match[2], 0.4),
              h: parseChannel(match[3], 360),
              alpha: match[4] ? parseChannel(match[4], 1) : 1,
          }
        : null;
}

type Rgb = [number, number, number];

const toLinear = (channel: number) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;

const toGamma = (channel: number) =>
    channel <= 0.0031308
        ? channel * 12.92
        : 1.055 * channel ** (1 / 2.4) - 0.055;

/** sRGB (0..1) to oklch, after Björn Ottosson's reference matrices. */
function rgbToOklch([red, green, blue]: Rgb, alpha: number): Oklch {
    const r = toLinear(red);
    const g = toLinear(green);
    const b = toLinear(blue);
    const long = Math.cbrt(
        0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b,
    );
    const medium = Math.cbrt(
        0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b,
    );
    const short = Math.cbrt(
        0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b,
    );
    const l = 0.2104542553 * long + 0.793617785 * medium - 0.0040720468 * short;
    const a = 1.9779984951 * long - 2.428592205 * medium + 0.4505937099 * short;
    const bAxis =
        0.0259040371 * long + 0.7827717662 * medium - 0.808675766 * short;
    const chroma = Math.hypot(a, bAxis);

    return {
        l: round(l, 3),
        c: round(chroma, 3),
        h:
            chroma < 0.002
                ? 0
                : round(
                      ((Math.atan2(bAxis, a) * 180) / Math.PI + 360) % 360,
                      1,
                  ),
        alpha: round(alpha, 2),
    };
}

function oklchToRgb({ l, c, h }: Oklch): Rgb {
    const angle = (h * Math.PI) / 180;
    const a = c * Math.cos(angle);
    const b = c * Math.sin(angle);
    const long = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const medium = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const short = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;

    return [
        4.0767416621 * long - 3.3077115913 * medium + 0.2309699292 * short,
        -1.2684380046 * long + 2.6097574011 * medium - 0.3413193965 * short,
        -0.0041960863 * long - 0.7034186147 * medium + 1.707614701 * short,
    ].map((channel) => toGamma(clamp(channel, 0, 1))) as Rgb;
}

/** Any CSS colour, `var()` included, as oklch. Null when it does not parse. */
export function resolveOklch(css: string): Oklch | null {
    const direct = parseOklch(css);

    if (direct) {
        return direct;
    }

    if (typeof document === 'undefined' || !CSS.supports('color', css)) {
        return null;
    }

    const probe = document.createElement('span');
    probe.style.color = css;
    document.documentElement.append(probe);
    const computed = getComputedStyle(probe).color;
    probe.remove();

    const computedOklch = parseOklch(computed);

    if (computedOklch) {
        return computedOklch;
    }

    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const context = canvas.getContext('2d');

    if (!context) {
        return null;
    }

    context.fillStyle = computed;
    context.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;

    return rgbToOklch([r / 255, g / 255, b / 255], a / 255);
}

export function formatOklch({ l, c, h, alpha }: Oklch): string {
    const channels = `${round(l, 3)} ${round(c, 3)} ${round(h, 1)}`;

    return alpha < 1
        ? `oklch(${channels} / ${round(alpha * 100, 0)}%)`
        : `oklch(${channels})`;
}

export function oklchToHex(color: Oklch): string {
    const channels = oklchToRgb(color).map((channel) =>
        Math.round(channel * 255)
            .toString(16)
            .padStart(2, '0'),
    );

    return `#${channels.join('')}`;
}

export type OklchChannel = 'l' | 'c' | 'h' | 'alpha';

export const oklchChannels: {
    channel: OklchChannel;
    label: string;
    max: number;
    step: number;
}[] = [
    { channel: 'l', label: 'Lightness', max: 1, step: 0.005 },
    { channel: 'c', label: 'Chroma', max: 0.37, step: 0.002 },
    { channel: 'h', label: 'Hue', max: 360, step: 1 },
    { channel: 'alpha', label: 'Alpha', max: 1, step: 0.01 },
];

const GRADIENT_STOPS = 12;

/** Track gradient showing what moving one channel does to the colour. */
export function channelGradient(color: Oklch, channel: OklchChannel): string {
    const max =
        oklchChannels.find((entry) => entry.channel === channel)?.max ?? 1;
    const stops = Array.from({ length: GRADIENT_STOPS + 1 }, (_, index) =>
        formatOklch({ ...color, [channel]: (max * index) / GRADIENT_STOPS }),
    );

    return `linear-gradient(to right in oklab, ${stops.join(', ')})`;
}
