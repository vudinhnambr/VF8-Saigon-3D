from pathlib import Path
s=Path('index.html').read_text()
for k in ('three','vf8','game'):
 s=s.replace(f'<script src="{k}.js"></script>','<script>\n'+Path(k+'.js').read_text()+'\n</script>')
Path('VF8-Saigon-3D.html').write_text(s+'<!--\n'+Path('LICENSE').read_text()+'-->')
