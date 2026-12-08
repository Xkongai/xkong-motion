/* xkong-motion WebGL2 helper: FBO targets (Float16 HDR with RGBA8 fallback),
 * shader quad with uniform arrays & texture units, and canvas texture uploads.
 */
(function () {
  const VERT_SRC = `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 pos = vec2(float((gl_VertexID & 1) << 2) - 1.0, float((gl_VertexID & 2) << 1) - 1.0);
  vUv = pos * 0.5 + 0.5;
  gl_Position = vec4(pos, 0.0, 1.0);
}`;

  function createContext(stage, zIndex = 0) {
    const { W, H, RS } = window.Cine;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(W * RS));
    canvas.height = Math.max(1, Math.round(H * RS));
    canvas.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;z-index:${zIndex};pointer-events:none;`;
    stage.appendChild(canvas);

    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });

    if (!gl) {
      const msg = 'WebGL2 context could not be initialized';
      window.__error = msg;
      throw new Error(msg);
    }

    gl.hasFloatFBO = Boolean(gl.getExtension('EXT_color_buffer_float'));
    gl.viewport(0, 0, canvas.width, canvas.height);
    window.Cine._activeGL = gl;
    return { canvas, gl, width: canvas.width, height: canvas.height };
  }

  function formatShaderError(src, log) {
    const lines = src.split('\n');
    const numbered = lines.map((l, idx) => `${String(idx + 1).padStart(3, ' ')}: ${l}`).join('\n');
    return `Shader compile failed:\n${log}\n--- source ---\n${numbered.slice(0, 2600)}`;
  }

  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(sh) || 'unknown shader error';
      gl.deleteShader(sh);
      const err = formatShaderError(src, log);
      window.__error = err;
      throw new Error(err);
    }
    return sh;
  }

  function createShaderQuad(gl, fragSource) {
    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSource);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      const log = gl.getProgramInfoLog(prog) || 'unknown link error';
      window.__error = log;
      throw new Error(`Program link failed: ${log}`);
    }
    gl.deleteShader(vs);
    gl.deleteShader(fs);

    const vao = gl.createVertexArray();
    const locCache = new Map();
    const locOf = (name) => {
      if (!locCache.has(name)) {
        locCache.set(name, gl.getUniformLocation(prog, name));
      }
      return locCache.get(name);
    };

    const api = {
      program: prog,
      use() {
        gl.useProgram(prog);
        gl.bindVertexArray(vao);
        return api;
      },
      set(uniforms) {
        for (const [name, val] of Object.entries(uniforms)) {
          const loc = locOf(name);
          if (loc === null || loc === undefined) continue;
          if (typeof val === 'number') {
            gl.uniform1f(loc, val);
          } else if (val && typeof val === 'object') {
            if ('tex' in val) {
              const unit = val.unit || 0;
              gl.activeTexture(gl.TEXTURE0 + unit);
              gl.bindTexture(gl.TEXTURE_2D, val.tex);
              gl.uniform1i(loc, unit);
            } else if ('int' in val) {
              gl.uniform1i(loc, val.int);
            } else if ('fv1' in val) {
              gl.uniform1fv(loc, val.fv1);
            } else if ('fv2' in val) {
              gl.uniform2fv(loc, val.fv2);
            } else if ('fv3' in val) {
              gl.uniform3fv(loc, val.fv3);
            } else if ('fv4' in val) {
              gl.uniform4fv(loc, val.fv4);
            } else if (Array.isArray(val) || ArrayBuffer.isView(val)) {
              if (val.length === 2) gl.uniform2fv(loc, val);
              else if (val.length === 3) gl.uniform3fv(loc, val);
              else if (val.length === 4) gl.uniform4fv(loc, val);
              else if (val.length === 16) gl.uniformMatrix4fv(loc, false, val);
            }
          }
        }
        return api;
      },
      draw(target = null) {
        if (target && target.fb) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, target.fb);
          gl.viewport(0, 0, target.w, target.h);
        } else {
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
          gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
        }
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        return api;
      },
    };
    return api;
  }

  function createTexture(gl, w, h, opts = {}) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    const useFloat = Boolean(opts.float && gl.hasFloatFBO);
    if (useFloat) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    } else {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return { tex, w, h, isFloat: useFloat };
  }

  function createTarget(gl, w, h, opts = {}) {
    let t = createTexture(gl, w, h, opts);
    let fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0);

    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE && t.isFloat) {
      // Seamless fallback to RGBA8 if Float16 FBO attachment is unsupported on driver
      gl.deleteFramebuffer(fb);
      gl.deleteTexture(t.tex);
      t = createTexture(gl, w, h, { float: false });
      fb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { tex: t.tex, fb, w, h, isFloat: t.isFloat };
  }

  function uploadCanvasTexture(gl, sourceCanvas, unit = 0, existingTex = null, flipY = true) {
    const tex = existingTex || gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, flipY ? 1 : 0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sourceCanvas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
    return tex;
  }

  window.CineGL = {
    createContext,
    createShaderQuad,
    createTexture,
    createTarget,
    uploadCanvasTexture,
  };
})();
