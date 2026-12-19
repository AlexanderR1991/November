"""Originale, synthetische Filmmusik. Offline, keine Samples. 48 kHz, stereo."""
from pathlib import Path
import math
import sys
import wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

RATE = 48000
T = 58
rng = np.random.default_rng(10800)
track = np.zeros((RATE*T, 2))
tau = math.tau

def tone(note):
    return 440 * 2 ** ((note-69)/12)

def mix(start, sound, pan=0):
    a = int(start*RATE)
    n = min(len(track)-a, len(sound))
    if n > 0:
        track[a:a+n,0] += sound[:n]*math.sqrt(.5-.5*pan)
        track[a:a+n,1] += sound[:n]*math.sqrt(.5+.5*pan)

def pad(note,start,dur,gain,pan):
    t = np.arange(int(dur*RATE))/RATE
    env = np.sin(np.pi*t/dur)**1.28
    f = tone(note)
    p = tau*f*t + .105*np.sin(tau*.31*t+pan) + .038*np.sin(tau*2.7*t)
    stereo = .89 + .11*np.sin(t*1.6+pan)
    a = np.sin(p)+.21*np.sin(2*p+.6)+.075*np.sin(3*p+pan)
    b = np.sin(.997*p+.52)+.155*np.sin(2.003*p-.7)
    mix(start, a*env*gain*stereo,pan)
    mix(start, b*env*gain*.73,-pan)

def bell(note,start,gain,pan,dur=6):
    t = np.arange(int(dur*RATE))/RATE
    f=tone(note)
    out = sum(a*np.sin(tau*f*r*t)*np.exp(-t*(.86+.25*r))
              for a,r in [(1,1),(.38,2.001),(.20,3.012),(.087,4.07),(.053,5.301)])
    mix(start, out*gain*(1-np.exp(-68*t))*np.minimum(1, (dur-t)*3),pan)

def air(when,dur,low,high,gain,pan):
    t=np.arange(int(dur*RATE))/RATE
    y=sosfilt(butter(2,[low,high],btype='bandpass',fs=RATE,output='sos'),rng.normal(size=len(t)))
    mix(when, gain*y/np.std(y)*np.sin(np.pi*t/dur)**2,pan)

# Eine schwebende None, dann drei verschiedene Klangfarben des gleichen Motivs.
for start,bass,notes in [
    (0,38,[45,52,53,60]),(3.2,31,[43,50,53,57]),(10.75,34,[46,53,57,62]),
    (18.6,29,[41,48,55,60]),(26.65,33,[45,52,55,60]),
    (34.6,34,[46,53,60,65]),(42.65,36,[43,50,55,62]),(50.5,38,[45,52,57,62])]:
    dur=8 if not start else 11
    pad(bass,start,dur,.100,.1)
    for i,note in enumerate(notes):
        pad(note,start+.24*i,dur-.12*i,[.045,.032,.024,.016][i],(-1)**i*(.25+i*.12))
for t in [5,21,37,53]:
    air(t-2.8,4,270,1150,.008,-.53)
    air(t-2.5,3.8,520,1800,.004,.58)
    tt=np.arange(3*RATE)/RATE
    mix(t,np.sin(tau*(49*tt-6*tt**2/3))*np.exp(-tt*1.75)*(1-np.exp(-tt*14))*.15)
for i,note in enumerate([69,67,65,69,72,69,64,67,65,69,74,72,69]):
    start=5.1+i*4
    bell(note,start,.065 if i%4==0 else .045,(-1)**i*.4)
    if i%4==2:
        bell(note-5,start+1.6,.03,.18)
for t in (1.3,1.94,2.58):
    bell(74,t,.021,.34)
for i in range(24):
    start=5+2*i
    air(start,.103,1540,4090,.005,(-1)**i*.53)
    bell([38,45,41,43][i//8], start,.028,0,1.55)
for i in range(2):
    t=np.arange(3*RATE)/RATE
    impulse=rng.normal(size=len(t))*np.exp(-2.2*t)*(1-np.exp(-30*t))
    impulse/=np.linalg.norm(impulse)
    wet=fftconvolve(track[:,i],impulse)[:len(track)]
    track[:,i]+=.34*wet
track=sosfilt(butter(2,31,'highpass',fs=RATE,output='sos'),track,axis=0)
track[-3*RATE:] *= np.cos(np.linspace(0,np.pi/2,3*RATE))[:,None]**2
track *= .76/np.max(np.abs(track))
target=Path(sys.argv[1] if len(sys.argv)>1 else 'November.wav')
with target.open('xb') as f, wave.open(f,'wb') as out:
    out.setparams((2,2,RATE,len(track),'NONE','not compressed'))
    out.writeframes((track*32767).astype('<i2').tobytes())
