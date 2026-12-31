import { describe, expect, it } from 'vitest'
import css from './tokens.css?raw'

const COLOR = /--color-([a-z-]+): light-dark\((#[0-9a-f]{6}), (#[0-9a-f]{6})\)/g
const colors = [...css.matchAll(COLOR)]
const THEMES = {
  claro: Object.fromEntries(colors.map(([, name = '', light = '']) => [name, light])),
  oscuro: Object.fromEntries(colors.map(([, name = '', , dark = '']) => [name, dark])),
}

function luminance(hex = '') {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((start) => {
    const channel = Number.parseInt(hex.slice(start, start + 2), 16) / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a?: string, b?: string) {
  const [dark = 0, light = 0] = [luminance(a), luminance(b)].toSorted((x, y) => x - y)
  return (light + 0.05) / (dark + 0.05)
}

const SURFACES = ['sunken', 'canvas', 'surface']
const TEXT = [
  ...['ink', 'muted', 'accent', 'danger'].flatMap((text) => SURFACES.map((on) => [text, on])),
  ...['ink', 'muted', 'danger'].map((text) => [text, 'accent-soft']),
  ...['accent', 'danger', 'progress', 'done'].map((text) => [text, `${text}-soft`]),
  ...['ink', 'accent', 'danger'].map((fill) => ['surface', fill]),
  ['ink', 'danger-soft'],
]

describe.each(Object.entries(THEMES))('tema %s', (_, theme) => {
  it.each(TEXT)('el texto %s se lee sobre %s', (text = '', on = '') => {
    expect(contrast(theme[text], theme[on])).toBeGreaterThanOrEqual(4.5)
  })

  it.each(SURFACES)('el borde de un campo se distingue sobre %s', (on) => {
    expect(contrast(theme.field, theme[on])).toBeGreaterThanOrEqual(3)
  })
})
