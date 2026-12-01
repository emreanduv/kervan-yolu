import json,subprocess
B=json.load(open('beat.json'));BAR=B['P']*4;T0=171.85424287856267;L=47.966667
keys=['marmara','ege','sivas','trakya','canakkale','hatay','karadeniz','kapadokya']
ovs=[('kanca',0,BAR)]+[(k,(1+2*i)*BAR,(3+2*i)*BAR) for i,k in enumerate(keys)]+[('final',17*BAR,18*BAR),('son',18*BAR,L)]
inp=['-i','govde.mp4','-ss',str(T0),'-t',str(L),'-i','/home/claude/emreanduv.github.io/muzik/bu-yollar-bizim.m4a']
f=[]
for j,(n,a,b) in enumerate(ovs):
    inp+=['-loop','1','-t',str(L),'-i',f'ov-{n}.png']
    fin='' if j==0 else f",fade=t=in:st={a:.3f}:d=0.25:alpha=1"
    fo='' if n=='son' else f",fade=t=out:st={b-0.2:.3f}:d=0.2:alpha=1"
    f.append(f"[{2+j}:v]format=rgba{fin}{fo}[o{j}]")
cur='0:v'
for j in range(len(ovs)):
    f.append(f"[{cur}][o{j}]overlay=0:0:shortest=1[v{j}]");cur=f'v{j}'
f.append(f"[{cur}]format=yuv420p[vo]")
f.append(f"[1:a]afade=t=in:d=0.15,afade=t=out:st={L-1.6}:d=1.6,aresample=48000[ao]")
r=subprocess.run(['ffmpeg','-v','error','-y']+inp+['-filter_complex',';'.join(f),'-map','[vo]','-map','[ao]','-t',str(L),'-c:v','libx264','-crf','19','-preset','medium','-profile:v','high','-r','30','-c:a','aac','-b:a','192k','-movflags','+faststart','reels2.tmp.mp4'])
print(r.returncode)
