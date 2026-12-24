# Licensed to the Apache Software Foundation (ASF) under one or more
# contributor license agreements. See the NOTICE file distributed with
# this work for additional information regarding copyright ownership.
# The ASF licenses this file to you under the Apache License, Version 2.0
# (the "License"). You may obtain a copy of the License at
#
#     https://www.apache.org/licenses/LICENSE-2.0
#
# Unless required by applicable law or agreed to in writing, software
# distributed under the License is distributed on an "AS IS" BASIS,
# WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
# See the License for the specific language governing permissions and
# limitations under the License.

"""Check the published Antora site without contacting any external service."""

import argparse
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids = Counter()
        self.headings = []
        self.links = []
        self.assets = []
        self.examples = []
        self.in_pre = False
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if attrs.get("id"):
            self.ids[attrs["id"]] += 1
        if tag in {"h1", "h2", "h3", "h4", "h5", "h6"}:
            self.headings.append(int(tag[1]))
        if tag == "a" and attrs.get("href"):
            self.links.append(attrs["href"])
        if tag in {"img", "iframe", "script"} and attrs.get("src"):
            self.assets.append(attrs["src"])
        if tag == "link" and attrs.get("rel") == "stylesheet":
            self.assets.append(attrs["href"])
        if tag == "pre":
            self.in_pre = True
            self.examples.append("")

    def handle_data(self, data):
        if self.in_pre:
            self.examples[-1] += data

    def handle_endtag(self, tag):
        if tag == "pre":
            self.in_pre = False


def check_site(root, before):
    if before and not (before / "_/index.html").is_file():
        raise SystemExit(f"Baseline does not contain a published website at {before}")
    errors = []

    def check(condition, message):
        if not condition:
            errors.append(message)

    sources = Path(__file__).resolve().parents[1] / "source/modules/ROOT/pages"
    pages = {}
    for source in sorted(sources.rglob("*.adoc")):
        name = source.relative_to(sources).with_suffix(".html").as_posix()
        path = root / "_" / name
        if not path.is_file():
            errors.append(f"Missing project page {name}")
            continue
        page = pages[name] = Page(path)
        check(page.headings.count(1) == 1, f"{name} needs exactly one primary heading")
        check(all(b <= a + 1 for a, b in zip([0] + page.headings, page.headings)),
              f"{name} skips a heading level")
        for key, count in page.ids.items():
            check(count == 1, f"Duplicate ID {name}#{key}")
        check(page.ids["main"] == 1, f"{name} has no unique skip target")
        check(page.ids["site-script"] == 1, f"{name} does not load the site script once")
        for asset in page.assets:
            url = urlsplit(urljoin("/_/" + name, asset))
            if url.scheme == "data":
                continue
            check(not url.netloc and (root / url.path.lstrip("/")).is_file(),
                  f"{name} has an external or missing asset {asset}")

    for name, keys in [("quickstart.html", [f"step-{i}" for i in range(1, 9)]),
                       ("download.html", ["releases", "drivers", "verify", "source"]),
                       ("community.html", ["reporting-bugs", "discussions", "how-to-contribute"])]:
        for key in keys:
            check(name in pages and pages[name].ids[key] == 1, f"Missing or duplicate {name}#{key}")

    for name, page in pages.items():
        for link in page.links:
            target = urlsplit(urljoin("/_/" + name, link))
            if target.scheme or target.netloc or not target.path.startswith("/_/"):
                continue
            path = unquote(target.path[3:])
            if not path.endswith(".html"):
                continue
            check(path in pages, f"{name} links to missing page {path}")
            if path in pages and target.fragment:
                anchor = unquote(target.fragment)
                check(anchor in pages[path].ids, f"{name} links to missing anchor {path}#{anchor}")

    if "sitemap.html" in pages:
        listed = {urljoin("/_/sitemap.html", href) for href in pages["sitemap.html"].links}
        for name in pages:
            check("/_/" + name in listed, f"Not linked from site map: {name}")

    check((root / "search-index.js").is_file(), "Missing Antora Lunr index")
    check(bool(pages), "No project pages to test")
    if before:
        # Include the manuals when both builds used the same local branches.
        for old in before.rglob("*.html"):
            name = old.relative_to(before)
            new = root / name
            if not new.is_file():
                errors.append(f"Missing published route {name}")
                continue
            original, candidate = Page(old), Page(new)
            check(not Counter(original.examples) - Counter(candidate.examples),
                  f"Missing or changed preformatted content in {name}")
            if name.as_posix() == "_/download.html":
                archives = {link for link in original.links if ".tar.gz" in link}
                for link in sorted(archives.difference(candidate.links)):
                    errors.append(f"Missing release or verification link {link}")

    if errors:
        raise SystemExit("\n".join(errors))
    print(f"Checked {len(pages)} project pages in {root}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("site", type=Path, help="published content directory")
    parser.add_argument("--before", type=Path, help="baseline content from the same source versions")
    args = parser.parse_args()
    check_site(args.site, args.before)
