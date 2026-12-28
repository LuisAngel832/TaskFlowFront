/**
 * Reglas que mantienen congelado components/ui: las pantallas colocan componentes,
 * pero no definen colores, bordes, tipografía ni controles propios.
 */

/** Clases de colocación permitidas en las pantallas. Todo lo demás es un estilo. */
const LAYOUT = [
  /^(block|inline-block|inline|contents|hidden|sr-only)$/,
  /^(flex|inline-flex|grid|inline-grid)$/,
  /^flex-(1|auto|none|row|col|wrap|nowrap)$/,
  /^(grow|shrink)(-0)?$/,
  /^grid-cols-\d+$/,
  /^col-span-(\d+|full)$/,
  /^(items|justify|self|content)-[a-z]+$/,
  /^gap(-[xy])?-[\d.]+$/,
  /^-?m[trblxy]?-([\d.]+|auto)$/,
  /^p[trblxy]?-[\d.]+$/,
  /^(min-|max-)?[wh]-([\d.]+|\d+\/\d+)$/,
  /^(min-|max-)?[wh]-(full|auto|fit|min|max|prose)$/,
  /^(min-|max-)?[wh]-(xs|sm|md|lg|xl|[2-7]xl)$/,
  /^overflow(-[xy])?-(auto|hidden)$/,
  /^(truncate|wrap-anywhere|whitespace-pre-line)$/,
]
/** Solo variantes de ancho: hover, focus y similares pertenecen a components/ui. */
const VARIANT = /^@?(sm|md|lg|xl|[2-7]xl)$/

const isLayoutClass = (token) => {
  const parts = token.split(':')
  const utility = parts.pop()
  return parts.every((part) => VARIANT.test(part)) && LAYOUT.some((rule) => rule.test(utility))
}

/** Textos literales de una expresión, o `null` si alguna parte no se puede comprobar. */
function literals(node) {
  switch (node?.type) {
    case 'Literal':
      return typeof node.value === 'string' ? [node.value] : []
    case 'JSXExpressionContainer':
      return literals(node.expression)
    case 'ConditionalExpression':
      return merge(literals(node.consequent), literals(node.alternate))
    case 'LogicalExpression':
      return node.operator === '&&'
        ? literals(node.right)
        : merge(literals(node.left), literals(node.right))
    case 'TemplateLiteral':
      return node.expressions.length === 0 ? [node.quasis[0].value.cooked] : null
    case 'Identifier':
      return node.name === 'undefined' ? [] : null
    default:
      return null
  }
}
const merge = (a, b) => (a && b ? [...a, ...b] : null)

const layoutClassesOnly = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      style: '"{{token}}" es un estilo, no colocación. Usa o amplía un componente de components/ui.',
      dynamic: 'Escribe las clases como texto literal para poder comprobarlas.',
      inline: 'No uses style en las pantallas. Usa o amplía un componente de components/ui.',
    },
  },
  create: (context) => ({
    JSXAttribute(node) {
      if (node.name.name === 'style') context.report({ node, messageId: 'inline' })
      if (node.name.name !== 'className') return
      const values = literals(node.value)
      if (!values) return context.report({ node, messageId: 'dynamic' })
      for (const token of values.join(' ').split(/\s+/).filter(Boolean)) {
        if (!isLayoutClass(token)) context.report({ node, messageId: 'style', data: { token } })
      }
    },
  }),
}

const REPLACEMENTS = {
  a: 'TextLink',
  button: 'Button o IconButton',
  dialog: 'Sheet',
  dl: 'DescriptionList',
  h1: 'PageHeader',
  h2: 'Text as="h2"',
  h3: 'Text as="h3"',
  input: 'Input',
  label: 'Field',
  p: 'Text',
  select: 'Select',
  svg: 'Icon',
  table: 'DataList',
  textarea: 'Textarea',
}

const noRawElements = {
  meta: {
    type: 'problem',
    schema: [],
    messages: { raw: 'Usa {{replacement}} de components/ui en lugar de <{{name}}>.' },
  },
  create: (context) => ({
    JSXOpeningElement(node) {
      const name = node.name.name
      if (typeof name === 'string' && Object.hasOwn(REPLACEMENTS, name)) {
        context.report({ node, messageId: 'raw', data: { name, replacement: REPLACEMENTS[name] } })
      }
    },
  }),
}

export const uiFrozen = {
  rules: { 'layout-classes-only': layoutClassesOnly, 'no-raw-elements': noRawElements },
}
