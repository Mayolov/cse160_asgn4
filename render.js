// render.js - Main rendering and animation loop

// ============================================================
// Set model matrix + compute and set normal matrix
// ============================================================
function setModelMatrix(model) {
  gl.uniformMatrix4fv(u_ModelMatrix, false, model.elements);
  // Normal matrix = transpose(inverse(modelMatrix))
  var normalMat = new Matrix4();
  normalMat.setInverseOf(model);
  normalMat.transpose();
  gl.uniformMatrix4fv(u_NormalMatrix, false, normalMat.elements);
}

// ============================================================
// Draw an object with model matrix, optionally textured
// ============================================================
function drawObject(vao, model, useTexture, texture) {
  setModelMatrix(model);
  gl.uniform1i(u_UseTexture, useTexture ? 1 : 0);
  if (useTexture && texture) {
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(u_Sampler, 0);
  }
  drawVAO(vao);
}

// ============================================================
// MAIN RENDER
// ============================================================
function render() {
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

  // --- Projection matrix ---
  var aspect = canvas.width / canvas.height;
  var projMatrix = new Matrix4();
  projMatrix.setPerspective(60, aspect, 0.1, 100);
  gl.uniformMatrix4fv(u_ProjMatrix, false, projMatrix.elements);

  // --- View matrix ---
  var rad = g_camAngle * Math.PI / 180;
  var eyeX = g_camTarget[0] + Math.sin(rad) * g_camDist;
  var eyeY = g_camHeight;
  var eyeZ = g_camTarget[2] + Math.cos(rad) * g_camDist;
  var viewMatrix = new Matrix4();
  viewMatrix.setLookAt(eyeX, eyeY, eyeZ, g_camTarget[0], 2, g_camTarget[2], 0, 1, 0);
  gl.uniformMatrix4fv(u_ViewMatrix, false, viewMatrix.elements);

  // --- Pass lighting uniforms ---
  gl.uniform1i(u_UseLighting, g_lightingOn ? 1 : 0);
  gl.uniform1i(u_ShowNormals, g_normalsOn ? 1 : 0);
  gl.uniform3fv(u_LightPos, g_lightPos);
  gl.uniform3fv(u_LightColor, g_lightColor);
  gl.uniform1i(u_PointLightOn, g_pointLightOn ? 1 : 0);
  gl.uniform3fv(u_SpotPos, g_spotPos);
  gl.uniform3f(u_SpotDir, 0, -1, 0); // pointing down
  gl.uniform1f(u_SpotCutoff, g_spotCutoff);
  gl.uniform1i(u_SpotLightOn, g_spotLightOn ? 1 : 0);
  gl.uniform3f(u_CameraPos, eyeX, eyeY, eyeZ);
  gl.uniform3f(u_AmbientColor, 0.15, 0.15, 0.2);

  var m;

  // === GROUND ===
  m = new Matrix4();
  drawObject(g_groundVAO, m, true, g_grassTexture);

  // === WALLS (Minecraft-style textured) ===
  // Back wall
  m = new Matrix4();
  m.setTranslate(0, 0, -10);
  drawObject(g_backWallVAO, m, true, g_stoneTexture);

  // Left wall
  m = new Matrix4();
  m.setTranslate(-10, 0, 0);
  m.rotate(90, 0, 1, 0);
  drawObject(g_leftWallVAO, m, true, g_dirtTexture);

  // Right wall
  m = new Matrix4();
  m.setTranslate(10, 0, 0);
  m.rotate(-90, 0, 1, 0);
  drawObject(g_rightWallVAO, m, true, g_stoneTexture);

  // === RED SPHERE ===
  m = new Matrix4();
  m.setTranslate(3, 2, 0);
  m.scale(4, 4, 4);
  drawObject(g_sphereVAO, m, false, null);

  // === GREEN SPHERE ===
  m = new Matrix4();
  m.setTranslate(-4, 1.2, 3);
  m.scale(2.4, 2.4, 2.4);
  drawObject(g_greenSphereVAO, m, false, null);

  // === DECORATIVE CUBES ===
  m = new Matrix4();
  m.setTranslate(5, 0.5, -5);
  drawObject(g_cubeVAO, m, true, g_dirtTexture);

  m = new Matrix4();
  m.setTranslate(5, 1.5, -5);
  drawObject(g_cubeVAO, m, true, g_dirtTexture);

  m = new Matrix4();
  m.setTranslate(6, 0.5, -5);
  drawObject(g_cubeVAO, m, true, g_stoneTexture);

  // === OBJ MODEL ===
  if (g_objModel) {
    m = new Matrix4();
    m.setTranslate(g_objX, 1.5, g_objZ);
    m.scale(g_objScale, g_objScale, g_objScale);
    drawObject(g_objModel, m, false, null);
  }

  // === POINT LIGHT MARKER (yellow cube, no lighting on it) ===
  if (g_pointLightOn) {
    m = new Matrix4();
    m.setTranslate(g_lightPos[0], g_lightPos[1], g_lightPos[2]);
    m.scale(0.3, 0.3, 0.3);
    gl.uniform1i(u_UseLighting, 0);
    gl.uniform1i(u_ShowNormals, 0);
    gl.uniform1i(u_UseTexture, 0);
    setModelMatrix(m);
    drawVAO(g_lightMarkerVAO);
    // Restore
    gl.uniform1i(u_UseLighting, g_lightingOn ? 1 : 0);
    gl.uniform1i(u_ShowNormals, g_normalsOn ? 1 : 0);
  }

  // === SPOT LIGHT MARKER (blue cube, no lighting on it) ===
  if (g_spotLightOn) {
    m = new Matrix4();
    m.setTranslate(g_spotPos[0], g_spotPos[1], g_spotPos[2]);
    m.scale(0.25, 0.25, 0.25);
    gl.uniform1i(u_UseLighting, 0);
    gl.uniform1i(u_UseTexture, 0);
    setModelMatrix(m);
    drawVAO(g_spotMarkerVAO);
    gl.uniform1i(u_UseLighting, g_lightingOn ? 1 : 0);
  }
}

// ============================================================
// ANIMATION LOOP
// ============================================================
function tick() {
  var now = performance.now();
  var dt = (now - g_lastTime) / 1000;
  g_lastTime = now;
  g_time += dt;

  // FPS counter
  g_frameCount++;
  g_fpsTime += dt;
  if (g_fpsTime >= 1) {
    document.getElementById('fpsDisplay').textContent = 'FPS: ' + g_frameCount;
    g_frameCount = 0;
    g_fpsTime = 0;
  }

  // Animate point light in a circle
  if (g_animateLight) {
    g_lightPos[0] = 7 * Math.sin(g_time * 0.5);
    g_lightPos[2] = 7 * Math.cos(g_time * 0.5);
    g_lightPos[1] = 6 + 3 * Math.sin(g_time * 0.3);
    document.getElementById('lightX').value = g_lightPos[0].toFixed(1);
    document.getElementById('lightY').value = g_lightPos[1].toFixed(1);
    document.getElementById('lightZ').value = g_lightPos[2].toFixed(1);
  }

  render();
  requestAnimationFrame(tick);
}
