'use strict'

const sections = {
  development: 'Developer guide',
  docdev: 'Writing documentation',
  blog: 'Blog',
  events: 'Events',
  'case-studies': 'Case studies',
}

// Render links for every published manual, including versions omitted
// from the latest-only search index.
module.exports = ({
  data: {
    root: { contentCatalog, page },
  },
}) => {
  const groups = new Map()
  for (const { src, pub, asciidoc } of contentCatalog.getPages()) {
    if (!pub || pub.url === page.url || !asciidoc || asciidoc.attributes.noindex === '') continue
    const { component, version, relative } = src
    let label = sections[relative.split('/')[0]] || 'Project'
    const title = asciidoc.doctitle || src.stem
    let url = pub.url
    if (component === 'Cassandra') {
      url = url.replace(/^\/Cassandra\//, '/doc/')
      label = 'Documentation · ' + version
    }
    if (!groups.has(label)) groups.set(label, [])
    groups.get(label).push({ title, url })
  }
  // Catalog order varies with the order in which Antora reads the files.
  const compare = new Intl.Collator('en', { numeric: true }).compare
  const project = ['Project', ...Object.values(sections)]
  const manuals = Array.from(groups.keys()).filter((label) => !project.includes(label))
  return project
    .concat(manuals.sort((a, b) => compare(b, a)))
    .filter((label) => groups.has(label))
    .map((label) => ({
      label,
      items: groups.get(label).sort((a, b) => compare(a.title, b.title) || compare(a.url, b.url)),
    }))
}
