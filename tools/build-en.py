"""Run python3 tools/build-en.py after editing either Italian portfolio page."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
COPY = json.loads((ROOT / "tools/en.json").read_text(encoding="utf-8"))
MONTHS = dict(zip(
    "gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre".split(),
    "January February March April May June July August September October November December".split(),
))
LABELS = {
    "Project Manager e Digital Transformation Lead": "Project Manager and Digital Transformation Lead",
    "con esperienza in delivery digitale, software, prototipi IoT e AI generativa.": "with experience in digital delivery, software, IoT prototypes and generative AI.",
    "Portfolio di Giovanni Bindi: progetti digitali, software, prototipi IoT e sperimentazione con AI.": "Giovanni Bindi’s portfolio of digital projects, software, IoT prototypes and AI experiments.",
    "Aggiornato il ": "Updated ",
    "Messaggio dal sito da ": "Website message from ",
    "Nome: ": "Name: ",
    "Invio…": "Sending…",
    "Messaggio inviato. Ti rispondo il prima possibile.": "Message sent. I’ll get back to you as soon as I can.",
    "Invio automatico non disponibile. Ho aperto la tua app email.": "Automatic sending is unavailable. Please send your message using your email app.",
    "Server non raggiungibile. Ho aperto la tua app email.": "The server is unreachable. Please send your message using your email app.",
    "'Invia'": "'Send'",
    "'sezione'": "'section'",
    "'Chiudi'": "'Collapse'",
    "'Espandi'": "'Expand'",
    "Torna in cima": "Back to top",
    "'web app', 'prototipi AI', 'dashboard', 'automazioni', 'esperimenti IoT'":
        "'web apps', 'AI prototypes', 'dashboards', 'automations', 'IoT experiments'",
}


def translate(match):
    original = match[1] or match[2]
    key = " ".join(original.split())
    if key not in COPY:
        return match[0]
    return match[0].replace(original.strip(), COPY[key])


for folder in ("", "projects/"):
    page = (ROOT / folder / "index.html").read_text(encoding="utf-8")
    # Omit the archived sections hidden by the Italian stylesheet.
    page = re.sub(r'    <section [^>]*class="section legacy-section".*?</section>', '', page, flags=re.S)
    page = re.sub(r'(<hr class="divider">\s*)+(?=</main>)', '', page)
    page = re.sub(r'>([^<>]+)<|(?:aria-label|alt|placeholder|title|content)="([^"]+)"', translate, page)
    for source, target in LABELS.items():
        page = page.replace(source, target)
    for source, target in MONTHS.items():
        page = re.sub(rf'\b(\d{{2}}) {source} (\d{{2}})\b', rf'\1 {target} 20\2', page)

    page = page.replace('<html lang="it">', '<html lang="en">')
    page = page.replace("it_IT", "en_GB").replace("it-IT", "en-GB")
    site = "https://tongatron.org/"
    for attr in ('rel="canonical" href', 'property="og:url" content'):
        page = page.replace(f'{attr}="{site}{folder}"', f'{attr}="{site}en/{folder}"')
    page = page.replace('/#profile"', '/en/#profile"').replace(
        f'"@id": "{site}en/#profile",\n          "url": "{site}"',
        f'"@id": "{site}en/#profile",\n          "url": "{site}en/"')
    page = re.sub(r'(href|src)="(?!/|#|[a-z]+:)', r'\1="/', page)
    page = page.replace('href="/"', 'href="/en/"')
    page = page.replace(f'href="{site}" aria-label', 'href="/en/" aria-label')
    page = page.replace(f'<a href="{site}projects/"', '<a href="/en/projects/"')
    page = page.replace(f'class="btn btn-secondary" href="{site}projects/"', 'class="btn btn-secondary" href="/en/projects/"')
    page = page.replace(
        f'href="/en/{folder}" lang="en" hreflang="en" aria-label="English">EN',
        f'href="/{folder}" lang="it" hreflang="it" aria-label="Italiano">IT')
    output = ROOT / "en" / folder / "index.html"
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(page, encoding="utf-8")
