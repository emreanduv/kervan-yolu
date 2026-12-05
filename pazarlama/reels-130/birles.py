import json,subprocess,os,sys
BAR=60/103.35*4;T0=0.14+16*BAR;D=0.3
meta=[(n,b,s) for n,b,s in json.load(open('meta.json'))];N=len(meta);L=sum(b for _,b,_ in meta)*BAR
TR=['fadewhite','slideleft','zoomin','smoothleft','wipeup','circleopen','slideup','fade']
def run(a):
    r=subprocess.run(['ffmpeg','-v','error','-y']+a);assert r.returncode==0,a
# 1) her çekim kendi dosyasına
segs=[]
for i,(n,b,src) in enumerate(meta):
    d=f'out-{src[0]}/{src[1]:02d}'
    ln=b*BAR+(D if i<N-1 else 0);f=f'seg{i:02d}.mp4'
    if not os.path.exists(f):
        run(['-framerate','30','-i',f'{d}/%04d.jpg','-vf',f'scale=1080:1920,format=yuv420p,trim=duration={ln:.4f}','-c:v','libx264','-crf','17','-preset','veryfast','-r','30',f+'.tmp.mp4']);os.rename(f+'.tmp.mp4',f)
    segs.append((f,ln))
# 2) geçişler ölçü başında
inp=[];fl=[];cur='0:v';C=segs[0][1]
for f,_ in segs: inp+=['-i',f]
for j in range(1,N):
    off=C-D;fl.append(f"[{cur}][{j}:v]xfade=transition={TR[(j-1)%len(TR)]}:duration={D}:offset={off:.4f}[x{j}]");cur=f'x{j}';C=C+segs[j][1]-D
fl.append(f"[{cur}]format=yuv420p[v]")
run(inp+['-filter_complex',';'.join(fl),'-map','[v]','-c:v','libx264','-crf','17','-preset','medium','-r','30','govde.tmp.mp4']);os.rename('govde.tmp.mp4','govde.mp4')
# 3) yazılar ve şarkı
cut=[0];[cut.append(cut[-1]+b*BAR) for _,b,_ in meta]
ovs=[]
for i,(n,b,_) in enumerate(meta):
    a,e=cut[i],cut[i+1]
    if n=='son': ovs.append(('son',a+BAR,L))
    else: ovs.append((n,a,e))
inp=['-i','govde.mp4','-ss',f'{T0:.4f}','-t',f'{L:.4f}','-i','/home/claude/emreanduv.github.io/muzik/don-bana-ey-ruzgar.m4a']
f=[]
for j,(n,a,b) in enumerate(ovs):
    inp+=['-loop','1','-t',f'{L:.4f}','-i',f'ov-{n}.png']
    fin='' if j==0 else f",fade=t=in:st={a+.05:.3f}:d=0.3:alpha=1"
    fo='' if n=='son' else f",fade=t=out:st={b-0.25:.3f}:d=0.25:alpha=1"
    f.append(f"[{2+j}:v]format=rgba{fin}{fo}[o{j}]")
cur='0:v'
for j in range(len(ovs)): f.append(f"[{cur}][o{j}]overlay=0:0:shortest=1[v{j}]");cur=f'v{j}'
f.append(f"[{cur}]format=yuv420p[vo]")
f.append(f"[1:a]afade=t=in:d=0.2,afade=t=out:st={L-2.2:.3f}:d=2.2,aresample=48000[ao]")
run(inp+['-filter_complex',';'.join(f),'-map','[vo]','-map','[ao]','-t',f'{L:.4f}','-c:v','libx264','-crf','19','-preset','medium','-profile:v','high','-r','30','-c:a','aac','-b:a','192k','-movflags','+faststart','reels.tmp.mp4'])
os.rename('reels.tmp.mp4','Kervan-Yolu-Yakinda-Yeni-Guncelleme.mp4');print('ok',L)
