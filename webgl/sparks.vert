#version 300 es
precision highp float;

layout(location=0) in vec4 jet;
layout(location=1) in vec4 seed;
uniform float uTime;
uniform vec2 uSize;
out vec2 local;
out vec4 energy;
out vec2 position;

const vec2 corners[6] = vec2[6](
   vec2(-1.,-1.),vec2(1.,-1.),vec2(1.,1.),
   vec2(-1.,-1.),vec2(1.,1.),vec2(-1.,1.)
);

void main() {
   bool returning = uTime > 5.;
   float clock = returning ? 1.74 + (8.45-uTime)*.88 + .73*smoothstep(1.16,2.28,8.45-uTime) : uTime;
   float age = max(0.,clock-jet.z-.026);
   float velocity = jet.y*(.8+.2*smoothstep(0.,.23,age));
   if (jet.x>3.06) velocity *= 1.1;
   float radius = 102.+velocity*age/(1.+.59*age);
   radius -= 54.*smoothstep(.12,.55,age)*(1.-smoothstep(.57,.97,age))*smoothstep(520.,1130.,velocity);
   float spin = jet.w;
   float mature = smoothstep(.38,1.2,age);
   float angle = jet.x-spin*age-.16*smoothstep(.06,.28,age)+.09*seed.y;
   angle += .22*sin(4.*jet.x+seed.x)*smoothstep(.35,.94,age);
   angle -= .34*smoothstep(.16,.45,age)*(1.-mature);
   vec2 normal = vec2(cos(angle),sin(angle));
   vec2 tangent = vec2(normal.y,-normal.x);
   float radialSpeed = velocity/pow(1.+.56*age,2.);
   vec2 direction = normalize(radialSpeed*normal + spin*radius*tangent);
   direction += (seed.w-.5)*.29*normal;
   vec2 crossAxis = vec2(-direction.y,direction.x);
   float ignition = smoothstep(.004,.055,age);
   float fade = 1.-smoothstep(1.26,2.81,age+seed.z*.41);
   float daylight = returning ? smoothstep(7.34,7.92,uTime) : 0.;
   float brightness = ignition*fade*(.32+.8*seed.y);
   float scatter = smoothstep(.3,.98,age);
   brightness *= 1.-scatter*.56*smoothstep(.63,.91,seed.x);
   brightness *= 1.-.24*smoothstep(.27,.49,age);
   float hot = 1.-smoothstep(.28,.87,age+seed.z*.19);
   float cool = smoothstep(.88,2.11,age+seed.w*.64);
   float flash = 1.-smoothstep(.09,.39,age);
   float halfLength = (6.+seed.x*17.)*(.44+.61*smoothstep(134.,733.,velocity));
   halfLength *= (.9+.37*flash)*(.23+.77*fade);
   float halfWidth = (.82+.75*seed.w)*(.92+.03*hot);
   halfLength *= 1.+.51*mature;
   halfLength *= 1.+.37*smoothstep(.2,.34,age)*(1.-mature);
   if (!returning) {
      float thinning = smoothstep(2.69,3.79,uTime);
      brightness *= 1.-thinning*smoothstep(.32,.73,seed.z);
      halfLength *= 1.-.26*thinning;
      brightness *= mix(1.,1.24,thinning);
   }
   if (returning) {
      brightness *= (.5+.63*seed.z)*smoothstep(6.18,6.87,uTime);
      brightness *= 1.-smoothstep(7.93,8.37,uTime)*.7;
      brightness *= smoothstep(0.,.13,age-seed.y*.28);
      brightness *= .8-.17*daylight;
      brightness *= .7+.3*smoothstep(.35,.8,age);
      brightness *= .65+.35*smoothstep(7.98,8.2,uTime)+.35*(1.-smoothstep(7.61,7.94,uTime));
      brightness *= 1.-.66*smoothstep(.39,.59,seed.x)*(1.-daylight);
      brightness *= .9+.1*daylight;
      halfLength *= 1.32;
      hot = max(hot,(1.-smoothstep(141.,352.,radius))*smoothstep(6.91,7.53,uTime));
      cool *= smoothstep(125.,515.,radius);
      cool = max(cool, .86*smoothstep(301.,598.,radius)*(1.-daylight));
   }
   local = corners[gl_VertexID];
   vec2 start = vec2(650.,355.5)+normal*radius;
   position = start+direction*local.x*halfLength+crossAxis*local.y*halfWidth*3.;
   vec2 view = (position-vec2(480.,360.))*vec2(2.,-2.)/uSize;
   gl_Position = vec4(view,0.,1.);
   vec3 fire = mix(vec3(1.,.52,.18),vec3(1.,.96,.69),seed.z);
   vec3 red = mix(vec3(1.,.11,.18),vec3(1.,.43,.42),seed.w);
   vec3 blue = mix(vec3(.4,.32,.84),vec3(.62,.63,1.),seed.z);
   vec3 tint = mix(mix(red,blue,cool),fire,hot);
   vec3 warm = mix(vec3(.97,.37,.055),vec3(.94,.31,.45),cool*.93);
   float power = mix(.91,1.25,mature) - .36*flash;
   if (returning) power = mix(1.24,1.1,hot);
   energy = vec4(mix(tint*power,warm*.84,daylight),daylight*.97)*brightness;
}
