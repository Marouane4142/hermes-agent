/*
 * MarouaneDev WebGL Optical Liquid Glass Shader for Hermes Agent.
 * Adapted directly from MarouaneDev/packages/ui/src/appearance/optical-program.ts
 * for a full-viewport living architectural backdrop behind frosted glass panels.
 */

const opticalVertex = `
  attribute vec2 position;
  void main() {
    gl_Position = vec4(position, 0.0, 1.0);
  }
`

const opticalFragment = `
  precision mediump float;
  uniform vec2 resolution;
  uniform vec2 pointer;
  uniform vec3 base;
  uniform vec3 accent;
  uniform vec3 glow;
  uniform float time;
  uniform float lightMode;
  uniform float signatureMode;

  mat2 rotate2d(float angle) {
    float c = cos(angle);
    float s = sin(angle);
    return mat2(c, -s, s, c);
  }

  float starHash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float starLayer(vec2 uv, float scale, float density, float t) {
    vec2 gv = fract(uv * scale) - 0.5;
    vec2 id = floor(uv * scale);
    float rnd = starHash(id);
    if (rnd < density) return 0.0;
    vec2 offset = vec2(starHash(id + 17.3) - 0.5, starHash(id + 53.7) - 0.5) * 0.64;
    float d = length(gv - offset);
    float twinkle = 0.52 + 0.48 * sin(t * (1.1 + fract(rnd * 21.3) * 2.2) + rnd * 62.83);
    float size = mix(0.011, 0.036, fract(rnd * 89.7));
    float core = smoothstep(size, 0.0, d);
    float halo = exp(-32.0 * d) * 0.24 * fract(rnd * 41.3);
    return (core + halo) * twinkle;
  }

  vec3 field(vec2 p) {
    if (signatureMode > 4.5) {
      vec2 drift = vec2(time * 0.006, -time * 0.003);
      float farStars = starLayer(p * 1.9 + drift * 0.35 + vec2(9.2, 4.1), 42.0, 0.94, time * 0.6) * 0.48;
      float midStars = starLayer(p * 1.3 - drift * 0.55 + vec2(3.4, 7.8), 28.0, 0.91, time * 0.85) * 0.72;
      float nearStars = starLayer(p + drift, 17.0, 0.90, time) * 1.0;
      float stars = nearStars + midStars + farStars;

      // Delicate celestial eclipse horizon arc (monochrome silver-white on pure OLED #000000)
      vec2 ecl = rotate2d(0.24) * (p - vec2(0.42, 0.10));
      float orbit = length(ecl * vec2(0.84, 1.56));
      float eclipseArc = exp(-48.0 * abs(orbit - 0.45))
                       * (0.18 + 0.42 * smoothstep(-0.25, 0.52, ecl.x));
      float subtleNebula = exp(-5.2 * abs(p.y + 0.14 * sin(p.x * 1.8 - time * 0.22))) * 0.022;

      if (lightMode > 0.5) {
        return clamp(vec3(0.985) - vec3(stars * 0.35 + eclipseArc * 0.22 + subtleNebula), 0.0, 1.0);
      }
      vec3 starInk = mix(vec3(1.0), glow, 0.28);
      return clamp(starInk * (stars + eclipseArc * 0.46 + subtleNebula), 0.0, 1.0);
    }

    vec2 q = rotate2d(-0.16) * p;
    float bend = 0.18 * sin(q.x * 2.35 - time * 0.65)
               + 0.08 * cos(q.x * 4.4 + time * 0.5);
    if (signatureMode > 1.5 && signatureMode < 2.5) {
      bend = 0.20 * abs(fract(q.x * 0.58 - time * 0.08) * 2.0 - 1.0) - 0.13;
    } else if (signatureMode > 3.5) {
      bend = clamp(q.x * 0.22, -0.20, 0.18) + 0.028 * sin(time * 0.9);
    } else if (signatureMode > 2.5) {
      bend = 0.24 * sin(q.x * 1.45 - time * 0.55) + 0.09 * cos(q.x * 2.9);
    }

    float stream = q.y - bend;
    float aura = exp(-5.6 * abs(stream));
    float lobe = exp(-1.9 * length((p - vec2(0.32, 0.18)) * vec2(0.58, 1.25)));
    float lowerLobe = exp(-2.1 * length((p - vec2(-0.42, -0.28)) * vec2(0.62, 1.15)));
    float bands = sin(stream * 62.0 + q.x * 5.2 + 1.3 * sin(q.x * 3.4 + time * 0.6));
    float ribs = pow(0.5 + 0.5 * bands, 6.0) * exp(-10.5 * abs(stream));
    float thread = exp(-120.0 * abs(stream + 0.115)) + exp(-110.0 * abs(stream - 0.13));

    vec2 ellipse = rotate2d(time * 0.08) * (p - vec2(0.42, 0.08));
    float orbital = length(ellipse * vec2(0.84, 1.58));
    float ring = exp(-34.0 * abs(orbital - 0.44))
               * (0.35 + 0.65 * sin(ellipse.x * 4.6 - time * 0.7) * sin(ellipse.x * 4.6 - time * 0.7));

    if (signatureMode > 3.5) {
      vec2 planes = abs(rotate2d(-0.42) * (p - vec2(0.42, 0.04 + 0.05 * sin(time * 0.7))));
      ring = exp(-44.0 * abs(max(planes.x, planes.y * 1.42) - 0.41));
      ribs *= 0.5;
    }

    // Subtle crisp MarouaneDev architectural coordinate grid
    vec2 gridPoint = abs(fract((p + 0.5) * 14.0) - 0.5);
    float grid = 1.0 - smoothstep(0.008, 0.022, min(gridPoint.x, gridPoint.y));

    if (lightMode > 0.5) {
      return clamp(
        base
          - mix(accent, glow, 0.45) * (lobe * 0.11 + lowerLobe * 0.08)
          - accent * (aura * 0.09 + ribs * 0.07)
          + glow * (thread * 0.10 + ring * 0.09)
          - grid * 0.032,
        0.0,
        1.0
      );
    }

    return clamp(
      base * 0.92
        + accent * (lobe * 0.24 + lowerLobe * 0.15 + aura * 0.21 + ribs * 0.16)
        + glow * (thread * 0.30 + ring * 0.22)
        + grid * (0.028 + aura * 0.042),
      0.0,
      1.0
    );
  }

  void main() {
    vec2 p = (gl_FragCoord.xy - 0.5 * resolution) / resolution.y;
    vec3 color = field(p);

    // Floating organic refractive glass orb (top-right / pointer-reactive)
    vec2 orbCenter = mix(vec2(0.48, 0.14 + 0.035 * sin(time * 0.7)), pointer, 0.22);
    vec2 orbVec = p - orbCenter;
    float orbRadius = 0.22 + 0.014 * sin(time * 0.9);
    float orbDist = length(orbVec * vec2(0.92, 1.12)) - orbRadius;

    if (orbDist < 0.045) {
      vec2 normal = normalize(orbVec + vec2(0.0001, 0.0));
      float edge = exp(-20.0 * abs(orbDist));
      float mask = 1.0 - smoothstep(-0.006, 0.004, orbDist);
      float refraction = 0.016 + 0.085 * edge;
      vec2 offset = normal * refraction;
      vec3 lens = field(p - offset);
      float dispersion = signatureMode > 4.5 ? 1.04 : (signatureMode > 0.5 && signatureMode < 1.5 ? 1.95 : 1.38);
      vec3 spectrum = field(p - offset * dispersion + vec2(0.002, 0.005));
      lens = vec3(spectrum.r, lens.g, mix(lens.b, spectrum.b, 0.34));

      float rim = exp(-360.0 * abs(orbDist));
      float halo = exp(-75.0 * abs(orbDist));
      float gloss = pow(max(0.0, dot(normal, normalize(vec2(-0.46, 0.88)))), 3.0);
      float lower = pow(max(0.0, dot(normal, normalize(vec2(0.72, -0.65)))), 3.0);
      lens = lens + glow * edge * (0.10 + 0.22 * gloss) + accent * edge * lower * 0.16;

      color = mix(color, lens, mask * 0.72);
      vec3 rimInk = lightMode > 0.5 ? vec3(1.0) : vec3(0.95, 0.96, 1.0);
      color = mix(color, rimInk, clamp(rim * (0.20 + 0.44 * gloss) + halo * 0.08, 0.0, 0.68));
    }

    gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
  }
`

export function createOpticalProgram(gl: WebGLRenderingContext): WebGLProgram | null {
  function compile(kind: number, source: string) {
    const shader = gl.createShader(kind)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader
    gl.deleteShader(shader)
    return null
  }

  const vertex = compile(gl.VERTEX_SHADER, opticalVertex)
  const fragment = compile(gl.FRAGMENT_SHADER, opticalFragment)
  const program = gl.createProgram()
  if (vertex && fragment && program) {
    gl.attachShader(program, vertex)
    gl.attachShader(program, fragment)
    gl.linkProgram(program)
  }
  if (vertex) gl.deleteShader(vertex)
  if (fragment) gl.deleteShader(fragment)
  if (program && gl.getProgramParameter(program, gl.LINK_STATUS)) return program
  if (program) gl.deleteProgram(program)
  return null
}
