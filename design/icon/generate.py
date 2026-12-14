import math, json
C=(548,566); R=300; A0,A1=215,-35; PROG=52; AW=64
def pt(a,r=R): a=math.radians(a); return (C[0]+r*math.cos(a), C[1]-r*math.sin(a))
def arc(a0,a1,r=R):
    (x0,y0),(x1,y1)=pt(a0,r),pt(a1,r); large=1 if (a0-a1)%360>180 else 0
    return f'M {x0:.1f} {y0:.1f} A {r} {r} 0 {large} 1 {x1:.1f} {y1:.1f}'
tip=pt(PROG,R-6); dx,dy=C[0]-tip[0],C[1]-tip[1]; L=math.hypot(dx,dy); ux,uy=dx/L,dy/L; nx,ny=-uy,ux
FAR=1300; WT,WB=26,500
def P(t,off): return (tip[0]+ux*FAR*t+nx*off, tip[1]+uy*FAR*t+ny*off)
W=lambda t: WT+(WB-WT)*t
road='M '+' L '.join(f'{x:.1f} {y:.1f}' for x,y in [P(0,WT/2),P(1,WB/2),P(1,-WB/2),P(0,-WT/2)])+' Z'
dashes=[]; t=0.06
while t<1:
    seg=0.03+0.075*t; t2=min(t+seg,1)
    q=[P(t,W(t)*.035),P(t2,W(t2)*.035),P(t2,-W(t2)*.035),P(t,-W(t)*.035)]
    dashes.append('M '+' L '.join(f'{x:.1f} {y:.1f}' for x,y in q)+' Z'); t=t2+seg*0.85
dash=' '.join(dashes)
GRAD='<linearGradient id="g" x1="0.2" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="#169A8D"/><stop offset="1" stop-color="#08423D"/></linearGradient>'
def glyph(fill='#FBBF24', track='rgba(255,255,255,.16)', roadc='#fff', lane='#F59E0B', cut=False):
    s=f'<path d="{arc(A0,A1)}" fill="none" stroke="{track}" stroke-width="{AW}" stroke-linecap="round"/>' if track else ''
    s+=f'<path d="{arc(A0,PROG)}" fill="none" stroke="{fill}" stroke-width="{AW}" stroke-linecap="round"/>'
    if cut:  # lane dashes punched out of the road (for single-colour/alpha layers)
        s+=f'<mask id="m"><rect x="-2000" y="-2000" width="6000" height="6000" fill="#fff"/><path d="{dash}" fill="#000"/></mask><path d="{road}" fill="{roadc}" mask="url(#m)"/>'
    else:
        s+=f'<path d="{road}" fill="{roadc}"/><path d="{dash}" fill="{lane}"/>'
    return s
def svg(inner, defs='', bg=None, scale=1.0):
    tr='' if scale==1 else f' transform="translate({512*(1-scale)} {512*(1-scale)}) scale({scale})"'
    b=f'<rect width="1024" height="1024" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024"><defs>{defs}</defs>{b}<g{tr}>{inner}</g></svg>'
A=0.6667  # Android: visible 72dp of the 108dp canvas
out={
 'icon':        svg(glyph(), GRAD, 'url(#g)'),
 # iOS 18 dark: transparent background, the system supplies the dark backdrop.
 'ios-dark':    svg(glyph(fill='#FBBF24', track='rgba(255,255,255,.14)', roadc='#E8F5F3', lane='#F59E0B')),
 # iOS 18 tinted: grayscale; the system applies the user's tint.
 'ios-tinted':  svg(glyph(fill='#FFFFFF', track='rgba(255,255,255,.22)', roadc='#BFBFBF', cut=True)),
 'adaptive-foreground': svg(glyph(), scale=A),
 'adaptive-background': svg('', GRAD, 'url(#g)'),
 'adaptive-monochrome': svg(glyph(fill='#fff', track='rgba(255,255,255,.35)', roadc='#fff', cut=True), scale=A),
}
for k,v in out.items(): open(f'{k}.svg','w').write(v)
# splash: the full icon as a rounded tile
open('splash-icon.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024"><defs>{GRAD}<clipPath id="r"><rect width="1024" height="1024" rx="230"/></clipPath></defs><g clip-path="url(#r)"><rect width="1024" height="1024" fill="url(#g)"/>{glyph()}</g></svg>')
