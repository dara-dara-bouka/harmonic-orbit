// ============================================================
// GLSL (WebGL2) 宇宙背景・重力波シェーダー
// ============================================================
const glBg = (() => {
    const glCanvas = document.getElementById('gl-bg-canvas');
    const gl = glCanvas ? glCanvas.getContext('webgl2', { alpha: false, antialias: false }) : null;
    if (!gl) return { ready: false, resize() {}, render() {} };

    const vsSource = `#version 300 es
        in vec2 a_pos;
        out vec2 v_uv;
        void main() {
            v_uv = a_pos * 0.5 + 0.5;
            gl_Position = vec4(a_pos, 0.0, 1.0);
        }`;

    const fsSource = `#version 300 es
        precision highp float;
        in vec2 v_uv;
        out vec4 outColor;
        uniform vec2 u_res;
        uniform float u_time;
        uniform float u_hue;
        uniform float u_pulse;
        uniform vec2 u_center;

        vec3 hsl2rgb(float h, float s, float l) {
            vec3 rgb = clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
            return l + s * (rgb - 0.5) * (1.0 - abs(2.0 * l - 1.0));
        }

        float hash21(vec2 p) {
            p = fract(p * vec2(127.1, 311.7));
            p += dot(p, p + 34.5);
            return fract(p.x * p.y);
        }

        void main() {
            vec2 frag = vec2(v_uv.x * u_res.x, (1.0 - v_uv.y) * u_res.y);
            float minDim = max(1.0, min(u_res.x, u_res.y));
            vec2 p = (frag - u_center) / minDim;
            float r = length(p);

            vec3 tonicCol = hsl2rgb(u_hue / 360.0, 0.85, 0.52);
            vec3 deepCol = vec3(0.008, 0.012, 0.032);
            vec3 midCol = mix(vec3(0.02, 0.03, 0.08), tonicCol * 0.16, 0.45);

            float mist = 0.5 + 0.5 * sin(p.x * 3.4 + u_time * 0.12) * cos(p.y * 3.1 - u_time * 0.09);
            vec3 col = mix(midCol, deepCol, smoothstep(0.05, 0.92, r));
            col += tonicCol * (0.045 * mist * exp(-r * 1.4));

            // Inward harmonic gravity pulse
            float wave = fract(r * 2.8 + u_time * 0.18);
            float ring = smoothstep(0.022, 0.0, abs(wave - 0.5)) * (1.0 - smoothstep(0.12, 0.65, r));
            col += tonicCol * ring * (0.11 + u_pulse * 0.025);

            // Subtle GLSL starfield
            vec2 gv = fract(p * 16.0) - 0.5;
            vec2 id = floor(p * 16.0);
            float rnd = hash21(id);
            if (rnd > 0.88) {
                float tw = 0.45 + 0.55 * sin(u_time * (1.2 + rnd * 2.5) + rnd * 9.0);
                float st = smoothstep(0.075, 0.0, length(gv)) * tw;
                col += vec3(0.75, 0.86, 1.0) * st * 0.45;
            }

            outColor = vec4(col, 1.0);
        }`;

    function compile(type, source) {
        const s = gl.createShader(type);
        gl.shaderSource(s, source);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
            console.warn('GLSL error:', gl.getShaderInfoLog(s));
            return null;
        }
        return s;
    }
    const vs = compile(gl.VERTEX_SHADER, vsSource);
    const fs = compile(gl.FRAGMENT_SHADER, fsSource);
    if (!vs || !fs) return { ready: false, resize() {}, render() {} };

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        return { ready: false, resize() {}, render() {} };
    }

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, 'u_res');
    const uTime = gl.getUniformLocation(prog, 'u_time');
    const uHue = gl.getUniformLocation(prog, 'u_hue');
    const uPulse = gl.getUniformLocation(prog, 'u_pulse');
    const uCenter = gl.getUniformLocation(prog, 'u_center');

    return {
        ready: true,
        resize(w, h, dpr) {
            glCanvas.width = Math.max(1, Math.floor(w * dpr));
            glCanvas.height = Math.max(1, Math.floor(h * dpr));
            gl.viewport(0, 0, glCanvas.width, glCanvas.height);
        },
        render(timeSec, hue, pulse, cx, cy, dpr) {
            gl.useProgram(prog);
            gl.uniform2f(uRes, glCanvas.width, glCanvas.height);
            gl.uniform1f(uTime, timeSec);
            gl.uniform1f(uHue, hue);
            gl.uniform1f(uPulse, pulse);
            gl.uniform2f(uCenter, cx * dpr, cy * dpr);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
    };
})();

