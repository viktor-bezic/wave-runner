(() => {
  const canvas = document.getElementById('canvas');
  const gl = canvas.getContext('webgl', {
    antialias: true,
    alpha: false,
    preserveDrawingBuffer: true,
  });
  if (!gl) {
    document.body.innerHTML = '<p style="color:white;padding:40px;font-family:monospace">WebGL not supported</p>';
    return;
  }

  // --- Shader compilation ---
  function compileShader(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('Shader error:', gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  function createProgram(vsSource, fsSource) {
    const vs = compileShader(gl.VERTEX_SHADER, vsSource);
    const fs = compileShader(gl.FRAGMENT_SHADER, fsSource);
    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Program link error:', gl.getProgramInfoLog(program));
      return null;
    }
    return program;
  }

  const vsSource = document.getElementById('vertex-shader').textContent;
  const fsSource = document.getElementById('fragment-shader').textContent;
  const program = createProgram(vsSource, fsSource);
  gl.useProgram(program);

  // --- Locations ---
  const loc = {
    aPosition: gl.getAttribLocation(program, 'aPosition'),
    aUV: gl.getAttribLocation(program, 'aUV'),
    uProjection: gl.getUniformLocation(program, 'uProjection'),
    uView: gl.getUniformLocation(program, 'uView'),
    uModel: gl.getUniformLocation(program, 'uModel'),
    uTime: gl.getUniformLocation(program, 'uTime'),
    uAmplitude: gl.getUniformLocation(program, 'uAmplitude'),
    uFrequency: gl.getUniformLocation(program, 'uFrequency'),
    uSpeed: gl.getUniformLocation(program, 'uSpeed'),
    uNoiseScale: gl.getUniformLocation(program, 'uNoiseScale'),
    uColorMode: gl.getUniformLocation(program, 'uColorMode'),
    uLightDir: gl.getUniformLocation(program, 'uLightDir'),
    uCameraPos: gl.getUniformLocation(program, 'uCameraPos'),
  };

  // --- Plane geometry ---
  let posBuffer, uvBuffer, indexBuffer, indexCount;
  let wireIndexBuffer, wireIndexCount;

  function buildGrid(segments) {
    const positions = [];
    const uvs = [];
    const indices = [];
    const wireIndices = [];
    const size = 10;

    for (let z = 0; z <= segments; z++) {
      for (let x = 0; x <= segments; x++) {
        const u = x / segments;
        const v = z / segments;
        positions.push((u - 0.5) * size, 0, (v - 0.5) * size);
        uvs.push(u, v);
      }
    }

    const stride = segments + 1;
    for (let z = 0; z < segments; z++) {
      for (let x = 0; x < segments; x++) {
        const tl = z * stride + x;
        const tr = tl + 1;
        const bl = (z + 1) * stride + x;
        const br = bl + 1;
        indices.push(tl, bl, tr, tr, bl, br);

        // Wireframe edges
        wireIndices.push(tl, tr, tl, bl, tr, bl);
      }
    }

    // Position buffer
    if (posBuffer) gl.deleteBuffer(posBuffer);
    posBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);

    // UV buffer
    if (uvBuffer) gl.deleteBuffer(uvBuffer);
    uvBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uvs), gl.STATIC_DRAW);

    // Triangle index buffer
    if (indexBuffer) gl.deleteBuffer(indexBuffer);
    indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(indices), gl.STATIC_DRAW);
    indexCount = indices.length;

    // Wireframe index buffer
    if (wireIndexBuffer) gl.deleteBuffer(wireIndexBuffer);
    wireIndexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, wireIndexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(wireIndices), gl.STATIC_DRAW);
    wireIndexCount = wireIndices.length;
  }

  // Enable OES_element_index_uint for large grids
  gl.getExtension('OES_element_index_uint');
  buildGrid(128);

  // --- Matrix math (minimal) ---
  function perspective(fov, aspect, near, far) {
    const f = 1.0 / Math.tan(fov / 2);
    const nf = 1 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0,
    ]);
  }

  function lookAt(eye, center, up) {
    const zx = eye[0] - center[0], zy = eye[1] - center[1], zz = eye[2] - center[2];
    let len = 1 / Math.hypot(zx, zy, zz);
    const z = [zx * len, zy * len, zz * len];
    const xx = up[1] * z[2] - up[2] * z[1];
    const xy = up[2] * z[0] - up[0] * z[2];
    const xz = up[0] * z[1] - up[1] * z[0];
    len = 1 / Math.hypot(xx, xy, xz);
    const x = [xx * len, xy * len, xz * len];
    const y = [x[1] * z[2] - x[2] * z[1], x[2] * z[0] - x[0] * z[2], x[0] * z[1] - x[1] * z[0]];
    return new Float32Array([
      x[0], y[0], z[0], 0,
      x[1], y[1], z[1], 0,
      x[2], y[2], z[2], 0,
      -(x[0] * eye[0] + x[1] * eye[1] + x[2] * eye[2]),
      -(y[0] * eye[0] + y[1] * eye[1] + y[2] * eye[2]),
      -(z[0] * eye[0] + z[1] * eye[1] + z[2] * eye[2]),
      1,
    ]);
  }

  const identity = new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);

  // --- Camera orbit ---
  let camTheta = -0.4;   // horizontal angle
  let camPhi = 0.55;     // vertical angle
  let camDist = 8;
  let isDragging = false;
  let lastMouse = [0, 0];

  canvas.addEventListener('mousedown', e => { isDragging = true; lastMouse = [e.clientX, e.clientY]; });
  window.addEventListener('mouseup', () => { isDragging = false; });
  window.addEventListener('mousemove', e => {
    if (!isDragging) return;
    const dx = e.clientX - lastMouse[0];
    const dy = e.clientY - lastMouse[1];
    camTheta -= dx * 0.005;
    camPhi = Math.max(0.1, Math.min(Math.PI / 2 - 0.01, camPhi + dy * 0.005));
    lastMouse = [e.clientX, e.clientY];
  });
  canvas.addEventListener('wheel', e => {
    camDist = Math.max(3, Math.min(20, camDist + e.deltaY * 0.01));
    e.preventDefault();
  }, { passive: false });

  // Touch support
  canvas.addEventListener('touchstart', e => {
    if (e.touches.length === 1) {
      isDragging = true;
      lastMouse = [e.touches[0].clientX, e.touches[0].clientY];
    }
  });
  canvas.addEventListener('touchmove', e => {
    if (!isDragging || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - lastMouse[0];
    const dy = e.touches[0].clientY - lastMouse[1];
    camTheta -= dx * 0.005;
    camPhi = Math.max(0.1, Math.min(Math.PI / 2 - 0.01, camPhi + dy * 0.005));
    lastMouse = [e.touches[0].clientX, e.touches[0].clientY];
    e.preventDefault();
  }, { passive: false });
  canvas.addEventListener('touchend', () => { isDragging = false; });

  // --- Controls ---
  const params = {
    amplitude: 1.0,
    frequency: 2.0,
    speed: 1.0,
    gridSize: 128,
    noiseScale: 0.5,
    colorMode: 0,
    wireframe: false,
  };

  function bindSlider(id, key) {
    const input = document.getElementById(id);
    const display = document.getElementById(id + 'Val');
    input.addEventListener('input', () => {
      const val = parseFloat(input.value);
      params[key] = val;
      display.textContent = val;
      if (key === 'gridSize') buildGrid(val);
    });
  }
  bindSlider('amplitude', 'amplitude');
  bindSlider('frequency', 'frequency');
  bindSlider('speed', 'speed');
  bindSlider('gridSize', 'gridSize');
  bindSlider('noiseScale', 'noiseScale');

  document.getElementById('colorMode').addEventListener('change', e => {
    params.colorMode = parseInt(e.target.value);
  });
  document.getElementById('wireframe').addEventListener('change', e => {
    params.wireframe = e.target.checked;
  });

  // --- Playback & export ---
  let isPlaying = true;
  let animTime = 0;
  let lastFrameTime = performance.now();

  const playBtn = document.getElementById('playBtn');
  const pauseBtn = document.getElementById('pauseBtn');

  function updatePlaybackButtons() {
    playBtn.disabled = isPlaying;
    pauseBtn.disabled = !isPlaying;
  }

  playBtn.addEventListener('click', () => {
    isPlaying = true;
    lastFrameTime = performance.now();
    updatePlaybackButtons();
  });

  pauseBtn.addEventListener('click', () => {
    isPlaying = false;
    updatePlaybackButtons();
  });

  updatePlaybackButtons();

  document.getElementById('exportPng').addEventListener('click', () => {
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `webgl-waves-${Date.now()}.png`;
    a.click();
  });

  // --- Panel collapse / expand (minus / plus) ---
  const controlsEl = document.getElementById('controls');
  const panelCollapseBtn = document.getElementById('panelCollapseBtn');
  const panelExpandBtn = document.getElementById('panelExpandBtn');

  function setPanelCollapsed(collapsed) {
    controlsEl.classList.toggle('collapsed', collapsed);
    panelCollapseBtn.hidden = collapsed;
    panelExpandBtn.hidden = !collapsed;
  }

  panelCollapseBtn.addEventListener('click', () => setPanelCollapsed(true));
  panelExpandBtn.addEventListener('click', () => setPanelCollapsed(false));

  // --- Resize ---
  function resize() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  window.addEventListener('resize', resize);
  resize();

  // --- Render loop ---
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0.02, 0.02, 0.05, 1.0);

  function render() {
    const now = performance.now();
    if (isPlaying) {
      animTime += (now - lastFrameTime) / 1000;
    }
    lastFrameTime = now;
    const t = animTime;
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // Camera
    const cx = camDist * Math.cos(camPhi) * Math.sin(camTheta);
    const cy = camDist * Math.sin(camPhi);
    const cz = camDist * Math.cos(camPhi) * Math.cos(camTheta);
    const eye = [cx, cy, cz];

    const aspect = canvas.width / canvas.height;
    const proj = perspective(Math.PI / 4, aspect, 0.1, 100);
    const view = lookAt(eye, [0, 0, 0], [0, 1, 0]);

    // Set uniforms
    gl.uniformMatrix4fv(loc.uProjection, false, proj);
    gl.uniformMatrix4fv(loc.uView, false, view);
    gl.uniformMatrix4fv(loc.uModel, false, identity);
    gl.uniform1f(loc.uTime, t);
    gl.uniform1f(loc.uAmplitude, params.amplitude);
    gl.uniform1f(loc.uFrequency, params.frequency);
    gl.uniform1f(loc.uSpeed, params.speed);
    gl.uniform1f(loc.uNoiseScale, params.noiseScale);
    gl.uniform1i(loc.uColorMode, params.colorMode);
    gl.uniform3fv(loc.uLightDir, [0.5, 0.8, 0.3]);
    gl.uniform3fv(loc.uCameraPos, eye);

    // Bind attributes
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.enableVertexAttribArray(loc.aPosition);
    gl.vertexAttribPointer(loc.aPosition, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
    gl.enableVertexAttribArray(loc.aUV);
    gl.vertexAttribPointer(loc.aUV, 2, gl.FLOAT, false, 0, 0);

    // Draw
    if (params.wireframe) {
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, wireIndexBuffer);
      gl.drawElements(gl.LINES, wireIndexCount, gl.UNSIGNED_INT, 0);
    } else {
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
      gl.drawElements(gl.TRIANGLES, indexCount, gl.UNSIGNED_INT, 0);
    }

    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
})();
