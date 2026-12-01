# Builds board.png from real frames of the running prototype (frames/*.png).
from PIL import Image, ImageDraw, ImageFont
F='/usr/share/fonts/truetype/dejavu/DejaVuSans'
def font(sz,b=False): return ImageFont.truetype(F+('-Bold' if b else '')+'.ttf',sz)
W=1600; pad=40; bg='#060a1c'
o=lambda n: Image.open('frames/'+n+'.png').convert('RGB')
d1,d2,d3,p1,p2=o('desktop-auto-00'),o('desktop-play-03'),o('desktop-sky'),o('phone-auto-06'),o('phone-play-02')
st=o('desktop-still').crop((0,0,1440,690))
cw=(W-pad*3)//2; ch=cw*900//1440; ph=ch; pw=ph*390//844; sw=W-pad*2; sh_=sw*690//1440
H=150+ch+70+ch+70+sh_+60
b=Image.new('RGB',(W,H),bg); d=ImageDraw.Draw(b)
d.text((pad,30),'Showpiece 2 - Lamplighter: the projects section as a small playable pixel town',font=font(30,True),fill='#e8eefc')
d.text((pad,76),'Blip the lamplighter walks a looping night street built on the site grid. Three buildings are giant screens: the Roost (Wren), the Drive-in (NetTrailers), the Arena (Portfolio Rank).',font=font(16),fill='#8fa0c8')
d.text((pad,100),'Standing in front of one plays its real clip at full sharpness. It plays itself; any key, click or tap takes over. All frames below are from the prototype running live.',font=font(16),fill='#8fa0c8')
def put(img,x,y,w,h,cap):
    b.paste(img.resize((w,h),Image.LANCZOS),(x,y)); d.rectangle((x,y,x+w-1,y+h-1),outline='#2a3563'); d.text((x,y+h+10),cap,font=font(15),fill='#c9d4f0')
y=150
put(d1,pad,y,cw,ch,'1. At rest, desktop: the tour reaches the Roost and the Wren clip plays. Text and buttons are real.')
put(d2,pad*2+cw,y,cw,ch,'2. Mid-interaction: the visitor drives. Cells fly into the sky grid, lamps light, the wren rides along.')
y+=ch+70
put(d3,pad,y,cw,ch,'3. All 25 cells found: the sky grid spells N8 and stays lit.')
x=pad*2+cw
put(p1,x,y,pw,ph,''); put(p2,x+pw+30,y,pw,ph,'')
d.text((x+pw*2+60,y+10),'4. Phone, 390x844.',font=font(18,True),fill='#e8eefc')
for i,l in enumerate(['The screen fills the width; the world','runs beneath it. Tabs fast-travel, three','touch buttons drive, a tap walks Blip','to that spot. A vertical swipe over the','world scrolls the page as normal.']): d.text((x+pw*2+60,y+44+i*24),l,font=font(15),fill='#c9d4f0')
y+=ch+70
put(st,pad,y,sw,sh_,'5. Reduced motion (and no script): three still postcards from the same world, with the same text and buttons.')
b.save('board.png'); print(b.size)
