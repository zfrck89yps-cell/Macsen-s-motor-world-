"""Generate compact mono wash and vehicle effects with distinct acoustic textures."""
from pathlib import Path
import numpy as np
from scipy.signal import butter,sosfilt
from scipy.io.wavfile import write,read
root=Path(__file__).resolve().parents[1]/'sounds'
rng=np.random.default_rng(5137);sr=22050
def time(n):return np.arange(int(n*sr))/sr
def noise(n,lo,hi):
 return sosfilt(butter(3,[lo,hi],fs=sr,btype='bandpass',output='sos'),rng.normal(0,1,n))
def envelope(t,attack=.025,release=.08):
 return np.minimum(1,t/attack)*np.minimum(1,(t[-1]-t)/release)
def save(name,x,peak=.8):
 x=np.nan_to_num(x);x=x/max(1e-8,np.max(np.abs(x)))*peak
 write(root/(name+'.wav'),sr,(x*32767).astype(np.int16))
def loopfade(x):
 n=int(.035*sr);x[:n]*=np.linspace(0,1,n);x[-n:]*=np.linspace(1,0,n);return x
# RPM loops from the CC0 racing engine pack. Crossfade between recordings
# as the engine rises and falls. Source details are in README.md.
source=Path(__file__).resolve().parent/'audio-source'
loops=[]
for i in (1,2,3):
 rate,x=read(source/f'engine-{i}.wav')
 x=x.astype(float)/32768
 loops.append(np.interp(np.arange(round(len(x)*sr/rate))*rate/sr,np.arange(len(x)),x))
t=time(1.3);rev=np.sin(np.pi*t/t[-1])**1.15
phase=np.cumsum(.83+.34*rev)
voices=[]
for loop in loops:
 # Crossfade the loop boundary to avoid a click.
 overlap=int(sr*.025);period=len(loop)-overlap
 loop=loop.copy();loop[:overlap]=loop[:overlap]*np.linspace(0,1,overlap)+loop[-overlap:]*np.linspace(1,0,overlap)
 pos=phase%period
 voices.append(np.interp(pos,np.arange(period),loop[:period]))
level=rev*2
motor=sum(v*np.maximum(0,1-np.abs(level-i)) for i,v in enumerate(voices))
save('wash-engine',motor*envelope(t,.045,.15))
t=time(.8);loop=loops[0]
pos=(np.cumsum(.65+.45*np.exp(-t*4)))%len(loop)
ex=np.interp(pos,np.arange(len(loop)),loop)
ex=sosfilt(butter(2,[55,520],fs=sr,btype='bandpass',output='sos'),ex)
save('wash-exhaust',ex*envelope(t,.025,.25)*np.exp(-t*1.5))
rate,h=read(source/'horn.wav');h=h.astype(float)/32768
t=time(len(h)/rate)
h=np.interp(t*rate,np.arange(len(h)),h)
save('wash-horn',h*envelope(t,.025,.08))
t=time(1.6)
steam=noise(len(t),1100,8500)*(.78+.12*np.sin(2*np.pi*7*t)+.08*np.sin(2*np.pi*19*t))
save('wash-steam',steam*envelope(t,.055,.23))
t=time(1.2)
water=noise(len(t),350,6800)*(.7+.22*np.sin(2*np.pi*43*t))
water+=.13*noise(len(t),120,700)
save('wash-water',loopfade(water))
t=time(1.15)
brush=noise(len(t),750,5300)*(.22+.78*np.abs(np.sin(2*np.pi*6*t)))
brush+=.13*noise(len(t),100,500)*np.abs(np.sin(2*np.pi*6*t))
save('wash-brush',loopfade(brush))
t=time(1.15)
sponge=noise(len(t),180,1900)*(.15+.85*np.sin(2*np.pi*1.8*t)**2)
save('wash-sponge',loopfade(sponge))
t=time(1.15)
foam=noise(len(t),1700,7500)*(.1+.6*np.maximum(0,np.sin(2*np.pi*3*t)) )
for pos in rng.integers(100,len(t)-250,170):
 n=180;u=np.arange(n)/sr
 foam[pos:pos+n]+=.4*np.sin(2*np.pi*rng.uniform(900,2600)*u)*np.exp(-u*650)
save('wash-foam',loopfade(foam))
