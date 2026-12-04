// The kit emits SVG markup. Translate its XML attribute names to JSX at generation time.
export function svgJsx(markup) {
  return markup.replaceAll(' class=', ' className=').replaceAll(' fill-opacity=', ' fillOpacity=')
}
