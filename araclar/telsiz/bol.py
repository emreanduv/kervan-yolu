#!/usr/bin/env python3
"""Telsiz kaydını (ElevenLabs, tek dosya, satırlar arası [long pause]) 13 parçaya böler,
telsiz süzgeci uygular ve www/ses/telsiz/<dil>_<ad>.mp3 olarak yazar.
Kullanım: bol.py <kayit.mp3> <tr|en> <cikis_klasoru> [squelch.wav] [--merkez]
--merkez: sevkiyat merkezi anonsları (11 parça, m_ önekli)"""
import re, subprocess, sys, os, tempfile
ADLAR = ['konvoy','viraj','darviraj','gecit','acik','yokus','inis','karsi','yagmur','hiz','santiye','teslim','gumruk']
MERKEZ = ['m_cikis','m_acil','m_yakit','m_tako','m_yagmur','m_hiz','m_buz','m_ruzgar','m_gecikme','m_santiye','m_teslim']
args=[a for a in sys.argv[1:] if not a.startswith('--')]
if '--merkez' in sys.argv: ADLAR = MERKEZ
src, dil, out = args[0], args[1], args[2]
sq = args[3] if len(args) > 3 else None
log = subprocess.run(['ffmpeg','-i',src,'-af','silencedetect=noise=-40dB:d=0.6','-f','null','-'],capture_output=True,text=True).stderr
st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]
en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
dur = float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',src],capture_output=True,text=True).stdout)
gaps = [(s,e) for s,e in zip(st,en) if s > 0.05 and e < dur-0.05]
if len(gaps) != len(ADLAR)-1: sys.exit(f'beklenen {len(ADLAR)-1} sessizlik, bulunan {len(gaps)}')
cuts = [0.0] + [ (s+e)/2 for s,e in gaps ] + [dur]
tmp = tempfile.mkdtemp()
filt = ('silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,'
        'highpass=f=350,lowpass=f=3300,acompressor=threshold=-18dB:ratio=4:attack=5:release=80,volume=1.6,aresample=44100')
for i, ad in enumerate(ADLAR):
    v = os.path.join(tmp, f'v_{ad}.wav')
    subprocess.run(['ffmpeg','-y','-v','error','-ss',str(cuts[i]),'-to',str(cuts[i+1]),'-i',src,'-ac','1','-af',filt,v],check=True)
    dst = os.path.join(out, f'{dil}_{ad}.mp3')
    if sq:
        subprocess.run(['ffmpeg','-y','-v','error','-i',sq,'-i',v,'-i',sq,'-filter_complex','[0][1][2]concat=n=3:v=0:a=1','-ar','32000','-ac','1','-b:a','56k',dst],check=True)
    else:
        subprocess.run(['ffmpeg','-y','-v','error','-i',v,'-ar','32000','-ac','1','-b:a','56k',dst],check=True)
    print(ad, round(cuts[i+1]-cuts[i],2))
