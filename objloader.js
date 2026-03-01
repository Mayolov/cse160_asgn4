// objloader.js - OBJ file parser

function parseOBJ(text) {
  var verts = [], norms = [], texcoords = [];
  var outPos = [], outNorm = [], outUV = [], outCol = [];

  var lines = text.split('\n');
  for (var li = 0; li < lines.length; li++) {
    var line = lines[li].trim();

    if (line.startsWith('v ')) {
      var p = line.split(/\s+/);
      verts.push([parseFloat(p[1]), parseFloat(p[2]), parseFloat(p[3])]);
    } else if (line.startsWith('vn ')) {
      var p = line.split(/\s+/);
      norms.push([parseFloat(p[1]), parseFloat(p[2]), parseFloat(p[3])]);
    } else if (line.startsWith('vt ')) {
      var p = line.split(/\s+/);
      texcoords.push([parseFloat(p[1]), parseFloat(p[2])]);
    } else if (line.startsWith('f ')) {
      var p = line.split(/\s+/).slice(1);
      // Triangulate face (fan triangulation for quads/ngons)
      var faceVerts = [];
      for (var pi = 0; pi < p.length; pi++) {
        var ids = p[pi].split('/');
        var vi = parseInt(ids[0]) - 1;
        var ti = ids.length > 1 && ids[1] !== '' ? parseInt(ids[1]) - 1 : -1;
        var ni = ids.length > 2 && ids[2] !== '' ? parseInt(ids[2]) - 1 : -1;
        faceVerts.push({ vi: vi, ti: ti, ni: ni });
      }
      for (var i = 1; i < faceVerts.length - 1; i++) {
        var tri = [faceVerts[0], faceVerts[i], faceVerts[i + 1]];
        for (var ti2 = 0; ti2 < 3; ti2++) {
          var v = tri[ti2];
          var vPos = verts[v.vi] || [0, 0, 0];
          outPos.push(vPos[0], vPos[1], vPos[2]);

          if (v.ni >= 0 && norms[v.ni]) {
            outNorm.push(norms[v.ni][0], norms[v.ni][1], norms[v.ni][2]);
          } else {
            outNorm.push(0, 1, 0);
          }
          if (v.ti >= 0 && texcoords[v.ti]) {
            outUV.push(texcoords[v.ti][0], texcoords[v.ti][1]);
          } else {
            outUV.push(0, 0);
          }
          outCol.push(0.7, 0.7, 0.7);
        }
      }
    }
  }

  // If no normals were in file, compute face normals from geometry
  if (norms.length === 0) {
    for (var i = 0; i < outPos.length; i += 9) {
      var v0 = [outPos[i], outPos[i + 1], outPos[i + 2]];
      var v1 = [outPos[i + 3], outPos[i + 4], outPos[i + 5]];
      var v2 = [outPos[i + 6], outPos[i + 7], outPos[i + 8]];
      var e1 = [v1[0] - v0[0], v1[1] - v0[1], v1[2] - v0[2]];
      var e2 = [v2[0] - v0[0], v2[1] - v0[1], v2[2] - v0[2]];
      var nx = e1[1] * e2[2] - e1[2] * e2[1];
      var ny = e1[2] * e2[0] - e1[0] * e2[2];
      var nz = e1[0] * e2[1] - e1[1] * e2[0];
      var len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      nx /= len; ny /= len; nz /= len;
      for (var j = 0; j < 3; j++) {
        outNorm[i + j * 3] = nx;
        outNorm[i + j * 3 + 1] = ny;
        outNorm[i + j * 3 + 2] = nz;
      }
    }
  }

  var count = outPos.length / 3;
  console.log('OBJ loaded: ' + count + ' vertices, ' + verts.length + ' positions, ' + norms.length + ' normals');
  return createVAO(new Float32Array(outPos), new Float32Array(outNorm), new Float32Array(outUV), new Float32Array(outCol), count);
}

function loadOBJFile(event) {
  var file = event.target.files[0];
  if (!file) return;
  var reader = new FileReader();
  reader.onload = function(e) {
    g_objModel = parseOBJ(e.target.result);
    console.log('OBJ model loaded from file: ' + file.name);
  };
  reader.readAsText(file);
}
