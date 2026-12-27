"""Update the static cast, crew, profile links and scripted answers. Python 3.9+."""
from pathlib import Path
import json
import re
import sys
from html import escape
from link_people import add_mentions, browser_script

ROOT = Path(__file__).resolve().parent
team = json.loads((ROOT / "team.json").read_text(encoding="utf-8"))
changed = []
check = "--check" in sys.argv

def update(file, data):
    if file.is_file() and file.read_text(encoding="utf-8") == data:
        return
    changed.append(file.relative_to(ROOT))
    if not check:
        file.write_text(data, encoding="utf-8")

# The offline chat cannot load external JS. Mirror the same Moscow clock everywhere.
clock = (ROOT / "neuro-night.js").read_text(encoding="utf-8")
update(ROOT / "app" / "neuro-night.js", clock)

for root in [ROOT, ROOT / "app"]:
    app = root != ROOT
    update(root / "people.js", browser_script(team))
    for i, language in enumerate(["ru", "en"]):
        prefix = "en-" if i else ""
        profiles = {**team["robots"], **team["people"]}
        people = {key: value[i] for key, value in profiles.items()}
        links, hrefs = {}, {}
        for key, name in people.items():
            filename = prefix + "creators-" + key + ".html"
            assert (root / filename).is_file(), filename
            href = filename if app else ("/en/" if i else "/") + "creators/" + key + "/"
            hrefs[key] = href
            links[key] = f'<a href="{href}">{escape(name)}</a>'
        home = root / ("en.html" if i else "index.html")
        data = home.read_text(encoding="utf-8")
        groups = iter(["cast", "crew"])
        # Keep links saved before these credits had a profile.
        anchors = {**team["credits"], **{k: team["people"][k] for k in team["creditAnchors"]}}
        def roster(match):
            rows = []
            section = next(groups)
            for label, value in team[section]:
                title = escape(label[i])
                if section == "cast":
                    for key, pair in team["robots"].items():
                        if pair[i] in label[i]:
                            title = f'<a href="{hrefs[key]}">{title}</a>'
                            break
                anchor = next((f' id="credit-{key}"' for key, names in anchors.items()
                               if names[i] in value[i] or "{"+key+"}" in value[i]), "")
                rows.append(f'<dt>{title}</dt><dd{anchor}>{escape(value[i]).format(**links)}</dd>')
            return '<dl class="roster">\n' + "\n".join(rows) + "\n</dl>"
        data, count = re.subn(r'<dl class="roster">.*?</dl>', roster, data, flags=re.S)
        assert count == 2
        update(home, add_mentions(data, team, i, app))
        for key in people:
            page = root / (prefix + "creators-" + key + ".html")
            data = page.read_text(encoding="utf-8")
            others = "".join(a for k, a in links.items() if k != key)
            data, count = re.subn(r'(<div class="group">\s*<a [^>]*>.*?</a>).*?</div>',
                                  lambda m: m[1]+others+"</div>", data, flags=re.S)
            assert count == 1, page
            update(page, add_mentions(data, team, i, app, current=key))
        for section in ("creators", "press", "terms", "privacy", "privacy-metrika",
                        "privacy-telegram", "consent", "show-*"):
            for page in root.glob(prefix + section + ".html"):
                data = page.read_text(encoding="utf-8")
                update(page, add_mentions(data, team, i, app))
        chat = root / ("simulator-en.html" if i else "simulator.html")
        data = chat.read_text(encoding="utf-8")
        if app:
            data, count = re.subn(r'<script data-app id="night-clock">.*?</script>',
                                  lambda _: '<script data-app id="night-clock">\n' +
                                  clock.replace("</", r"<\/") + '</script>', data, flags=re.S)
            assert count == 1, chat
            # The offline chat only permits inline scripts. Keep its CSP unchanged.
            data, count = re.subn(r'<script data-app id="people-links">.*?</script>',
                                  lambda _: '<script data-app id="people-links">\n' +
                                  browser_script(team).replace("</", r"<\/") + '</script>',
                                  data, flags=re.S)
            assert count == 1, chat
        for key, texts in team["replies"].items():
            answer = json.dumps(texts[i].format(**people), ensure_ascii=False)
            data, count = re.subn(r"(/\*credit:"+key+r"\*/ )[^;\n]+;",
                                  lambda m: m[1]+"return ['team',"+answer+"];", data)
            assert count == 1, (chat, key)
        update(chat, data)
if changed:
    print("Changed:", ", ".join(map(str, changed)))
    if check:
        sys.exit(1)
