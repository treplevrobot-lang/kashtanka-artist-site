"""Update the static cast, crew, profile links and scripted answers. Python 3.9+."""
from pathlib import Path
import json
import re
import sys
from html import escape

ROOT = Path(__file__).resolve().parent
team = json.loads((ROOT / "team.json").read_text(encoding="utf-8"))
changed = []
check = "--check" in sys.argv

def update(file, data):
    if file.read_text(encoding="utf-8") == data:
        return
    changed.append(file.relative_to(ROOT))
    if not check:
        file.write_text(data, encoding="utf-8")

for root in [ROOT, ROOT / "app"]:
    app = root != ROOT
    for i, language in enumerate(["ru", "en"]):
        prefix = "en-" if i else ""
        people = {key: value[i] for key, value in team["people"].items()}
        links = {}
        for key, name in people.items():
            filename = prefix + "creators-" + key + ".html"
            assert (root / filename).is_file(), filename
            href = filename if app else ("/en/" if i else "/") + "creators/" + key + "/"
            links[key] = f'<a href="{href}">{escape(name)}</a>'
        home = root / ("en.html" if i else "index.html")
        data = home.read_text(encoding="utf-8")
        groups = iter(["cast", "crew"])
        def roster(match):
            rows = [f'<dt>{escape(label[i])}</dt><dd>{escape(value[i]).format(**links)}</dd>'
                    for label, value in team[next(groups)]]
            return '<dl class="roster">\n' + "\n".join(rows) + "\n</dl>"
        data, count = re.subn(r'<dl class="roster">.*?</dl>', roster, data, flags=re.S)
        assert count == 2
        update(home, data)
        for key in people:
            page = root / (prefix + "creators-" + key + ".html")
            data = page.read_text(encoding="utf-8")
            others = "".join(a for k, a in links.items() if k != key)
            data, count = re.subn(r'(<div class="group">\s*<a [^>]*>.*?</a>).*?</div>',
                                  lambda m: m[1]+others+"</div>", data, flags=re.S)
            assert count == 1, page
            update(page, data)
        chat = root / ("simulator-en.html" if i else "simulator.html")
        data = chat.read_text(encoding="utf-8")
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
