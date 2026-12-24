'use strict'

// Antora fills in the component start URL when a chapter has no counterpart.
// Preserve that fallback and make it explicit before the visitor switches.
module.exports = ({
  data: {
    root: { page },
  },
}) => {
  const versions = page.versions || [page.componentVersion]
  const labels = { '5.0': '5.0 stable', '6.0': '6.0 preview' }
  const primary = []
  const others = []
  versions.forEach(({ version, displayVersion, url, missing }) => {
    const current = version === page.version
    const name = labels[version] || displayVersion || version
    const label = missing ? name + ' index' : name
    const group = current || labels[version] ? primary : others
    group.push({ label, current, url: current ? page.url : url })
  })
  primary.sort((a, b) => a.label.localeCompare(b.label, 'en', { numeric: true }))
  return { primary, others }
}
