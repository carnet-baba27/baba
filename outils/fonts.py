import re,base64,urllib.request
def embed(css):
    blocks=re.findall(r'/\* (latin|latin-ext) \*/\s*(@font-face \{.*?\})',css,re.S)
    urls=dict.fromkeys(re.search(r'url\((.*?)\)',b)[1] for _,b in blocks); out=[]
    for u in urls:
        d=base64.b64encode(urllib.request.urlopen(u).read()).decode()
        bs=[b for _,b in blocks if u in b]
        w=sorted(int(re.search(r'font-weight: (\d+)',b)[1]) for b in bs)
        b=re.sub(r'font-weight: \d+',f'font-weight: {w[0]} {w[-1]}' if w[0]!=w[-1] else f'font-weight: {w[0]}',bs[0])
        out.append(b.replace(u,'data:font/woff2;base64,'+d))
    return '<style>'+'\n'.join(out)+'</style>'
