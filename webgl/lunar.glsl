// Surface coordinates on the rotating unit sphere. The fourth component is
// the crater radius on the same sphere, corrected for foreshortening.
uniform vec4 uCraters[48];
uniform vec4 uNightCraters[32];

float terrainNoise(vec3 point) {
   vec3 f = fract(point);
   f = f*f*(3.0-2.0*f);
   vec3 p = floor(point);
   float index = dot(p, vec3(1.,157.,113.));
   vec4 offsets = index + vec4(0.,1.,157.,158.);
   vec4 a = fract(sin(offsets)*43758.54);
   vec4 b = fract(sin(offsets+113.)*43758.54);
   vec4 n = mix(a,b,f.z);
   return mix(mix(n.x,n.y,f.x),mix(n.z,n.w,f.x),f.y)-.5;
}

float mare(vec3 surface, vec3 center, vec2 radii) {
   vec3 d = surface-center;
   float r = length(vec3(d.xy/radii,d.z*3.));
   return 1.-smoothstep(.48,1.16,r);
}

float highlands(vec3 rock) {
   float broad = terrainNoise(rock*6.3);
   float grit = terrainNoise(rock*25.1);
   float detail = terrainNoise(rock*62.7);
   float grain = terrainNoise(rock*135.5);
   vec3 s = rock + vec3(.076*broad+.029*grit,.054*grit+.012*detail,0.);
   float basalt = mare(s,vec3(-.21,-.4,.89),vec2(.17,.24));
   basalt += mare(s,vec3(-.35,-.26,.9),vec2(.21,.105));
   basalt += mare(s,vec3(-.05,-.34,.94),vec2(.115,.21));
   basalt += mare(s,vec3(.19,.1,.97),vec2(.18,.14));
   basalt += mare(s,vec3(.265,.31,.91),vec2(.12,.31));
   basalt += mare(s,vec3(.06,.7,.71),vec2(.49,.25));
   basalt += mare(s,vec3(.36,-.67,.65),vec2(.21,.21));
   basalt += mare(s,vec3(-.89,.31,.37),vec2(.24,.55));
   basalt += mare(s,vec3(-.97,-.22,.04),vec2(.23,.27));
   basalt += mare(s,vec3(-.68,-.64,.34),vec2(.31,.15));
   basalt += mare(s,vec3(-.86,-.41,-.27),vec2(.21,.21));
   basalt += mare(s,vec3(-.8,-.02,-.58),vec2(.27,.32));
   basalt += mare(s,vec3(-.7,.51,-.49),vec2(.32,.24));
   basalt += mare(s,vec3(-.33,.12,-.93),vec2(.32,.34));
   float textureVariation = 14.*broad+8.*grit+4.*detail+2.*grain;
   return textureVariation - 26.*min(1.1,basalt);
}

float relief(vec3 rock, vec3 normal, vec3 sunlight, bool dark) {
   float value = 0.;
   vec3 tangent = normalize(sunlight-rock*dot(sunlight,rock));
   int count = dark ? 32 : 48;
   for (int i=0; i<count; ++i) {
      vec4 bowl = dark ? uNightCraters[i] : uCraters[i];
      vec3 offset = (rock-bowl.xyz)/bowl.w;
      float r2 = dot(offset,offset);
      if (r2 > 2.9) continue;
      float r = sqrt(r2);
      float side = dot(offset,tangent);
      float inner = exp(-sq((r-.58)*2.8));
      float lip = exp(-sq((r-1.03)*5.8));
      float depth = 1.-smoothstep(.28,.96,r);
      float contrast = mix(.58,1.15,normal.x*.5+.5);
      value += contrast * (side*(18.*lip-48.*inner) - 16.*depth+3.*lip);
   }
   return value;
}

vec3 darkMoon(vec3 n) {
   // This hemisphere is registered to the visible face at totality.
   float phase = (uMoon.x-650.54)*.0081;
   float c = cos(phase), s = sin(phase);
   vec3 rock = vec3(c*n.x-s*n.z,n.y,s*n.x+c*n.z);
   float grain = terrainNoise(rock*7.3) + .55*terrainNoise(rock*23.);
   vec2 mapped = rock.xy + grain*.039;
   float slope = .49*n.z - .37*n.x - .53*n.y;
   float surface = smoothstep(-.13,.85,slope);
   float west = gauss(length((mapped-vec2(-.62,-.46))/vec2(.24,.58)),1.);
   float highland = gauss(length((mapped-vec2(.1,-.19))/vec2(.26,.38)),1.);
   float valley = gauss(mapped.x-.46*mapped.y+.29,.14)*gauss(mapped.y+.08,.24);
   float basalt = smoothstep(.19,.32,mapped.x+.36*mapped.y)*gauss(mapped.y-.02,.34);
   float arcLight = gauss(length((mapped-vec2(.31,.14))/vec2(.31,.23)),1.);
   float lowerLeft = gauss(length((mapped-vec2(-.44,.48))/vec2(.46,.25)),1.);
   // The central bright patch has a sloping shelf and a broken eastern edge.
   vec2 shelf = vec2(mapped.x-.12+.29*mapped.y, mapped.y+.37);
   float continent = 1.-smoothstep(.77,1.12,length(shelf/vec2(.37,.38)));
   float band = gauss((mapped.x-.52*mapped.y+.57),.124)*gauss(mapped.y+.2,.45);
   float lowerShade = smoothstep(.60,.70,length(mapped+vec2(.16,.22)));
   float variation = (6.1*west + 1.7*highland - 4.7*valley - 2.6*basalt + grain*2.7
      + 4.9*arcLight + 5.2*lowerLeft + 3.7*continent - 2.3*band
      + 3.3*gauss(length((mapped-vec2(.47,.18))/vec2(.36,.32)),1.)
      - 2.1*gauss(length(mapped-vec2(-.05,.14)),.28))*n.z;
   variation -= 2.6*smoothstep(.54,.94,-n.y) + 2.*lowerShade*smoothstep(.23,.62,mapped.y);
   float pits = relief(rock,n,vec3(-.72*c,-.84,-.72*s),true);
   float earthshine = .59+.41*smoothstep(2.04,3.7,uTime);
   earthshine *= 1.-smoothstep(6.005,6.26,uTime);
   vec3 stone = mix(vec3(8.,8.,10.),vec3(26.6,28.4,33.8),surface);
   stone += variation + pits*.232;
   vec3 reflected = max(vec3(0.),stone*earthshine);

   // On the return the diffuse blue light dies first. A thin amber grazing
   // light then picks out crater rims, with a short glint at the rebound.
   float back = smoothstep(6.25,6.66,uTime)*(1.-.32*gauss(uTime-6.88,.105));
   float approach = smoothstep(7.,7.24,uTime);
   vec3 dusk = mix(vec3(10.,12.,17.),vec3(17.,20.,27.),surface);
   reflected += (dusk+variation*.68+pits*.11)*back*(1.+1.73*approach);
   float arc = n.x+.265*sq(n.y);
   float separation = (650.54-uMoon.x)/97.;
   float width = .025+.072*smoothstep(.45,1.04,separation)+.036*approach;
   float exposure = smoothstep(6.18,6.56,uTime)*mix(.34,1.,smoothstep(.41,1.,separation));
   float rim = smoothstep(1.-width*1.87,1.006,arc)*exposure;
   float wall = relief(rock,n,vec3(c,-.12,s),true);
   float warm = clamp(215.+wall*6.,0.,291.);
   reflected += vec3(1.,.66,.37)*rim*warm;
   float glint = gauss(uTime-6.86,.036);
   reflected += vec3(1.,.74,.5)*glint*(gauss(length(n.xy-vec2(1.,.01)),.13)*47.
      + gauss(length(n.xy-vec2(1.,.01)),.53)*20.);
   return reflected;
}

vec3 moonSurface(vec2 relative) {
   vec2 xy = relative/126.2;
   float z = sqrt(max(0.,1.-dot(xy,xy)));
   vec3 normal = vec3(xy,z);
   float phase = (uMoon.x-330.)*.00845;
   float c = cos(phase), s = sin(phase);
   vec3 rock = vec3(xy.x*c-z*s,xy.y,xy.x*s+z*c);
   float albedo = highlands(rock);
   float pits = relief(rock,normal,vec3(c,-.21,s),false);
   float day = uLight.y;
   float terminator = uLight.w;
   float side = normal.x - terminator*sqrt(max(.05,1.-sq(normal.y))) + .035*normal.y;
   float illumination = smoothstep(-.15,.4,side)*uLight.z;
   illumination += .22*smoothstep(-.17,.03,side)*uLight.z;
   illumination += .47*smoothstep(-.05,.2,side)*gauss(uTime-7.23,.14);
   illumination = min(1.,illumination);
   float falloff = 23.*(1.-z) + 44.*smoothstep(.02,1.,xy.y*.9-xy.x*.24);
   float brightness = 196.-falloff-xy.y*11.+albedo;
   vec3 stone = vec3(brightness)+vec3(1.,.5,0.);
   vec3 dusk = mix(vec3(34.,39.,59.),vec3(68.,80.,115.),z*.46-xy.y*.3);
   dusk += albedo*.52;
   vec3 diffuse = mix(dusk,stone,day);
   diffuse += vec3(-7.,-3.,11.)*gauss(day-.51,.31)*smoothstep(.05,.29,day);
   diffuse -= vec3(12.,11.,7.)*gauss(uTime-7.42,.21);
   diffuse = mix(diffuse,vec3(252.,243.,225.)+albedo*.58,illumination);
   diffuse += vec3(30.,38.,49.)*sq(illumination)*smoothstep(.16,.55,side);
   diffuse += pits*(.66+1.2*illumination);
   diffuse -= vec3(12.,14.,14.)*gauss(uTime-1.8,.21)*smoothstep(.44,.83,xy.x);
   float sunlight = smoothstep(7.08,7.45,uTime);
   float lit = 1.-smoothstep(1.9,2.065,uTime)+sunlight;
   vec3 night = lit < 1. ? darkMoon(normal) : vec3(0.);
   vec3 result = mix(night,diffuse,lit);
   result = mix(result,diffuse,illumination*smoothstep(7.1,7.26,uTime));
   result += vec3(32.,0.,-41.)*illumination*(1.-day);
   result += vec3(1.,.87,.55)*uLight.z*exp(-sq((1.-xy.x)*28.))*smoothstep(.68,.95,terminator)*143.;
   return max(result,vec3(0.));
}
