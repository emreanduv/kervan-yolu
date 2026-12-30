from PIL import Image,ImageDraw,ImageFont,ImageFilter
import sys
W,H=1080,1920
F='/usr/share/fonts/opentype/inter/Inter-'
def f(w,s):return ImageFont.truetype(F+w+'.otf',s)
ADIM=["İlk sürüm: kutu tır","Gerçek ışık ve gölge","Yağmur ve ıslak yol","Gerçek haritalar, gerçek yükseklik",
 "Lamba, cam, kontur şeridi","Ufukta gerçek dağlar","Tır, sıfırdan 3B model","Gerçek fotoğraf dokusu",
 "Gerçek ağaçlar","Dorse, cıvatasına kadar","Bizim kasabalarımız","Parlama, ıslak yolda yansıma"]
TARIH=["21 Kasım","23 Kasım","24 Kasım","28 Kasım","5 Aralık","7 Aralık","11 Aralık","12 Aralık","12 Aralık","15 Aralık","16 Aralık","30 Aralık"]
ALTIN=(232,184,74);KOYU=(14,18,24)
def zemin():
  im=Image.new('RGB',(W,H),KOYU);d=ImageDraw.Draw(im)
  for y in range(H):
    t=y/H;c=tuple(int(KOYU[i]*(1-t)+(28,34,44)[i]*t) for i in range(3));d.line([(0,y),(W,y)],fill=c)
  return im
def ortala(d,y,txt,font,renk):
  w=d.textlength(txt,font=font);d.text(((W-w)/2,y),txt,font=font,fill=renk)
def kare(png,w=1000):
  a=Image.open(png).convert('RGB');h=int(a.height*w/a.width);a=a.resize((w,h),Image.LANCZOS);return a
def adim(n,png,out):
  im=zemin();d=ImageDraw.Draw(im)
  ortala(d,150,'KERVAN YOLU',f('Black',64),(240,240,236))
  ortala(d,236,'40 günde kutudan gerçeğe',f('Medium',36),(190,196,204))
  a=kare(png);y0=560
  # gölge + altın çerçeve
  g=Image.new('RGBA',(a.width+60,a.height+60),(0,0,0,0));ImageDraw.Draw(g).rectangle([30,30,a.width+30,a.height+30],fill=(0,0,0,170));g=g.filter(ImageFilter.GaussianBlur(18))
  im.paste(g,((W-a.width)//2-30,y0-20),g);d.rectangle([(W-a.width)//2-4,y0-4,(W+a.width)//2+3,y0+a.height+3],outline=ALTIN,width=4);im.paste(a,((W-a.width)//2,y0))
  yb=y0+a.height+70
  ortala(d,yb,f'{n}',f('Black',190),ALTIN)
  ortala(d,yb+215,ADIM[n-1],f('Bold',58),(245,245,240))
  ortala(d,yb+300,TARIH[n-1],f('Medium',38),(170,178,188))
  # ilerleme çubuğu
  x0,x1,yy=140,W-140,H-210;d.rounded_rectangle([x0,yy,x1,yy+10],5,fill=(52,60,72));d.rounded_rectangle([x0,yy,x0+(x1-x0)*n/12,yy+10],5,fill=ALTIN)
  ortala(d,H-150,'Bir Mr. Anduv! yapımıdır.',f('Medium',28),(150,158,168))
  im.save(out)
def son(eski,yeni,out):
  im=zemin();d=ImageDraw.Draw(im)
  ortala(d,120,'KUTUDAN GERÇEĞE',f('Black',70),(240,240,236))
  a=kare(eski,960);b=kare(yeni,960)
  d.text(((W-960)/2,250),'21 KASIM',font=f('Bold',34),fill=(170,178,188));im.paste(a,((W-960)//2,300))
  yb=300+a.height+60
  d.text(((W-960)/2,yb-50),'BUGÜN',font=f('Bold',34),fill=ALTIN);d.rectangle([(W-960)//2-4,yb-4,(W+960)//2+3,yb+b.height+3],outline=ALTIN,width=4);im.paste(b,((W-960)//2,yb))
  y=yb+b.height+110
  ortala(d,y,'Yorumlara TIR yaz,',f('Black',66),(245,245,240))
  ortala(d,y+90,'sıradaki adımı birlikte seçelim.',f('Bold',46),ALTIN)
  ortala(d,H-150,'Bir Mr. Anduv! yapımıdır.',f('Medium',28),(150,158,168))
  im.save(out)
if __name__=='__main__':
  if sys.argv[1]=='son': son(sys.argv[2],sys.argv[3],sys.argv[4])
  else: adim(int(sys.argv[1]),sys.argv[2],sys.argv[3])
