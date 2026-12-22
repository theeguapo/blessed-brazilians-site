/* Small WebGL2 helpers. No 3D library: every scene is one full-screen shader. */

export const VERT = `#version 300 es
in vec2 p; out vec2 uv;
void main(){ uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;

export type Program = { use(): void; u(name: string): WebGLUniformLocation | null; dispose(): void };

export function getGL(canvas: HTMLCanvasElement, opts: WebGLContextAttributes = {}) {
  return canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance', ...opts });
}

export function program(gl: WebGL2RenderingContext, frag: string): Program {
  const make = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s) || 'shader');
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, make(gl.FRAGMENT_SHADER, frag));
  gl.bindAttribLocation(prog, 0, 'p');
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(prog) || 'link');
  const locs = new Map<string, WebGLUniformLocation | null>();
  return {
    use: () => gl.useProgram(prog),
    u: name => {
      if (!locs.has(name)) locs.set(name, gl.getUniformLocation(prog, name));
      return locs.get(name)!;
    },
    dispose: () => gl.deleteProgram(prog),
  };
}

/** One oversized triangle that covers the screen. */
export function screen(gl: WebGL2RenderingContext) {
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  return () => gl.drawArrays(gl.TRIANGLES, 0, 3);
}

export function textureFrom(gl: WebGL2RenderingContext, src: TexImageSource, tex = gl.createTexture()!) {
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}

/** Drops the render scale when frames run slow, so weaker phones stay smooth. */
export function adaptive(start: number, min: number, apply: (scale: number) => void) {
  let scale = start, slow = 0, last = 0;
  return (now: number) => {
    const dt = now - last;
    last = now;
    if (dt <= 0 || dt > 200) return;
    slow = dt > 24 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 14 && scale > min) {
      scale = Math.max(min, scale * 0.8);
      slow = 0;
      apply(scale);
    }
  };
}
