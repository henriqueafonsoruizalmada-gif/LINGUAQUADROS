from pathlib import Path
import base64
import sys

root = Path(__file__).resolve().parent / 'docs'
html = (root/'index.html').read_text()
css = (root/'style.css').read_text()
books = (root/'books.js').read_text().replace('export const books','const books')
app = (root/'app.js').read_text().split('\n',1)[1]
for name in [p.name for p in root.glob('*.webp')]:
    b64 = base64.b64encode((root/name).read_bytes()).decode()
    app = app.replace('"'+name+'"', 'URL.createObjectURL(new Blob([Uint8Array.from(atob("'+b64+'"), c=>c.charCodeAt(0))],{type:"image/webp"}))')
html = html.replace('<link rel="stylesheet" href="style.css" />','<style>'+css+'</style>')
html = html.replace('<script type="module" src="app.js"></script>','<script type="module">'+books+'\n'+app+'</script>')
Path(sys.argv[1]).write_text(html)
