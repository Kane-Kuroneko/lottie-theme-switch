#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform vec2 uSize;
uniform float uTime;
uniform vec2 uMoon;
uniform vec3 uWest;
uniform vec3 uEast;
uniform vec4 uLight;
uniform vec4 uEclipse;
out vec4 color;

float sq(float v) { return v*v; }
float gauss(float distance, float radius) { return exp(-sq(distance/radius)); }

// LUNAR_SURFACE

float hash(vec2 p) {
   vec3 q = fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
   q += dot(q,q.yzx+33.33);
   return fract((q.x+q.y)*q.z);
}

float pinpoints(vec2 p) {
   vec2 cell = floor(p/31.);
   vec2 pos = fract(p/31.)-.5;
   vec2 jitter = vec2(hash(cell),hash(cell+15.))-.5;
   float intensity = hash(cell-27.);
   return gauss(length(pos-jitter*.92)*31.,.59+intensity*.65)*sq(intensity)*46.;
}

float star(vec2 p, float intensity) {
   float r = length(p);
   float point = 196.*gauss(r,1.58) + 57.*gauss(r,4.) + 19.*gauss(r,12.);
   float spikes = gauss(p.x,.53)*gauss(p.y,9.) + gauss(p.y,.53)*gauss(p.x,9.);
   return (point+spikes*intensity*95.)*intensity;
}

vec3 nightSky(vec2 p) {
   float amount = pinpoints(p) + pinpoints(p*.68+36.)*.36;
   amount += star(p-vec2(106.,625.),1.) + star(p-vec2(215.,574.),.72);
   amount += star(p-vec2(683.,74.),.78) + star(p-vec2(714.,176.),.8);
   amount += star(p-vec2(759.,557.),.56) + star(p-vec2(221.,152.),.39);
   amount += star(p-vec2(259.,74.),.35) + star(p-vec2(36.,559.),.57);
   amount += star(p-vec2(905.,56.),.68) + star(p-vec2(941.,472.),.55);
   return amount*vec3(.86,.91,1.1)*uEclipse.w;
}

// Signed distance to the channel wall. The two sides have different bevels.
vec3 porcelain(vec2 p,vec3 sky,float day,float solarDistance) {
   vec2 edge = vec2(p.x-clamp(p.x,330.,650.),p.y-355.5);
   float depth = 143.7-length(edge);
   vec2 n = edge/max(1.,length(edge));
   float top = clamp(-n.y-.86*n.x,0.,1.);
   float bottom = clamp(n.y+.63*n.x,0.,1.);
   float mask = smoothstep(-1.8,1.8,depth);
   float warmth = gauss(solarDistance,210.);
   float dark = (5.+3.*top*gauss(depth,19.))*mask;
   float lip = 5.*bottom*gauss(depth,7.);
   float recess = (5.+51.*top*gauss(depth-7.,12.)+3.*gauss(depth-8.,19.))*mask;
   float reflection = 16.*bottom*gauss(depth,9.)+3.*bottom*gauss(depth,19.);
   float relief = mix(lip-dark,reflection-recess,pow(day,.72));
   float sunFill = warmth*day*mask;
   return sky + relief*(1.-.83*sunFill) + vec3(20.,12.,5.)*sunFill;
}

vec3 solarDisc(float r) {
   float exposure = uEclipse.z;
   float limb = pow(clamp(r/119.,0.,1.),3.);
   vec3 orange = mix(vec3(171.,87.,42.),vec3(249.,169.,89.),smoothstep(.22,.51,exposure));
   orange -= limb*vec3(19.,21.,11.);
   orange -= vec3(6.,8.,4.)*gauss(exposure-.33,.07);
   vec3 yellow = vec3(255.,237.,163.) - limb*vec3(0.,18.,36.);
   vec3 white = vec3(254.,255.,243.) - limb*vec3(0.,0.,19.);
   white -= vec3(0.,9.,36.)*gauss(r-117.,10.);
   vec3 c = mix(orange,yellow,smoothstep(.49,.77,exposure));
   return mix(c,white,smoothstep(.72,1.01,exposure));
}

// Smooth pairs of shoulders with a brighter, narrower shaft in each fan.
// Azimuth is clockwise from the right limb, in degrees.
float shaft(float angle, float center, float spread) {
   float difference = abs(angle - center);
   return gauss(min(difference,360.-difference),spread);
}

vec3 corona(vec2 v, float edge) {
   float a = mod(degrees(atan(v.y,v.x))+360.,360.);
   float outer = max(edge-.6,0.);
   float inner = min(edge-.6,0.);
   float intensity = uEclipse.x;
   float base = min(intensity/.45,1.);
   float surge = max(0.,(intensity-.45)/.55);
   float rise = smoothstep(2.04,2.35,uTime);
   float taper = smoothstep(2.46,3.05,uTime);

   // Scattered light falls much faster inside the silhouette than outside.
   float limb = 9.*exp(-outer/31.+inner/15.) + 72.*exp(-outer/5.45+inner/3.25);
   limb += 30.*gauss(edge-1.,.9);
   float bloom = (122.*exp(-outer/12.1) + 38.*exp(-outer/55.))
      * (1.-.39*exp(-outer/4.)) * exp(inner/5.1);
   bloom *= mix(.7,1.,rise) * mix(.76+ .24*smoothstep(0.,11.,outer),1.,taper);

   // The corona has broad lateral lobes, a dark notch at the bottom,
   // two long lower rays and a much fainter fan on the upper left.
   float lobes = 1.04*shaft(a,186.,19.) + .74*shaft(a,207.,17.)
      + .72*shaft(a,354.,19.) + .31*shaft(a,14.,9.);
   float beams = 1.14*shaft(a,115.,4.8) + .72*shaft(a,128.,5.)
      + .87*shaft(a,72.,5.3) + .36*shaft(a,64.,3.6)
      + .63*shaft(a,241.,5.7) + .3*shaft(a,225.,10.)
      + .39*shaft(a,178.,6.) + .31*shaft(a,197.,6.)
      + .31*shaft(a,346.,5.) + .27*shaft(a,42.,4.);
   float streaks = .89+.095*sin(a*1.1)+.075*cos(a*2.9);
   float rays = lobes + beams*streaks;
   float rayFalloff = smoothstep(-3.,7.,edge)*gauss(outer,64.);
   float late = 1.-smoothstep(4.06,4.7,uTime);
   float scatter = (rays-.31)*rayFalloff*(7.4+12.*late+7.*surge);
   float left = shaft(a,179.,14.)+.75*shaft(a,204.,18.);
   float lower = .83*shaft(a,116.,6.)+shaft(a,128.,6.1);
   scatter += (left+lower)*gauss(outer-18.,50.)*smoothstep(-4.,7.,edge)*3.;
   float glints = 1.+.09*lobes+.037*beams+.021*(hash(floor(v*1.7))-.5);
   float radiance = (limb*base+bloom*surge)*glints + scatter*base;
   radiance += 3.4*gauss(outer-5.,5.)*base*smoothstep(-.4,2.,edge);
   float uncovered = smoothstep(5.92,6.12,uTime)*smoothstep(.18,.9,v.x/126.);
   return max(0.,radiance)*(1.-uncovered)*vec3(1.038,1.,.922);
}

void main() {
   vec2 uv = vec2(gl_FragCoord.x,uResolution.y-gl_FragCoord.y)/uResolution;
   vec2 p = (uv-.5)*uSize + vec2(480.,360.);
   vec2 moon = p-uMoon;
   vec2 solar = p-vec2(650.,355.5);
   float r = length(solar);
   float distanceToMoon = length(moon)-126.2;
   float day = uLight.x;
   float dawn = smoothstep(6.12,6.8,uTime)*(1.-smoothstep(7.21,7.96,uTime));
   float dusk = smoothstep(1.6,1.87,uTime)*(1.-smoothstep(1.96,2.08,uTime));
   float ambient = max(dawn,dusk);
   float blend = smoothstep(mix(369.,66.,day),mix(925.,936.,day),p.x);
   blend *= 1.-.31*dusk*gauss(p.y-695.,211.);
   vec3 sky = mix(uWest,uEast,blend);
   sky += vec3(4.,2.,1.)*gauss(p.x-465.,192.)*day;
   sky += smoothstep(90.,364.,abs(p.y-355.))*vec3(7.,5.,2.)*day*(1.-blend);
   sky += (1.-gauss(solar.y,268.))*vec3(11.,2.,5.)*dawn;
   vec3 result = porcelain(p,sky,day,r);
   float sun = uEclipse.z;
   vec3 light = vec3(12.,12.,8.)*day*gauss(r,225.);
   light += vec3(14.,12.,5.)*day*gauss(r,146.);
   light += vec3(49.,26.,8.)*ambient*gauss(r,172.);
   light += vec3(42.,31.,20.)*dusk*gauss(r,114.);
   light += vec3(1.,.9,.53)*gauss(r-121.,9.)*sun*(18.-13.*day);
   result += light*sun;
   vec2 sunWall = vec2(p.x-clamp(p.x,330.,650.),p.y-355.5);
   float channel = length(sunWall);
   float rimLight = gauss(r-141.,19.) * smoothstep(124.,133.,channel) * (1.-smoothstep(142.,145.,channel));
   result += vec3(47.,32.,14.)*rimLight*dawn;
   result += vec3(32.,23.,15.)*dawn*gauss(channel-138.,6.)*gauss(p.x-617.,198.);
   result += vec3(16.,12.,5.)*gauss(r,192.)*dawn;
   result += vec3(48.,31.,10.)*gauss(r,242.)*gauss(uTime-7.53,.29);
   result += vec3(27.,16.,2.)*day*gauss(r,294.)*gauss(p.y-224.,20.)*smoothstep(305.,420.,p.x)*(1.-smoothstep(690.,816.,p.x));
   float occlusion = length(moon-vec2(-2.,7.))-124.;
   float shadow = 12.*gauss(occlusion,11.)+17.*gauss(occlusion,29.)+11.*gauss(occlusion,52.);
   result -= vec3(.92,.96,1.)*shadow*day*(.76+.16*moon.y/127.);
   if (sun>0.) {
      float disc = (1.-smoothstep(117.5,120.5,r))*smoothstep(.001,.07,sun);
      result = mix(result,solarDisc(r),disc);
   }
   if (uEclipse.w>0.) result += nightSky(p);
   if (distanceToMoon < 1.6) {
      vec3 surface = moonSurface(moon);
      float soft = smoothstep(-1.6,1.6,distanceToMoon);
      result = mix(surface,result,soft);
      result += vec3(22.,12.,2.)*gauss(moon.x-92.,34.)*gauss(uTime-7.41,.18);
      result += vec3(219.,164.,94.)*exp(-sq((moon.x-124.)/4.))*gauss(moon.y,27.)*gauss(uTime-1.81,.099);
   }
   if (uEclipse.x > 0.) result += corona(moon,distanceToMoon);
   if (uEclipse.y > 0.) {
      vec2 point = moon-vec2(124.,-1.);
      float d = length(point);
      vec3 flare = vec3(247.,238.,212.)*gauss(d,12.) + vec3(125.,99.,78.)*gauss(d,40.);
      flare += vec3(85.,54.,34.)*gauss(d,119.)+vec3(36.,17.,11.)*gauss(d,214.);
      result += flare*uEclipse.y;
   }
   color = vec4((result+hash(gl_FragCoord.xy)-.5)/255.,1.);
}
