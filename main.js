// main.js - Entry point, globals, initialization, events, UI callbacks

// ============================================================
// GLOBAL VARIABLES
// ============================================================
var gl, canvas;

// Attribute locations
var a_Position, a_Normal, a_UV, a_Color;

// Uniform locations
var u_ModelMatrix, u_ViewMatrix, u_ProjMatrix, u_NormalMatrix;
var u_UseLighting, u_ShowNormals, u_UseTexture, u_Sampler;
var u_LightPos, u_LightColor, u_PointLightOn;
var u_SpotPos, u_SpotDir, u_SpotCutoff, u_SpotLightOn;
var u_CameraPos, u_AmbientColor;

// Lighting state
var g_lightingOn = true;
var g_normalsOn = false;
var g_pointLightOn = true;
var g_spotLightOn = true;
var g_animateLight = true;

// Light parameters
var g_lightPos = [5, 8, 5];
var g_lightColor = [1, 1, 0.9];
var g_spotPos = [0, 12, 0];
var g_spotDir = [0, -1, 0];
var g_spotCutoff = 25;

// Camera
var g_camAngle = 45;
var g_camHeight = 10;
var g_camDist = 20;
var g_camTarget = [0, 0, 0];

// OBJ model
var g_objScale = 1.5;
var g_objX = -3;
var g_objZ = -3;

// Timing
var g_time = 0;
var g_lastTime = 0;
var g_frameCount = 0;
var g_fpsTime = 0;

// Mouse drag
var g_isDragging = false;
var g_lastMouseX = 0;
var g_lastMouseY = 0;

// Geometry VAOs
var g_cubeVAO, g_sphereVAO, g_greenSphereVAO;
var g_groundVAO;
var g_backWallVAO, g_leftWallVAO, g_rightWallVAO;
var g_lightMarkerVAO, g_spotMarkerVAO;
var g_objModel = null;

// Textures
var g_dirtTexture, g_stoneTexture, g_grassTexture;

// ============================================================
// INITIALIZATION
// ============================================================
function main() {
  // Get canvas and set size
  canvas = document.getElementById('glcanvas');
  resizeCanvas();

  // Get WebGL context using provided utilities
  gl = getWebGLContext(canvas, false);
  if (!gl) {
    console.log('Failed to get WebGL rendering context');
    return;
  }

  // Initialize shaders using provided utilities
  if (!initShaders(gl, VSHADER_SOURCE, FSHADER_SOURCE)) {
    console.log('Failed to initialize shaders');
    return;
  }

  // Get attribute locations
  a_Position = gl.getAttribLocation(gl.program, 'a_Position');
  a_Normal   = gl.getAttribLocation(gl.program, 'a_Normal');
  a_UV       = gl.getAttribLocation(gl.program, 'a_UV');
  a_Color    = gl.getAttribLocation(gl.program, 'a_Color');

  // Get uniform locations
  u_ModelMatrix  = gl.getUniformLocation(gl.program, 'u_ModelMatrix');
  u_ViewMatrix   = gl.getUniformLocation(gl.program, 'u_ViewMatrix');
  u_ProjMatrix   = gl.getUniformLocation(gl.program, 'u_ProjMatrix');
  u_NormalMatrix = gl.getUniformLocation(gl.program, 'u_NormalMatrix');
  u_UseLighting  = gl.getUniformLocation(gl.program, 'u_UseLighting');
  u_ShowNormals  = gl.getUniformLocation(gl.program, 'u_ShowNormals');
  u_UseTexture   = gl.getUniformLocation(gl.program, 'u_UseTexture');
  u_Sampler      = gl.getUniformLocation(gl.program, 'u_Sampler');
  u_LightPos     = gl.getUniformLocation(gl.program, 'u_LightPos');
  u_LightColor   = gl.getUniformLocation(gl.program, 'u_LightColor');
  u_PointLightOn = gl.getUniformLocation(gl.program, 'u_PointLightOn');
  u_SpotPos      = gl.getUniformLocation(gl.program, 'u_SpotPos');
  u_SpotDir      = gl.getUniformLocation(gl.program, 'u_SpotDir');
  u_SpotCutoff   = gl.getUniformLocation(gl.program, 'u_SpotCutoff');
  u_SpotLightOn  = gl.getUniformLocation(gl.program, 'u_SpotLightOn');
  u_CameraPos    = gl.getUniformLocation(gl.program, 'u_CameraPos');
  u_AmbientColor = gl.getUniformLocation(gl.program, 'u_AmbientColor');

  // Build all geometry
  g_cubeVAO         = buildCube();
  g_sphereVAO       = buildSphere(24, 24, [0.9, 0.15, 0.1]);
  g_greenSphereVAO  = buildSphere(24, 24, [0.1, 0.8, 0.3]);
  g_groundVAO       = buildGround(20);
  g_backWallVAO     = buildWall(20, 8);
  g_leftWallVAO     = buildWall(20, 8);
  g_rightWallVAO    = buildWall(20, 8);
  g_lightMarkerVAO  = buildColoredCube(1, 1, 0);
  g_spotMarkerVAO   = buildColoredCube(0.3, 0.5, 1);

  // Default OBJ model (torus)
  g_objModel = buildDefaultOBJ();

  // Create procedural textures
  g_dirtTexture  = makeDirtTexture();
  g_stoneTexture = makeStoneTexture();
  g_grassTexture = makeGrassTexture();

  // GL state
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0.1, 0.1, 0.3, 1.0);

  // Setup input events
  setupEvents();

  // Start animation loop
  g_lastTime = performance.now();
  tick();
}

function resizeCanvas() {
  canvas.width = canvas.clientWidth * window.devicePixelRatio;
  canvas.height = canvas.clientHeight * window.devicePixelRatio;
}

// ============================================================
// EVENT HANDLERS
// ============================================================
function setupEvents() {
  window.addEventListener('resize', function() {
    resizeCanvas();
    gl.viewport(0, 0, canvas.width, canvas.height);
  });

  // Mouse drag to rotate camera
  canvas.addEventListener('mousedown', function(e) {
    g_isDragging = true;
    g_lastMouseX = e.clientX;
    g_lastMouseY = e.clientY;
  });
  canvas.addEventListener('mousemove', function(e) {
    if (!g_isDragging) return;
    var dx = e.clientX - g_lastMouseX;
    g_camAngle = (g_camAngle + dx * 0.5) % 360;
    document.getElementById('camAngle').value = ((g_camAngle % 360) + 360) % 360;
    g_lastMouseX = e.clientX;
    g_lastMouseY = e.clientY;
  });
  canvas.addEventListener('mouseup', function() { g_isDragging = false; });
  canvas.addEventListener('mouseleave', function() { g_isDragging = false; });

  // Keyboard: WASD / arrow keys
  document.addEventListener('keydown', function(e) {
    var rad = g_camAngle * Math.PI / 180;
    var speed = 0.5;
    if (e.key === 'w' || e.key === 'ArrowUp')    { g_camTarget[0] -= Math.sin(rad) * speed; g_camTarget[2] -= Math.cos(rad) * speed; }
    if (e.key === 's' || e.key === 'ArrowDown')   { g_camTarget[0] += Math.sin(rad) * speed; g_camTarget[2] += Math.cos(rad) * speed; }
    if (e.key === 'a' || e.key === 'ArrowLeft')   { g_camAngle -= 3; document.getElementById('camAngle').value = ((g_camAngle % 360) + 360) % 360; }
    if (e.key === 'd' || e.key === 'ArrowRight')  { g_camAngle += 3; document.getElementById('camAngle').value = ((g_camAngle % 360) + 360) % 360; }
  });
}

// ============================================================
// UI BUTTON CALLBACKS
// ============================================================
function toggleLighting() {
  g_lightingOn = !g_lightingOn;
  var btn = document.getElementById('btnLighting');
  btn.textContent = 'Lighting: ' + (g_lightingOn ? 'ON' : 'OFF');
  btn.classList.toggle('active', g_lightingOn);
}

function toggleNormals() {
  g_normalsOn = !g_normalsOn;
  var btn = document.getElementById('btnNormals');
  btn.textContent = 'Normals: ' + (g_normalsOn ? 'ON' : 'OFF');
  btn.classList.toggle('active', g_normalsOn);
}

function togglePointLight() {
  g_pointLightOn = !g_pointLightOn;
  var btn = document.getElementById('btnPointLight');
  btn.textContent = 'Point Light: ' + (g_pointLightOn ? 'ON' : 'OFF');
  btn.classList.toggle('active', g_pointLightOn);
}

function toggleSpotLight() {
  g_spotLightOn = !g_spotLightOn;
  var btn = document.getElementById('btnSpotLight');
  btn.textContent = 'Spot Light: ' + (g_spotLightOn ? 'ON' : 'OFF');
  btn.classList.toggle('active', g_spotLightOn);
}

function toggleAnimate() {
  g_animateLight = !g_animateLight;
  var btn = document.getElementById('btnAnimate');
  btn.textContent = 'Animate: ' + (g_animateLight ? 'ON' : 'OFF');
  btn.classList.toggle('active', g_animateLight);
}

// ============================================================
// UI SLIDER CALLBACKS
// ============================================================
function updateLight() {
  g_lightPos[0] = parseFloat(document.getElementById('lightX').value);
  g_lightPos[1] = parseFloat(document.getElementById('lightY').value);
  g_lightPos[2] = parseFloat(document.getElementById('lightZ').value);
}

function updateLightColor() {
  g_lightColor[0] = parseFloat(document.getElementById('lightR').value);
  g_lightColor[1] = parseFloat(document.getElementById('lightG').value);
  g_lightColor[2] = parseFloat(document.getElementById('lightB').value);
}

function updateSpot() {
  g_spotPos[0] = parseFloat(document.getElementById('spotX').value);
  g_spotPos[1] = parseFloat(document.getElementById('spotY').value);
  g_spotPos[2] = parseFloat(document.getElementById('spotZ').value);
  g_spotCutoff = parseFloat(document.getElementById('spotCutoff').value);
}

function updateCamera() {
  g_camAngle  = parseFloat(document.getElementById('camAngle').value);
  g_camHeight = parseFloat(document.getElementById('camHeight').value);
  g_camDist   = parseFloat(document.getElementById('camDist').value);
}

function updateOBJ() {
  g_objScale = parseFloat(document.getElementById('objScale').value);
  g_objX     = parseFloat(document.getElementById('objX').value);
  g_objZ     = parseFloat(document.getElementById('objZ').value);
}
