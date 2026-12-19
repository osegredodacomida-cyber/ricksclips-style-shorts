import numpy as np, wave, json, re, os
SR=44100
def rd(p):
    w=wave.open(p); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768; return x
A=rd('n.wav')
HAVE_Q=os.path.exists('q.wav')
Q=rd('q.wav') if HAVE_Q else np.zeros(int(3.0*SR),np.float32)
QS,QE=(float(os.environ.get('QS',0.15)),float(os.environ.get('QE',2.75)))
QM=float(os.environ.get('QM',1.35))   # end of "Don't worry, Your Majesty!" inside the quote take
QM2=float(os.environ.get('QM2',1.55)) # start of "I'll make you..."
segs=[
 (0.05, A,0.16,1.46, [(0.16,1.46,"Then the doctor rushed in:")], 'n'),
 (0.30, Q,0.15,1.44, [(0.15,0.63,"\"Don't worry,"),(0.79,1.44,"Your Majesty!")], 'q'),
 (0.32, Q,2.38,3.47, [(2.38,3.47,"I'll make you throw it all up!\"")], 'q'),
 (0.40, A,2.41,4.58, [(2.41,4.58,"And he pushed a feather down the emperor's throat.")], 'n'),
]
TAIL=0.6
def syl(w):
    w=re.sub(r'[^a-z]','',w.lower()); n=len(re.findall(r'[aeiouy]+',w))
    if w.endswith('e') and n>1 and not w.endswith('le'): n-=1
    return max(1,n)
out=[]; words=[]; t=0.0
for gap,src,s,e,chunks,who in segs:
    t+=gap; base=t; pad=0.01
    clip=src[int((s-pad)*SR):int((e+pad)*SR)].copy()
    f=int(0.008*SR); clip[:f]*=np.linspace(0,1,f); clip[-f:]*=np.linspace(1,0,f)
    out.append((base-pad,clip))
    for cs,ce,txt in chunks:
        ws=txt.split(); tot=sum(syl(w)+0.4 for w in ws); u=cs
        for w in ws:
            d=(ce-cs)*(syl(w)+0.4)/tot
            words.append(dict(w=w,t=round(base+(u-s),3),who=who)); u+=d
    t=base+(e-s)
N=int((t+TAIL)*SR); mix=np.zeros(N,np.float32)
for st,c in out:
    i=int(st*SR); mix[i:i+len(c)]+=c[:N-i]
wv=wave.open('p6_vo_raw.wav','wb'); wv.setnchannels(1); wv.setsampwidth(2); wv.setframerate(SR); wv.writeframes((np.clip(mix,-1,1)*32767).astype(np.int16).tobytes()); wv.close()
json.dump(dict(dur=round(t+TAIL,3),words=words,quote=HAVE_Q),open('p6_words.json','w'),indent=0)
print('dur',t+TAIL,'quote',HAVE_Q); print(' '.join(f"{x['w']}@{round(x['t']*30)}" for x in words))
