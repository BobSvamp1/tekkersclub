/* ---------- the pitch: how the turf looks, the shade on it and what the light does. Three parts of G3FS, in this order ---------- */
const GRASS_SURFACE=` vec2 wp=vW.xz;float n1=vn(wp*6.3),n2=vn(wp*.9),n4=vn(wp*23.);
 // Fade detail smaller than a pixel as the camera pulls back.
 float footprint=max(length(dFdx(wp)),length(dFdy(wp)));
 n4=mix(n4,.5,smoothstep(.35,1.,23.*footprint));
 n1=mix(n1,.5,smoothstep(.35,1.,6.3*footprint));
 /* the paint was sprayed on blades that lean every way: near the lens its edge wanders a couple of centimetres with them and is soft, not cut with a knife */
 {float near=(1.-smoothstep(.012,.07,footprint))*(1.-uSnow);vec2 u=vU*uUVT.xy+uUVT.zw,m=uUVT.xy/vec2(88.,125.);
  vec2 j=(texture(uDet,wp*vec2(.55,.85)+.3,-.8).rg/uDetM.rg-1.+vec2(n4-.5,.5-n4)*.7)*.075*m*near,k=.022*m;
  base=mix(base,pow((texture(uTex,u+j+k).rgb+texture(uTex,u+j*.6-k).rgb)*.5,vec3(2.2)),near);}
 /* lines are white paint: how much of this pixel is line, also when it is far away and thinner than a pixel. A packed picture keeps one tint for
    several points in a row, so the green next to a line is taken out of it here */
 float ln=smoothstep(.12,.36,min(base.r,base.b));base=mix(base,vec3(dot(base,vec3(.24,.62,.14)))*vec3(.985,1.02,.95),ln);
 float grass=smoothstep(.56,.8,base.g/(base.r+base.b+.05));
 {float l=dot(base,vec3(.3,.55,.15));// Keep the club's turf hue in the cut. Lift blue in cool weather.
  vec3 gc=vec3(l)*mix(vec3(.198,.407,.132),vec3(.194,.382,.121),max(uNight,uWet));
  base=mix(base,mix(gc,base*vec3(.66,.43,.42),.25),grass);}
 /* real turf is cut to 2.5 cm: from the stand it is a fine, even grain, and single blades only show up close. So the
    blades keep their true size and blur together with distance; what is left is soft, uneven tone over metres */
 vec3 d1=texture(uDet,wp*vec2(.20,.62),-.6).rgb/uDetM,d2=texture(uDet,mat2(.8,-.6,.6,.8)*wp*.085+.37).rgb/uDetM,d3=texture(uDet,mat2(.6,-.8,.8,.6)*wp*vec2(.62,1.5)+vec2(.13,.71),-.6).rgb/uDetM;
 float bl=dot(d1,vec3(.33))-1.,b2=dot(d2,vec3(.33))-1.,b3=dot(d3,vec3(.33))-1.;
 float closeDetail=1.-smoothstep(.014,.11,footprint);
 float tuft=clamp(1.+(bl*.72+b3*.80)*mix(.58,1.,closeDetail)+b2*.24,.46,1.56);
 /* the same blades as slopes, turned the way each layer lies. Far away they even out by themselves, and what is left there is the soft unevenness of the ground */
 vec2 s1=(texture(uNrm,wp*vec2(.20,.62),-.4).rg-.502)*vec2(.55,1.),s3=(texture(uNrm,mat2(.6,-.8,.8,.6)*wp*vec2(.62,1.5)+vec2(.13,.71),-.4).rg-.502)*mat2(.6,-.8,.8,.6),s2=texture(uNrm,wp*.047+.21,1.).rg-.502;
 vec2 lean=(s1*1.15+s3)*closeDetail+s2*.38;
 /* finer than the blades: the grain that is only there close to the lens */
 float grain=(vn(wp*61.)-.5)*(1.-smoothstep(.004,.018,footprint));tuft*=1.+grain*.22;
 vec3 det=tuft*mix(vec3(1),d1*.5+d3*.5,.35);
 float pv=vn(wp*.13)*.6+vn(mat2(.8,-.6,.6,.8)*wp*.41+9.)*.4,pw=vn(mat2(.6,-.8,.8,.6)*wp*.07+4.)*.55+vn(wp*.23+17.)*.3+vn(wp*1.7+3.)*.15;
 float worn=0.;vec3 tint=mix(vec3(1.03,1.,.94),vec3(.97,1.,1.02),smoothstep(.2,.8,pv))*(.96+.08*smoothstep(.15,.85,pw));
 /* the mower's rollers leave faint, broken lines along each pass */
 tint*=1.+.05*(vn(vec2(wp.x*.10,wp.y*3.1))-.5)*(1.-smoothstep(.1,.5,footprint));
 /* tired turf: drier and thinner where most of the running is done */
 {vec2 q=(wp-vec2(34.,52.5))*vec2(.045,.02);float w=exp(-dot(q,q))*smoothstep(.42,.78,vn(wp*.55+31.)*.6+vn(wp*1.9)*.4);tint*=mix(vec3(1),vec3(1.06,1.,.93),w*.5);
  /* most of all in the goalmouths, on the spots and in the middle, and more of it the longer the match goes on */
  vec2 g=vec2(wp.x-34.,min(wp.y,105.-wp.y)),c=wp-vec2(34.,52.5);float m=exp(-dot(g*vec2(.30,.42)-vec2(0.,.8),g*vec2(.30,.42)-vec2(0.,.8)))+.85*exp(-dot(g-vec2(0.,11.),g-vec2(0.,11.))*.55)+.62*exp(-dot(c,c)*.085)+.35*exp(-dot(g*vec2(.12,.30)-vec2(0.,4.6),g*vec2(.12,.30)-vec2(0.,4.6)));
  /* where they turn and jump: the edge of the area and the way out to the corners of the six-yard box */
  m+=.26*exp(-dot(g*vec2(.10,.34)-vec2(0.,5.6),g*vec2(.10,.34)-vec2(0.,5.6)))+.22*exp(-pow(abs(g.x)*.42-3.8,2.)-pow(g.y*.30-1.5,2.));
  // Broken wear around the restart arc, softened toward the edges.
  m+=.32*(1.-smoothstep(.15,1.65,abs(length(c)-9.15)))*smoothstep(.28,.65,pv);
  float k=vn(wp*2.3+5.)*.5+vn(wp*5.9)*.3+vn(wp*.8)*.2;worn=smoothstep(.40,.72,k*(.55+.45*uWorn)+m*.34*uWorn-.06)*min(m,1.)*uWorn*(1.-uSnow);}
 /* the paint sits on the blades, not on the soil: the gaps between them stay green and dark, the edge follows the tufts, and it is thinner where they have run */
 {float edge=4.*ln*(1.-ln),gap=smoothstep(.12,-.22,bl*.6+b3*.8)*closeDetail;ln=clamp(ln+edge*((bl*.9+b3*1.1)*closeDetail+(n4-.5)*.35-.06),0.,1.);
  base=mix(base,mix(base,vec3(.085,.17,.055),.62),(1.-uSnow)*ln*clamp(gap*.95+.10+.28*worn+.05*(1.-closeDetail),0.,.85));}
 // Reuse filtered blade detail so paint stays continuous in wide shots.
 base*=1.-ln*(1.-uSnow)*(.045+.20*closeDetail*smoothstep(.43,.87,n1*.6+n4*.4)+.13*worn);
 base=mix(base,base*det*tint*vec3(.94,.97,.94)*(.93+.14*n2),grass);base=mix(base,vec3(.085,.070,.030)*(.7+.5*tuft),worn*.62*grass);
 /* the lines are grass too, only painted */float turf=max(grass,ln*.7)*(1.-uSnow*.7);N=normalize(N+vec3(lean.x,0.,lean.y)*1.5*turf*(1.-uWet*.35)+vec3(n4-.5,0.,n1-.5)*.07*turf);
 /* how shiny: dewy and soft in places, dry and dull in others, dull where it is worn. It goes over metres and is broken up by the tufts */
 float rough=clamp(.52+(pw-.5)*.9-(pv-.5)*.55+(n2-.5)*.25+.4*worn-(tuft-1.)*.35*closeDetail,.12,1.);
 spec*=mix(1.,mix(1.9,.25,rough),grass);gl=mix(gl,mix(20.,5.,rough),grass);
 /* a pitch that has been cleared and snowed on again: a thin, even layer with the grass and the mowing stripes coming through it, broken up blade by blade
    and not in big clouds. What was cleared lies deep outside the lines, and it is trodden away where they play the most */
 if(uSnow>0.){float f=vn(mat2(.8,-.6,.6,.8)*wp*.21)*.30+vn(mat2(.6,-.8,.8,.6)*wp*.83+3.7)*.30+vn(mat2(.96,-.28,.28,.96)*wp*2.9+8.)*.25+mix(vn(wp*8.3+2.),.5,smoothstep(.35,1.,8.3*footprint))*.15;
  vec2 od=max(-wp,wp-vec2(68.,105.));float outer=smoothstep(.5,2.1,max(od.x,od.y)+(f-.5)*1.4);
  float wear=exp(-pow(length((wp-vec2(34.,52.5))*vec2(.055,.035)),2.))*.16+exp(-pow(length((wp-vec2(34.,4.))*.13),2.))*.30+exp(-pow(length((wp-vec2(34.,101.))*.13),2.))*.30;
  float cov=.50+(f-.5)*.95-wear-smoothstep(.88,1.35,tuft)*.42+(1.-smoothstep(.7,1.,tuft))*.14;cov=clamp(mix(cov,.97,outer),.10,.97);
  base=mix(base*1.05,vec3(.58,.635,.72)*(.88+.12*tuft)*(1.+.10*(f-.5)),uSnow*grass*cov);
  base=mix(base,vec3(.012,.085,.55),uSnow*clamp(ln*1.5,0.,1.));}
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
  col=mix(col,pow(uFogC,vec3(2.2))*1.15,uWet*film*min(.043+fz*.68,.43));col+=uSunC*lamp*film*(.023+fz*.16)*uWet*(.5+.5*sh);}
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
