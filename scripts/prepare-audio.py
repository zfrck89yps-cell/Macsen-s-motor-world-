"""Generate gentle, original arcade sound effects at 22050 Hz."""
import numpy as np, wave
from pathlib import Path
out=Path(__file__).resolve().parents[1]/'sounds';out.mkdir(exist_ok=True)
sr=22050;rng=np.random.default_rng(49)
def save(name,x):
 x=np.clip(x,-1,1)
 with wave.open(str(out/(name+'.wav')),'wb') as f:
  f.setnchannels(1);f.setsampwidth(2);f.setframerate(sr);f.writeframes((x*30000).astype('<i2').tobytes())
def time(n):return np.arange(int(sr*n))/sr
def env(t):return np.minimum(1,t*60)*np.minimum(1,(t[-1]-t)*15)
def noise(t,n=12):
 x=rng.normal(0,1,len(t));return np.convolve(x,np.ones(n)/n,mode='same')
t=time(1);phase=2*np.pi*(52*t+.14*np.sin(2*np.pi*4*t))
save('engine',(.34*np.sin(phase)+.15*np.sin(2*phase)+.09*np.sin(3*phase))*.8)
t=time(.65);e=env(t)*np.exp(-t*2)
save('exhaust',(.8*noise(t,8)+.4*np.sin(2*np.pi*(105*t-55*t*t)))*e)
t=time(.55);e=env(t)*(0.65+.35*np.cos(2*np.pi*5*t))
save('horn',(.26*np.sin(2*np.pi*440*t)+.17*np.sin(2*np.pi*554*t)+.08*np.sin(2*np.pi*880*t))*e)
for name,n in [('water',1),('brush',1),('foam',1),('sponge',1),('wheel',.28),('sticker',.3),('jump',.55),('land',.3),('finish',1.1),('crush',.38)]:
 t=time(n);e=env(t)
 if name=='water':x=noise(t,3)*.8+noise(t,15)*.4
 elif name in ['brush','sponge','foam']:x=noise(t,10)*(.6+.4*np.sin(2*np.pi*9*t))
 elif name in ['wheel','sticker','jump','finish']:
  freq={'wheel':420,'sticker':660,'jump':330,'finish':523}[name]
  phase=2*np.pi*(freq*t+({'wheel':180,'sticker':320,'jump':700,'finish':100}[name])*t*t/2)
  x=(.35*np.sin(phase)+.12*np.sin(2*phase))*np.exp(-t*(2 if name=='finish' else 4))
 elif name=='land':x=(noise(t,9)*.55+.35*np.sin(2*np.pi*(85*t-40*t*t)))*np.exp(-t*10)
 else:x=noise(t,7)*np.exp(-t*7)
 save(name,x*e)

t=time(1.2);e=np.minimum(1,t*15)*np.minimum(1,(1.2-t)*9)
save('steam',noise(t,5)*e*(.8+.2*np.sin(2*np.pi*12*t)))
