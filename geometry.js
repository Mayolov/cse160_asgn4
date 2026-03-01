// geometry.js - Geometry building functions (cube, sphere, ground, wall)

// ============================================================
// VAO HELPER - creates buffers from flat arrays
// ============================================================
function createVAO(positions, normals, uvs, colors, count) {
  var posBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
  gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

  var normBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
  gl.bufferData(gl.ARRAY_BUFFER, normals, gl.STATIC_DRAW);

  var uvBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
  gl.bufferData(gl.ARRAY_BUFFER, uvs, gl.STATIC_DRAW);

  var colBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, colBuf);
  gl.bufferData(gl.ARRAY_BUFFER, colors, gl.STATIC_DRAW);

  return { posBuf: posBuf, normBuf: normBuf, uvBuf: uvBuf, colBuf: colBuf, count: count };
}

// ============================================================
// Draw a VAO by binding all buffers and issuing drawArrays
// ============================================================
function drawVAO(vao) {
  gl.bindBuffer(gl.ARRAY_BUFFER, vao.posBuf);
  gl.vertexAttribPointer(a_Position, 3, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(a_Position);

  gl.bindBuffer(gl.ARRAY_BUFFER, vao.normBuf);
  gl.vertexAttribPointer(a_Normal, 3, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(a_Normal);

  gl.bindBuffer(gl.ARRAY_BUFFER, vao.uvBuf);
  gl.vertexAttribPointer(a_UV, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(a_UV);

  gl.bindBuffer(gl.ARRAY_BUFFER, vao.colBuf);
  gl.vertexAttribPointer(a_Color, 3, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(a_Color);

  gl.drawArrays(gl.TRIANGLES, 0, vao.count);
}

// ============================================================
// CUBE (unit cube centered at origin, 36 verts)
// ============================================================
function buildCube() {
  var faces = [
    // Front  (z=+0.5)
    { n: [0, 0, 1], verts: [[-0.5,-0.5, 0.5],[ 0.5,-0.5, 0.5],[ 0.5, 0.5, 0.5],[-0.5,-0.5, 0.5],[ 0.5, 0.5, 0.5],[-0.5, 0.5, 0.5]] },
    // Back   (z=-0.5)
    { n: [0, 0,-1], verts: [[ 0.5,-0.5,-0.5],[-0.5,-0.5,-0.5],[-0.5, 0.5,-0.5],[ 0.5,-0.5,-0.5],[-0.5, 0.5,-0.5],[ 0.5, 0.5,-0.5]] },
    // Top    (y=+0.5)
    { n: [0, 1, 0], verts: [[-0.5, 0.5, 0.5],[ 0.5, 0.5, 0.5],[ 0.5, 0.5,-0.5],[-0.5, 0.5, 0.5],[ 0.5, 0.5,-0.5],[-0.5, 0.5,-0.5]] },
    // Bottom (y=-0.5)
    { n: [0,-1, 0], verts: [[-0.5,-0.5,-0.5],[ 0.5,-0.5,-0.5],[ 0.5,-0.5, 0.5],[-0.5,-0.5,-0.5],[ 0.5,-0.5, 0.5],[-0.5,-0.5, 0.5]] },
    // Right  (x=+0.5)
    { n: [1, 0, 0], verts: [[ 0.5,-0.5, 0.5],[ 0.5,-0.5,-0.5],[ 0.5, 0.5,-0.5],[ 0.5,-0.5, 0.5],[ 0.5, 0.5,-0.5],[ 0.5, 0.5, 0.5]] },
    // Left   (x=-0.5)
    { n: [-1, 0, 0], verts: [[-0.5,-0.5,-0.5],[-0.5,-0.5, 0.5],[-0.5, 0.5, 0.5],[-0.5,-0.5,-0.5],[-0.5, 0.5, 0.5],[-0.5, 0.5,-0.5]] }
  ];

  var faceUVs = [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]];
  var pos = [], norm = [], uv = [], col = [];

  for (var fi = 0; fi < faces.length; fi++) {
    var f = faces[fi];
    for (var i = 0; i < 6; i++) {
      pos.push(f.verts[i][0], f.verts[i][1], f.verts[i][2]);
      norm.push(f.n[0], f.n[1], f.n[2]);
      uv.push(faceUVs[i][0], faceUVs[i][1]);
      col.push(1, 1, 1);
    }
  }
  return createVAO(new Float32Array(pos), new Float32Array(norm), new Float32Array(uv), new Float32Array(col), 36);
}

// ============================================================
// Colored cube (for light markers)
// ============================================================
function buildColoredCube(r, g, b) {
  var faces = [
    { n: [0, 0, 1], verts: [[-0.5,-0.5, 0.5],[ 0.5,-0.5, 0.5],[ 0.5, 0.5, 0.5],[-0.5,-0.5, 0.5],[ 0.5, 0.5, 0.5],[-0.5, 0.5, 0.5]] },
    { n: [0, 0,-1], verts: [[ 0.5,-0.5,-0.5],[-0.5,-0.5,-0.5],[-0.5, 0.5,-0.5],[ 0.5,-0.5,-0.5],[-0.5, 0.5,-0.5],[ 0.5, 0.5,-0.5]] },
    { n: [0, 1, 0], verts: [[-0.5, 0.5, 0.5],[ 0.5, 0.5, 0.5],[ 0.5, 0.5,-0.5],[-0.5, 0.5, 0.5],[ 0.5, 0.5,-0.5],[-0.5, 0.5,-0.5]] },
    { n: [0,-1, 0], verts: [[-0.5,-0.5,-0.5],[ 0.5,-0.5,-0.5],[ 0.5,-0.5, 0.5],[-0.5,-0.5,-0.5],[ 0.5,-0.5, 0.5],[-0.5,-0.5, 0.5]] },
    { n: [1, 0, 0], verts: [[ 0.5,-0.5, 0.5],[ 0.5,-0.5,-0.5],[ 0.5, 0.5,-0.5],[ 0.5,-0.5, 0.5],[ 0.5, 0.5,-0.5],[ 0.5, 0.5, 0.5]] },
    { n: [-1, 0, 0], verts: [[-0.5,-0.5,-0.5],[-0.5,-0.5, 0.5],[-0.5, 0.5, 0.5],[-0.5,-0.5,-0.5],[-0.5, 0.5, 0.5],[-0.5, 0.5,-0.5]] }
  ];
  var faceUVs = [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]];
  var pos = [], norm = [], uv = [], col_arr = [];
  for (var fi = 0; fi < faces.length; fi++) {
    var f = faces[fi];
    for (var i = 0; i < 6; i++) {
      pos.push(f.verts[i][0], f.verts[i][1], f.verts[i][2]);
      norm.push(f.n[0], f.n[1], f.n[2]);
      uv.push(faceUVs[i][0], faceUVs[i][1]);
      col_arr.push(r, g, b);
    }
  }
  return createVAO(new Float32Array(pos), new Float32Array(norm), new Float32Array(uv), new Float32Array(col_arr), 36);
}

// ============================================================
// SPHERE (parametric, with configurable color)
// ============================================================
function buildSphere(latBands, lonBands, color) {
  color = color || [0.9, 0.15, 0.1]; // default red
  var pos = [], norm = [], uv = [], col = [], idx = [];

  for (var lat = 0; lat <= latBands; lat++) {
    var theta = lat * Math.PI / latBands;
    var sinT = Math.sin(theta), cosT = Math.cos(theta);
    for (var lon = 0; lon <= lonBands; lon++) {
      var phi = lon * 2 * Math.PI / lonBands;
      var sinP = Math.sin(phi), cosP = Math.cos(phi);
      var x = cosP * sinT, y = cosT, z = sinP * sinT;
      pos.push(x * 0.5, y * 0.5, z * 0.5);
      norm.push(x, y, z);
      uv.push(lon / lonBands, lat / latBands);
      col.push(color[0], color[1], color[2]);
    }
  }
  for (var lat = 0; lat < latBands; lat++) {
    for (var lon = 0; lon < lonBands; lon++) {
      var a = lat * (lonBands + 1) + lon;
      var b = a + lonBands + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  // Expand indexed to flat arrays
  var fp = [], fn = [], fu = [], fc = [];
  for (var i = 0; i < idx.length; i++) {
    var ii = idx[i];
    fp.push(pos[ii * 3], pos[ii * 3 + 1], pos[ii * 3 + 2]);
    fn.push(norm[ii * 3], norm[ii * 3 + 1], norm[ii * 3 + 2]);
    fu.push(uv[ii * 2], uv[ii * 2 + 1]);
    fc.push(col[ii * 3], col[ii * 3 + 1], col[ii * 3 + 2]);
  }
  return createVAO(new Float32Array(fp), new Float32Array(fn), new Float32Array(fu), new Float32Array(fc), idx.length);
}

// ============================================================
// GROUND PLANE
// ============================================================
function buildGround(size) {
  var half = size / 2;
  var pos = [-half, 0, -half,  half, 0, -half,  half, 0, half,
             -half, 0, -half,  half, 0, half,   -half, 0, half];
  var norm = [0,1,0, 0,1,0, 0,1,0, 0,1,0, 0,1,0, 0,1,0];
  var rep = size / 2;
  var uv = [0,0, rep,0, rep,rep, 0,0, rep,rep, 0,rep];
  var col = [0.3,0.6,0.2, 0.3,0.6,0.2, 0.3,0.6,0.2, 0.3,0.6,0.2, 0.3,0.6,0.2, 0.3,0.6,0.2];
  return createVAO(new Float32Array(pos), new Float32Array(norm), new Float32Array(uv), new Float32Array(col), 6);
}

// ============================================================
// WALL (in XY plane at z=0, width w, height h)
// ============================================================
function buildWall(w, h) {
  var hw = w / 2;
  var pos = [-hw,0,0, hw,0,0, hw,h,0, -hw,0,0, hw,h,0, -hw,h,0];
  var norm = [0,0,1, 0,0,1, 0,0,1, 0,0,1, 0,0,1, 0,0,1];
  var repU = w / 2, repV = h / 2;
  var uv = [0,0, repU,0, repU,repV, 0,0, repU,repV, 0,repV];
  var col = [0.6,0.5,0.35, 0.6,0.5,0.35, 0.6,0.5,0.35, 0.6,0.5,0.35, 0.6,0.5,0.35, 0.6,0.5,0.35];
  return createVAO(new Float32Array(pos), new Float32Array(norm), new Float32Array(uv), new Float32Array(col), 6);
}

// ============================================================
// DEFAULT COMPLEX OBJ - Torus (shown when no OBJ file loaded)
// ============================================================
function buildDefaultOBJ() {
  var pos = [], norm = [], uv = [], col = [], idx = [];
  var R = 0.5, r = 0.2;
  var segments = 32, tubes = 16;

  for (var i = 0; i <= segments; i++) {
    var theta = i * 2 * Math.PI / segments;
    var cosT = Math.cos(theta), sinT = Math.sin(theta);
    for (var j = 0; j <= tubes; j++) {
      var phi = j * 2 * Math.PI / tubes;
      var cosP = Math.cos(phi), sinP = Math.sin(phi);
      var x = (R + r * cosP) * cosT;
      var y = r * sinP;
      var z = (R + r * cosP) * sinT;
      var nx = cosP * cosT, ny = sinP, nz = cosP * sinT;
      pos.push(x, y, z);
      norm.push(nx, ny, nz);
      uv.push(i / segments, j / tubes);
      col.push(0.2, 0.6, 0.9);
    }
  }
  for (var i = 0; i < segments; i++) {
    for (var j = 0; j < tubes; j++) {
      var a = i * (tubes + 1) + j;
      var b = a + tubes + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  var fp = [], fn = [], fu = [], fc = [];
  for (var i = 0; i < idx.length; i++) {
    var ii = idx[i];
    fp.push(pos[ii * 3], pos[ii * 3 + 1], pos[ii * 3 + 2]);
    fn.push(norm[ii * 3], norm[ii * 3 + 1], norm[ii * 3 + 2]);
    fu.push(uv[ii * 2], uv[ii * 2 + 1]);
    fc.push(col[ii * 3], col[ii * 3 + 1], col[ii * 3 + 2]);
  }
  return createVAO(new Float32Array(fp), new Float32Array(fn), new Float32Array(fu), new Float32Array(fc), idx.length);
}
