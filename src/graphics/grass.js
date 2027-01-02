/* ---------- the pitch: how the turf looks, the shade on it and what the light does. Three parts of G3FS, in this order ---------- */
const GRASS_SURFACE=` vec2 wp=vW.xz,wx=dFdx(wp),wy=dFdy(wp);
 // Fade detail smaller than a pixel as the camera pulls back. What has faded out completely is not worked out at all:
 // from the match camera that is most of it. (Where a texture with smaller sizes is read the question has to be the same for the whole picture: uFine.)
 float footprint=max(length(wx),length(wy)),n1=.5,n2=vn(wp*.9),n4=.5;
 if(23.*footprint<1.)n4=mix(vf(wp*23.),.5,smoothstep(.35,1.,23.*footprint));
 if(6.3*footprint<1.)n1=mix(vn(wp*6.3),.5,smoothstep(.35,1.,6.3*footprint));
 /* the paint was sprayed on blades that lean every way: near the lens its edge wanders a couple of centimetres with them and is soft, not cut with a knife */
 {float near=(1.-smoothstep(.006,.024,footprint))*(1.-uSnow);vec2 u=vU*uUVT.xy+uUVT.zw,m=uUVT.xy/vec2(88.,125.);
  if(uFine<.024){vec2 j=(texture(uDet,wp*vec2(.55,.85)+.3,-.8).rg/uDetM.rg-1.+vec2(n4-.5,.5-n4)*.7)*.075*m*near,k=.022*m;
  base=mix(base,pow((texture(uTex,u+j+k).rgb+texture(uTex,u+j*.6-k).rgb)*.5,vec3(2.2)),near);}}
 /* lines are white paint: how much of this pixel is line, also when it is far away and thinner than a pixel. A packed picture keeps one tint for
    several points in a row, so the green next to a line is taken out of it here */
 float ln=smoothstep(.10,.55,min(base.r,base.b));base=mix(base,vec3(dot(base,vec3(.24,.62,.14)))*vec3(.985,1.02,.95),ln);
 float grass=smoothstep(.56,.8,base.g/(base.r+base.b+.05));
 /* measured on film of a real pitch: the light passes are pale, almost grey-green, the dark ones deep and saturated, and there is little blue in either */
 {float l=dot(base,vec3(.3,.55,.15)),mid=(uCut.x+uCut.y)*.5,cut=smoothstep(-.1,1.1,(l-uCut.x)/max(uCut.y-uCut.x,.001));
  vec3 gc=mix(vec3(.243,.418,.080),vec3(.272,.436,.120),cut)*mid*mix(.94,1.13,cut);/* a line thinner than a pixel, and the soft edge of a thick one, is lighter than the grass */gc*=max(1.,l/(uCut.y*1.15));gc=mix(gc,gc*vec3(.90,1.,1.22),max(uNight,uWet)*.6);/* a low, red sun warms the pitch but does not turn it brown */gc*=mix(vec3(1),vec3(.95,1.17,1.45),smoothstep(1.15,1.4,uSunC.r/uSunC.g));
  base=mix(base,gc*mix(vec3(1),base/max(l,.001)*vec3(1.75,.62,1.75),.18),grass);}
 /* real turf is cut to 2.5 cm: from the stand it is a fine, even grain, and single blades only show up close. So the
    blades keep their true size and blur together with distance; what is left is soft, uneven tone over metres */
 vec3 d1=texture(uDet,wp*vec2(.55,1.15)).rgb/uDetM,d3=texture(uDet,mat2(.86,-.51,.51,.86)*wp*vec2(.95,1.7)+vec2(.13,.71)).rgb/uDetM;
 float bl=dot(d1,vec3(.33))-1.,b3=dot(d3,vec3(.33))-1.;
 float closeDetail=1.-smoothstep(.006,.045,footprint);
 /* from the stand the cut is almost even: a percent or two of grain. Only near the lens do the blades stand out */
 float tuft=clamp(1.+(bl*.62+b3*.70)*mix(.5,1.,closeDetail),.46,1.56);
 /* the same blades as slopes, turned the way each layer lies. There is nothing wider than the blades in it: a pitch is rolled flat, and any wider relief looks like creased leather in a low sun */
 vec2 lean=vec2(0.);if(uFine<.045){const mat2 tw=mat2(.86,-.51,.51,.86);const vec2 a=vec2(.55,1.15),b=vec2(.95,1.7);
  lean=((texture(uNrm,wp*a).rg-.502)*vec2(.7,1.)+(texture(uNrm,tw*wp*b+vec2(.13,.71)).rg-.502)*tw)*closeDetail;}
 /* finer than the blades: the grain that is only there close to the lens */
 if(footprint<.018)tuft*=1.+(vf(wp*61.)-.5)*(1.-smoothstep(.004,.018,footprint))*.18;
 vec3 det=tuft*mix(vec3(1),d1*.5+d3*.5,.35*closeDetail+.1);
 float pv=vn(wp*.13)*.6+vn(mat2(.8,-.6,.6,.8)*wp*.41+9.)*.4,pw=vn(mat2(.6,-.8,.8,.6)*wp*.07+4.)*.55+vn(wp*.23+17.)*.3+vn(wp*1.7+3.)*.15;
 float worn=0.;vec3 tint=mix(vec3(1.025,1.,.95),vec3(.98,1.,1.01),smoothstep(.2,.8,pv))*(.975+.05*smoothstep(.15,.85,pw));
 /* what the mower leaves along each pass: short, broken streaks, most of them across the stripes from the cut before, and the joints between its runs */
 {float far=1.-smoothstep(.05,.22,footprint);float run=0.;if(far>0.)run=((vn(vec2(wp.x*5.1,wp.y*.42))-.5)*.075+(vn(vec2(wp.x*2.3+9.,wp.y*.21))-.5)*.06+(vn(vec2(wp.x*.55,wp.y*5.3))-.5)*.04)*far;tint*=1.+run+(vn(vec2(wp.x*.10,wp.y*1.9+7.))-.5)*.04+(vn(wp*1.35+13.)-.5)*.045;
  /* an older cut the other way still shows through */tint*=1.+.022*sin(wp.x*1.142+.6)*smoothstep(.3,.6,pw);
  /* studs and slides: small dark nicks and a few pale ones, thinly spread */
  if(footprint<.12&&uSnow<1.){float s=vn(mat2(.8,-.6,.6,.8)*wp*vec2(3.1,5.2)+40.)*.62+vn(mat2(.6,.8,-.8,.6)*wp*vec2(6.7,4.1)+11.)*.38;s=mix(s,.5,smoothstep(.03,.12,footprint));float busy=.55+.9*smoothstep(.45,.7,vn(wp*.19+23.));
  tint*=1.-.15*busy*(.5+.5*uWorn)*smoothstep(.70,.86,s)*(1.-uSnow);tint*=1.+vec3(.09,.06,.05)*busy*smoothstep(.30,.17,s)*(1.-uSnow);}}
 /* tired turf: drier and thinner where most of the running is done */
 {vec2 q=(wp-vec2(34.,52.5))*vec2(.045,.02);float w=exp(-dot(q,q))*smoothstep(.42,.78,vn(wp*.55+31.)*.6+vn(wp*1.9)*.4);tint*=mix(vec3(1),vec3(1.06,1.,.93),w*.5);
  /* most of all in the goalmouths, on the spots and in the middle, and more of it the longer the match goes on */
  vec2 g=vec2(wp.x-34.,min(wp.y,105.-wp.y)),c=wp-vec2(34.,52.5);float m=exp(-dot(g*vec2(.30,.42)-vec2(0.,.8),g*vec2(.30,.42)-vec2(0.,.8)))+.85*exp(-dot(g-vec2(0.,11.),g-vec2(0.,11.))*.55)+.62*exp(-dot(c,c)*.085)+.35*exp(-dot(g*vec2(.12,.30)-vec2(0.,4.6),g*vec2(.12,.30)-vec2(0.,4.6)));
  /* where they turn and jump: the edge of the area and the way out to the corners of the six-yard box */
  m+=.26*exp(-dot(g*vec2(.10,.34)-vec2(0.,5.6),g*vec2(.10,.34)-vec2(0.,5.6)))+.22*exp(-pow(abs(g.x)*.42-3.8,2.)-pow(g.y*.30-1.5,2.));
  // Broken wear around the restart arc, softened toward the edges.
  m+=.17*(1.-smoothstep(.15,1.65,abs(length(c)-9.15)))*smoothstep(.28,.65,pv);
  /* far from all of those no soil shows: nothing to work out */if(m>.003&&uSnow<1.){float k=vn(wp*2.3+5.)*.5+vn(wp*5.9)*.3+vn(wp*.8)*.2;worn=smoothstep(.40,.72,k*(.55+.45*uWorn)+m*.34*uWorn-.06)*min(m,1.)*uWorn*(1.-uSnow);
  /* it goes in flecks: bare spots with green left between them */float fl=1.-smoothstep(.02,.09,footprint),q2=.62;if(fl>0.&&worn>0.)q2=mix(.62,smoothstep(.30,.66,vn(wp*7.7+3.)*.6+vf(wp*17.)*.4),fl);worn*=q2;}}
 if(uCare.w>.5){
   // All noise samples are already filtered by the original turf shader.
   float dry=smoothstep(.35,.76,.53*pw+.32*pv+.15*n2);
   float stress=(.42+uCare.y)*uField.x*(1.-uWet*.8)*(1.-uSnow);
   tint*=mix(vec3(1.),vec3(1.63,.93,.78),stress*dry);
   tint*=mix(vec3(1.),vec3(.76,.97,1.08),.86-.48*uField.x);
   float thin=uCare.x*dry*(.36+.64*n1);
   worn=clamp(worn*(1.+.69*uField.y)+thin*.17,0.,1.);
   float chalk=uField.w*smoothstep(.31,.77,n2*.39+n1*.37+pv*.24);
   base*=1.-ln*chalk*.68*(1.-uSnow);
 }
 /* the paint sits on the blades, not on the soil: the gaps between them stay green and dark, the edge follows the tufts, and it is thinner where they have run */
 {float edge=4.*ln*(1.-ln),gap=smoothstep(.12,-.22,bl*.6+b3*.8)*closeDetail;ln=clamp(ln+edge*((bl*.9+b3*1.1)*closeDetail+(n4-.5)*.35-.06),0.,1.);
  base=mix(base,mix(base,vec3(.085,.17,.055),.62),(1.-uSnow)*ln*clamp(gap*.95+.10+.28*worn+.05*(1.-closeDetail),0.,.85));}
 // Reuse filtered blade detail so paint stays continuous in wide shots.
 base*=1.-ln*(1.-uSnow)*(.045+.20*closeDetail*smoothstep(.43,.87,n1*.6+n4*.4)+.13*worn);
 base=mix(base,base*det*tint*vec3(.94,.97,.94)*(.975+.05*n2),grass);base=mix(base,vec3(.108,.098,.036)*(.7+.5*tuft),worn*.62*grass*(uCare.w>.5?min(1.,uField.y*3.):1.));
 if(uCare.w>.5){
  vec3 soil=mix(vec3(.185,.118,.053),vec3(.045,.032,.018),uField.z);
  base=mix(base,soil*(.56+.44*tuft),grass*worn*uField.y*(1.-uSnow));
 }
 /* the lines are grass too, only painted */float turf=max(grass,ln*.7)*(1.-uSnow*.7);N=normalize(N+vec3(lean.x,0.,lean.y)*1.2*turf*(1.-uWet*.35)+vec3(n4-.5,0.,n1-.5)*.03*turf*closeDetail);
 /* how shiny: dewy and soft in places, dry and dull in others, dull where it is worn. It goes over metres and is broken up by the tufts */
 float rough=clamp(.52+(pw-.5)*.9-(pv-.5)*.55+(n2-.5)*.25+.4*worn-(tuft-1.)*.35*closeDetail,.12,1.);
 spec*=mix(1.,mix(1.9,.25,rough),grass);gl=mix(gl,mix(20.,5.,rough),grass);
 /* snow on a pitch in use: the grass is green, with a thin veil over it in a few wide, soft patches, and small scraps in them that only are seen from near. Nothing in between: patches of
    a metre or two with hard edges look like camouflage, and swim when the camera moves. What was cleared away lies outside the lines. uSnow: how much of it there is */
 if(uSnow>0.){vec2 q=mat2(.985,-.174,.174,.985)*wp,q2=mat2(.97,.24,-.24,.97)*wp;
  float near=1.-smoothstep(.006,.030,footprint),wide=vn(q*vec2(.040,.062)+9.)*.62+vn(q2*vec2(.10,.15)+3.)*.38,zone=smoothstep(.62-.22*uSnow,.92-.22*uSnow,wide),
   drawn=vn(q*vec2(.22,1.30)+21.)*.6+vn(q2*vec2(.50,2.70)+6.)*.4,grain=vn(q*vec2(5.1,7.3)+13.)*.55+vn(q2*vec2(13.,17.)+2.)*.45;
  float g0=mix(grain,.5,smoothstep(.03,.11,footprint));vec2 od=max(-wp,wp-vec2(68.,105.));float outer=smoothstep(.25,3.2,max(od.x,od.y)+(vn(q*vec2(.55,.8)+31.)-.5)*2.2+(vn(q2*vec2(2.1,2.9)+8.)-.5)*1.5+(g0-.5)*1.1);
  /* the grass underneath sleeps: a little duller, still green */float l=dot(base,vec3(.3,.59,.11));base=mix(base,vec3(l)*vec3(.98,.98,.50),.26)*(.80-.10*uSnow);
  /* the patches are drawn out and grainy, never a cloud */float veil=.015+.075*uSnow+zone*(.09+.13*uSnow)*(1.-.42*uNight)*(.45+smoothstep(.30,.72,drawn*.62+g0*.38)*.95)+(drawn-.5)*.10*uSnow;veil*=1.-ln;
  base=mix(base,vec3(.43,.465,.455)*(.78+.26*tuft),grass*clamp(veil,0.,.42));
  /* scraps between the blades */float scrap=near*smoothstep(.60,.74,grain*.72+zone*.22+(drawn-.5)*.20-(tuft-1.)*.10)*(.25+.75*zone);
  base=mix(base,vec3(.60,.64,.66),grass*scrap*(.24+.26*uSnow)*(1.-ln));
  base=mix(base,vec3(.56,.60,.64)*(.93+.07*tuft),grass*outer*(.52+.34*uSnow)*(1.-.30*near*smoothstep(.58,.40,grain)));
  base=mix(base,vec3(.70,.73,.75),clamp(ln*1.2,0.,1.)*.72);}
 /* wet grass is darker and deeper green; only the tips of the tufts catch the light, never a white sheet */
 base*=mix(vec3(1),vec3(.54,.65,.64),uWet*grass);spec+=uWet*grass*.10*smoothstep(1.05,1.5,tuft);gl=mix(gl,18.,uWet*grass);
 float ao=1.;{vec2 e=min(wp-vec2(-4.4,-4.5),vec2(72.4,109.5)-wp);float m=min(e.x,e.y);ao*=1.-.42*exp(-max(m,0.)*max(m,0.)*.55);ao*=1.-.1*exp(-max(m,0.)*.28);}`;
const GRASS_SHADE=` /* light bounces around in the shade of a stand: dim, never black */
 // Blue skylight remains under the roof. Direct light falls off at its edge.
 float shade=(1.-sh)*(1.-max(uNight,max(uWet,uSnow)));
 amb*=mix(vec3(1.),vec3(.76,.91,1.14),shade);
 sh=mix(mix(.22,.62,uWet),1.,sh);
 amb*=mix(.80,1.,uSnow);`;
const GRASS_LIGHT=` /* a wet pitch mirrors the grey sky and, further out, the lamps under the stand roofs as broken bands of light: strongest where water stands and at a low angle */
 if(uWet>0.){float up=max(V.y,.05),fz=1.-up;fz*=fz;fz*=fz;float pool=smoothstep(.46,.72,pw*.6+pv*.4),film=(.27+.89*pool)*(.55+.6*smoothstep(.75,1.45,tuft));
  vec2 hit=wp-V.xz/up*15.5;vec3 q=vec3(hit.y+10.,hit.x+10.,hit.x-78.);q*=q;float lamp=exp(-q.x*.022)+exp(-q.y*.022)+exp(-q.z*.022);
  col=mix(col,uFogC*1.15,uWet*film*min(.043+fz*.68,.43));col+=uSunC*lamp*film*(.023+fz*.16)*uWet*(.5+.5*sh);}
 /* four corner floodlights overlap in the middle of the pitch and thin out towards the edges */
 if(uNight>.5){vec2 q=(wp-vec2(34.,52.5))/vec2(46.,68.);float e=dot(q,q);float edge=smoothstep(.04,1.1,e);
  col*=mix(vec3(.84,.91,.98),vec3(.45,.55,.72),edge);
  col=mix(col,col*min(col*3.4,vec3(1.6)),.24*grass);}
 // Low-angle sheen of the cut and subtle spill from the touchlines.
 float rake=1.-clamp(V.y,0.,1.);
 float nap=(1.12-.85*rough)*(1.+dot(lean,normalize(V.xz+.0001))*2.2)*grass*(1.-uSnow)*rake*rake;
 col+=nap*(.018+.020*uWet)*uSky;
 col*=ao;
 /* the lit boards throw their colour on the grass in front of them, and a wet or dewy pitch shows them as long streaks */
 if(uBd.a>0.){vec4 d=vec4(wp.x+4.2,72.2-wp.x,wp.y+4.2,109.2-wp.y);vec4 g=(exp(-d*.62)+.28*exp(-d*.17))*step(0.,min(min(d.x,d.y),min(d.z,d.w)));float up=max(V.y,.05),lo=pow(1.-up,3.);col+=uBd.rgb*uBd.a*((base+.012)*(g.x+g.y+g.z+g.w)*2.7+(.028+.06*uWet)*lo*(g.x+g.y+g.z)*smoothstep(.7,1.35,tuft));}`;
