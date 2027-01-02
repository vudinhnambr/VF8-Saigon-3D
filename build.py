from pathlib import Path
import re
s=Path('index.html').read_text()
s=re.sub(r'\.(js|css)\?v=[\w-]+"',r'.\1"',s)
s=s.replace('<link rel="stylesheet" href="ui.css">','<style>'+Path('ui.css').read_text()+'</style>')
for k in ('three','vf8','map','details','game','voice','systems','boarding','breaks','ui'):
 s=s.replace(f'<script src="{k}.js"></script>','<script>\n'+Path(k+'.js').read_text()+'\n</script>')
Path('VF8-Saigon-3D.html').write_text(s+'<!--\n'+Path('LICENSE').read_text()+'-->')
