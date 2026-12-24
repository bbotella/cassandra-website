# Apache Cassandra website · Atlas

## One database. Many regions.

Atlas introduces multi-region replication with a static globe and sends visitors to the Quickstart or the stable manual. Six company marks link to existing case studies. They illustrate users’ experience at the time of each article.

The [full-color Cassandra logo](https://www.apache.org/logos/res/cassandra/cassandra-3.png) sits on a light header. The globe uses Natural Earth geometry from world-atlas. Its [source notice](../site-ui/src/img/atlas-NOTICE.txt) travels with the SVG. There is no map service or animation.

[Desktop](screens/home.jpg) · [Mobile](screens/mobile.jpg) · [Downloads](screens/download.jpg) · [Quickstart](screens/quickstart.jpg) · [6.0 overview](screens/preview.jpg) · [Manual](screens/reader.jpg)

[Design research](RESEARCH.md) covers the Foundation policies and six other Apache projects. The files in this directory are for review only. The site builds from the usual Antora inputs.

## Reviewing the changes

1. Start with the [page shell](../site-ui/src/partials/shell.hbs), [homepage layout](../site-ui/src/layouts/home.hbs) and [introduction](../site-ui/src/partials/home-intro.hbs). [Homepage AsciiDoc](../site-content/source/modules/ROOT/pages/index.adoc) includes the six [content sections](../site-content/source/modules/ROOT/partials/home).
2. Inspect [downloads](../site-content/source/modules/ROOT/pages/download.adoc) and the [release file links](../site-content/source/modules/ROOT/partials/release-files.adoc). The Quickstart keeps its eight steps and command examples.
3. Follow the [default layout](../site-ui/src/layouts/default.hbs) to the [reader](../site-ui/src/partials/guide.hbs). The version menu uses counterparts from Antora. It labels an index link when a chapter is missing. The existing Lunr index loads on demand. The [site map](../site-ui/src/helpers/site-map.js) supplies page titles for manuals omitted by the index.
4. Review the AsciiDoc heading corrections, historical links and removed templates in their separate commits. The generated UI bundle and these review materials each have their own commit.

The existing [Gulp task](../site-ui/gulp.d/tasks/build.js) also copies license text. The [publication script](../site-content/docker-entrypoint.sh) continues when the check for duplicate slashes finds no files to update. Read errors still fail the build.

## Local review

Follow the [repository build instructions](../README.md) for container prerequisites. Rebuild the website image once to pick up the publication script.

```sh
./run.sh website container
./run.sh website-ui bundle
./run.sh website build -b cassandra:cassandra-5.0
python3 site-content/tests/check_site.py content
python3 -m http.server 8111 --bind 127.0.0.1 --directory content
```

Open the [project home](http://127.0.0.1:8111/_/index.html). The project-only build omits the manuals. The branch option skips automatic tag discovery. To include the two manuals shown in the screenshots, substitute the command below for the website build step. Use a disposable local clone with both branches available, as described in the [build guide](../README.md).

```sh
./run.sh website build -g -u cassandra:/path/to/local/cassandra -b cassandra:cassandra-6.0,cassandra-5.0
```

The version selector and site map include the manuals present in the build. The publication script keeps 5.0 as the stable manual. The 6.0 link points to the preview.

The optional [regression check](../site-content/tests/check_site.py) uses the Python 3 standard library. Add `--before /path/to/previous/content` to compare two builds made from the same documentation sources. It checks every previous HTML route, preformatted example and release or verification link.

For a quick interaction check, use Tab to reach the skip link and main navigation, press `/` to search and Escape to close, and filter the case studies. Try the Quickstart at phone width, then switch between manuals on a shared chapter and on a 6.0-only page. Disable JavaScript and follow the site map into an article.

## Assets

[Inter](../site-ui/src/font/inter-LICENSE.txt) and [JetBrains Mono](../site-ui/src/font/jetbrains-mono-LICENSE.txt) are local Latin variable fonts from [Fontsource](https://fontsource.org/) under the SIL Open Font License. Project and company artwork, photographs, diagrams and recording thumbnails come from Cassandra’s website sources. See the [repository license](../LICENSE.txt) and the [existing Antora UI license](../site-ui/LICENSE). Other names and marks belong to their respective owners.
