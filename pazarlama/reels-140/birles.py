# Kervan Yolu lansman reels: sahneler -> geçişler -> yazılar -> müzik + anlatım + oyun sesleri
import subprocess,os,sys
DIL=sys.argv[1] if len(sys.argv)>1 else 'tr'
P=0.510839;BAR=4*P;T0=46.3470;D=0.3
# (ad, ölçü, kaynak klasör, yazı)
SIRA=[('hook',2,'out-c/00'),('liman',2,'out-s/00'),('gemi',1,'out-s/01'),('otoyol',1,'out-c/01'),('koridor',2,'out-k/00'),
      ('gece',1,'out-c/03'),('yagmur',1,'out-c/04'),('lamba',1,'out-c/05'),('montaj',2,'out-s/02'),('santral',3,'out-s/03')]
N=len(SIRA);L=sum(b for _,b,_ in SIRA)*BAR
TR=['fadewhite','slideleft','zoomin','smoothleft','wipeup','slideup','circleopen','smoothright','fade']
def run(a):
    r=subprocess.run(['ffmpeg','-v','error','-y']+a);assert r.returncode==0,a
segs=[]
for i,(n,b,d) in enumerate(SIRA):
    ln=b*BAR+(D if i<N-1 else 0);f=f'seg-{n}.mp4'
    if not os.path.exists(f):
        run(['-framerate','30','-i',f'{d}/%04d.jpg','-vf',f'scale=1080:1920,format=yuv420p,trim=duration={ln:.4f}','-c:v','libx264','-crf','17','-preset','veryfast','-r','30',f+'.tmp.mp4']);os.rename(f+'.tmp.mp4',f)
    segs.append((f,ln))
if not os.path.exists('govde.mp4'):
    inp=[];fl=[];cur='0:v';C=segs[0][1]
    for f,_ in segs: inp+=['-i',f]
    for j in range(1,N):
        fl.append(f"[{cur}][{j}:v]xfade=transition={TR[(j-1)%len(TR)]}:duration={D}:offset={C-D:.4f}[x{j}]");cur=f'x{j}';C+=segs[j][1]-D
    fl.append(f"[{cur}]format=yuv420p[v]")
    run(inp+['-filter_complex',';'.join(fl),'-map','[v]','-c:v','libx264','-crf','17','-preset','medium','-r','30','govde.tmp.mp4']);os.rename('govde.tmp.mp4','govde.mp4')
cut=[0]
for _,b,_ in SIRA: cut.append(cut[-1]+b*BAR)
ovs=[]
for i,(n,b,_) in enumerate(SIRA):
    a,e=cut[i],cut[i+1]
    if n=='santral': ovs.append(('son',a+BAR*0.5,L))
    else: ovs.append((n,a,e))
SON=cut[-2]+BAR*0.5
VO={'tr':['vo1.mp3','vo2.mp3','vo3.mp3'],'en':['vo1-en.mp3','vo2-en.mp3','vo3-en.mp3']}[DIL]
VOT=[0.35,cut[1]+0.25,SON+0.45]
M='/home/claude/kervan-yolu/www/muzik/parca/kervan-donuyor.m4a';S='/home/claude/kervan-yolu/www/ses/'
inp=['-i','govde.mp4','-ss',f'{T0:.4f}','-t',f'{L:.4f}','-i',M]
for v in VO: inp+=['-i',v]
inp+=['-i',S+'fren2.m4a','-i',S+'para1.m4a']
k0=7  # 0 gövde, 1 müzik, 2-4 anlatım, 5-6 efekt
f=[]
for j,(n,a,b) in enumerate(ovs):
    inp+=['-loop','1','-t',f'{L:.4f}','-i',f'ov-{DIL}-{n}.png']
    fin='' if j==0 else f",fade=t=in:st={a+.05:.3f}:d=0.25:alpha=1"
    fo='' if n=='son' else f",fade=t=out:st={b-0.22:.3f}:d=0.22:alpha=1"
    f.append(f"[{k0+j}:v]format=rgba{fin}{fo}[o{j}]")
cur='0:v'
for j in range(len(ovs)): f.append(f"[{cur}][o{j}]overlay=0:0:shortest=1[v{j}]");cur=f'v{j}'
f.append(f"[{cur}]format=yuv420p[vo]")
for i in range(3): f.append(f"[{2+i}:a]aresample=48000,aformat=channel_layouts=stereo,volume=1.9,adelay={int(VOT[i]*1000)}|{int(VOT[i]*1000)},apad[n{i}]")
f.append("[n0][n1][n2]amix=inputs=3:normalize=0:duration=longest,atrim=0:%.3f,asplit=2[vk][vm]"%L)
f.append(f"[5:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.55,adelay={int((cut[1]-0.15)*1000)}|{int((cut[1]-0.15)*1000)},apad[s1]")
f.append(f"[6:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.6,adelay={int(SON*1000)}|{int(SON*1000)},apad[s2]")
f.append(f"[1:a]aresample=48000,aformat=channel_layouts=stereo,afade=t=in:d=0.15,afade=t=out:st={L-2.0:.3f}:d=2.0,volume=0.9[mz]")
f.append("[mz][vk]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350:makeup=1[md]")
f.append("[md][vm][s1][s2]amix=inputs=4:normalize=0:duration=first,alimiter=limit=0.95,atrim=0:%.3f[ao]"%L)
out=f'Kervan-Yolu-Lansman-{DIL.upper()}.mp4'
run(inp+['-filter_complex',';'.join(f),'-map','[vo]','-map','[ao]','-t',f'{L:.4f}','-c:v','libx264','-crf','18','-preset','medium','-profile:v','high','-r','30','-c:a','aac','-b:a','192k','-movflags','+faststart',out+'.tmp.mp4'])
os.rename(out+'.tmp.mp4',out);print('ok',round(L,2),out)
