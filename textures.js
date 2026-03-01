// textures.js - Procedural texture generation

function seededRandom(seed) {
  var s = seed;
  return function() {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function createProceduralTexture(size, colorFunc) {
  var data = new Uint8Array(size * size * 4);
  for (var y = 0; y < size; y++) {
    for (var x = 0; x < size; x++) {
      var i = (y * size + x) * 4;
      var c = colorFunc(x, y, size);
      data[i] = c[0];
      data[i + 1] = c[1];
      data[i + 2] = c[2];
      data[i + 3] = 255;
    }
  }
  var tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  gl.generateMipmap(gl.TEXTURE_2D);
  return tex;
}

function makeDirtTexture() {
  return createProceduralTexture(64, function(x, y, size) {
    var rng = seededRandom(x * 127 + y * 311);
    var base = 140 + rng() * 60;
    var r = base + rng() * 30;
    var g = base * 0.75 + rng() * 20;
    var b = base * 0.45 + rng() * 15;
    var px = Math.floor(x / 8), py = Math.floor(y / 8);
    var rng2 = seededRandom(px * 53 + py * 97);
    var patch = rng2() * 40 - 20;
    return [
      Math.min(255, Math.max(0, r + patch)),
      Math.min(255, Math.max(0, g + patch)),
      Math.min(255, Math.max(0, b + patch))
    ];
  });
}

function makeStoneTexture() {
  return createProceduralTexture(64, function(x, y, size) {
    var rng = seededRandom(x * 211 + y * 173);
    var base = 100 + rng() * 40;
    var px = Math.floor(x / 8), py = Math.floor(y / 8);
    var rng2 = seededRandom(px * 37 + py * 61);
    var patch = rng2() * 30 - 15;
    var v = base + patch;
    return [
      Math.min(255, Math.max(0, v * 0.9)),
      Math.min(255, Math.max(0, v * 0.85)),
      Math.min(255, Math.max(0, v * 0.8))
    ];
  });
}

function makeGrassTexture() {
  return createProceduralTexture(64, function(x, y, size) {
    var rng = seededRandom(x * 157 + y * 263);
    var base = 80 + rng() * 50;
    return [
      Math.min(255, Math.max(0, base * 0.5)),
      Math.min(255, Math.max(0, base + 30)),
      Math.min(255, Math.max(0, base * 0.3))
    ];
  });
}
