#version 300 es
precision highp float;
in vec2 local;
in vec2 position;
in vec4 energy;
uniform vec2 uMoon;
uniform float uTime;
out vec4 color;

void main() {
   float occlusion = smoothstep(125.,128.,length(position-uMoon));
   float disc = smoothstep(118.,123.,length(position-vec2(650.,355.5)));
   float core = exp(-local.y*local.y*10.);
   float glow = exp(-local.y*local.y*3.);
   float taper = smoothstep(-1.,.33,local.x)*(1.-smoothstep(.65,1.,local.x));
   float grain = .9+.1*sin(local.x*16.);
   color = energy*(core+.19*glow)*(.18+.91*taper)*grain*disc*occlusion;
}
