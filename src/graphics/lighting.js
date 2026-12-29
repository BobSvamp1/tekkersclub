/* ---------- light, for every shader: the shade of the stands and the tone of the picture. Put into G3FS (materials) by name ---------- */
const LIGHT_SHADE=`/* no shadow map: is this point behind the edge of a stand roof, seen from the sun? */
float stand(vec3 p){float s=1.;vec2 k=uSun.y/max(abs(uSun.xz),vec2(.001)),e=vec2(uSun.x<0.?p.x+7.3:75.3-p.x,uSun.z<0.?p.z+7.3:99.);vec2 h=p.y+e*k-RFV;s*=smoothstep(-1.45,1.45,h.x)*smoothstep(-1.45,1.45,h.y);return s;}
float shad(){return stand(vW);}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}`;
