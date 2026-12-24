'use strict'

const path = require('path').posix

// Older data modeling guides refer to images using a module prefix or a
// second images/ folder. Resolve these only when this manual has the file.
// Leave corrected sources and missing assets alone.
module.exports = (contents, { data: { root: { contentCatalog, page } } }) => {
  if (!contentCatalog || !(page.relativeSrcPath || '').startsWith('developing/data-modeling/')) return contents
  const legacyImage =
    /(<img src=")(cassandra:developing\/data-modeling\/|(?:\.\.\/)+_images\/images\/)([\w.-]+\.(?:png|jpg))"/g
  const image = (relative) => contentCatalog.getById({
    component: page.component.name,
    version: page.version,
    module: page.module,
    family: 'image',
    relative,
  })
  return contents.toString().replace(legacyImage, (original, tag, folder, name) => {
    if (folder.endsWith('/images/') && image('images/' + name)) return original
    const asset = image(name)
    if (!asset || !asset.pub) return original
    return tag + path.relative(path.dirname(page.url), asset.pub.url) + '"'
  })
}
