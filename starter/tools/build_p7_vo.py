import numpy as np, wave, json, re
SR=44100
def rd(p):
    w=wave.open(p); return np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
A=rd('n.wav')
segs=[
 (0.05, 0.18,0.77, "Here's the trick:"),
 (0.32, 1.04,3.17, "the poison was only on that one big mushroom,"),
 (0.26, 3.47,5.26, "the one the taster knew he'd never touch."),
 (0.46, 6.25,7.33, "And the doctor's feather?"),
 (0.40, 8.33,9.49, "Dipped in poison too."),
 (0.46, 10.46,11.04, "The taster,"),
 (0.16, 11.20,11.74, "the doctor,"),
 (0.17, 11.91,13.75, "and the emperor's wife were all in on it."),
 (0.50, 14.75,18.71, "So the man paid to taste every dish for the emperor served him his very last one."),
]
TAIL=1.5
def syl(w):
    w=re.sub(r'[^a-z]','',w.lower()); n=len(re.findall(r'[aeiouy]+',w))
    if w.endswith('e') and n>1 and not w.endswith('le'): n-=1
    return max(1,n)
out=[]; words=[]; t=0.0
for gap,s,e,txt in segs:
    t+=gap; base=t; pad=0.01
    clip=A[int((s-pad)*SR):int((e+pad)*SR)].copy()
    f=int(0.008*SR); clip[:f]*=np.linspace(0,1,f); clip[-f:]*=np.linspace(1,0,f)
    out.append((base-pad,clip))
    ws=txt.split(); tot=sum(syl(w)+0.4 for w in ws); u=s
    for w in ws:
        words.append(dict(w=w,t=round(base+(u-s),3),who='n')); u+=(e-s)*(syl(w)+0.4)/tot
    t=base+(e-s)
N=int((t+TAIL)*SR); mix=np.zeros(N,np.float32)
for st,c in out:
    i=int(st*SR); mix[i:i+len(c)]+=c[:N-i]
wv=wave.open('p7_vo_raw.wav','wb'); wv.setnchannels(1); wv.setsampwidth(2); wv.setframerate(SR); wv.writeframes((np.clip(mix,-1,1)*32767).astype(np.int16).tobytes()); wv.close()
json.dump(dict(dur=round(t+TAIL,3),words=words),open('p7_words.json','w'),indent=0)
print('dur',t+TAIL); print(' '.join(f"{i}:{x['w']}@{round(x['t']*30)}" for i,x in enumerate(words)))
