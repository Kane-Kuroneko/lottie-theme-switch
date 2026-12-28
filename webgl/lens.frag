#version 300 es
precision highp float;

uniform sampler2D uImage;
uniform vec2 uSize;
out vec4 color;

// Resolve the subpixel streaks and soften very bright edges in scene units.
void main() {
   vec2 uv = gl_FragCoord.xy / vec2(textureSize(uImage, 0));
   vec2 delta = vec2(.89) / uSize;
   vec3 center = texture(uImage, uv).rgb;
   vec3 nearLight = texture(uImage, uv+delta).rgb
      + texture(uImage, uv-delta).rgb
      + texture(uImage, uv+vec2(delta.x,-delta.y)).rgb
      + texture(uImage, uv+vec2(-delta.x,delta.y)).rgb;
   vec3 soft = center*.61+nearLight*.0975;
   vec3 fringe = texture(uImage, uv+vec2(3.*delta.x,0.)).rgb
      + texture(uImage, uv-vec2(3.*delta.x,0.)).rgb
      + texture(uImage, uv+vec2(0.,3.*delta.y)).rgb
      + texture(uImage, uv-vec2(0.,3.*delta.y)).rgb;
   color = vec4(mix(soft,fringe*.25,.077),1.);
}
