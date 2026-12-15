import type { CMSTheme } from "@/lib/api/generated"

export type StudioTheme = CMSTheme & {
  design?: {
    template_id: string
    version: number
    typography: Record<string, string>
    grids: Record<string, string>
  }
}

export function designRoles(theme: StudioTheme | undefined, template?: string) {
  const design = theme?.design
  if (!design || design.template_id !== template || !Number.isSafeInteger(design.version) || design.version < 1) return
  const typography = Object.fromEntries(Object.entries(design.typography || {}).filter(([key, value]) =>
    ["heading", "body", "subheading", "description", "button"].includes(key) && ["sans", "serif", "tahoma"].includes(value)))
  const grids = Object.fromEntries(Object.entries(design.grids || {}).filter(([key, value]) =>
    ["catalog", "categories"].includes(key) && ["small", "medium", "large"].includes(value)))
  return { typography, grids }
}

function hsl(hex: string) {
  const [r, g, b] = (hex.match(/[a-f0-9]{2}/gi) || ["11", "11", "11"]).map(
    (x) => parseInt(x, 16) / 255,
  );
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b),
    d = max - min,
    l = (max + min) / 2;
  const s = !d ? 0 : d / (1 - Math.abs(2 * l - 1));
  let h = !d
    ? 0
    : max === r
      ? ((g - b) / d) % 6
      : max === g
        ? (b - r) / d + 2
        : (r - g) / d + 4;
  h = (h * 60 + 360) % 360;
  return `${h} ${s * 100}% ${l * 100}%`;
}

export function lightVariables(theme?: StudioTheme) {
  if (!designRoles(theme, "savage-rise")) return {}
  const palette = theme?.colors?.light
  const style: Record<string, string> = {}
  for (const key of ["background", "surface", "text", "muted_text", "accent", "border"] as const) {
    const color = palette?.[key]
    if (color && /^#[\da-f]{6}$/i.test(color)) style["--studio-" + key] = hsl(color)
  }
  return style
}
