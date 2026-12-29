"""Wraps src/mNN.html fragments (title line, <style>, markup, <script>) with the shared head. usage: python3 build.py"""
import glob,os,re
H='''<!DOCTYPE html>
<html lang="es-BO">
<head>
<meta charset="utf-8">
<title>%s</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anybody:wdth,wght@50..150,100..900&family=Onest:wght@400..800&display=swap">
<link rel="stylesheet" href="kit.css">
%s
</head>
<body>
%s
<script src="js/data.js"></script><script src="js/kit.js"></script>
%s
</body>
</html>
'''
os.chdir(os.path.dirname(os.path.abspath(__file__)))
for f in sorted(glob.glob('src/m*.html')):
    s=open(f).read(); t,s=s.split('\n',1); st=re.search(r'<style>.*?</style>',s,re.S).group(0); s=s.replace(st,'').strip()
    i=s.index('<script'); open(os.path.basename(f),'w').write(H%('De Licor, '+t,st,s[:i].strip(),s[i:].strip()))
