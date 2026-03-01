// shaders.js - GLSL shader source code

var VSHADER_SOURCE = `
  precision mediump float;

  attribute vec4 a_Position;
  attribute vec3 a_Normal;
  attribute vec2 a_UV;
  attribute vec3 a_Color;

  uniform mat4 u_ModelMatrix;
  uniform mat4 u_ViewMatrix;
  uniform mat4 u_ProjMatrix;
  uniform mat4 u_NormalMatrix;

  varying vec3 v_Normal;
  varying vec3 v_WorldPos;
  varying vec2 v_UV;
  varying vec3 v_Color;

  void main() {
    vec4 worldPos = u_ModelMatrix * a_Position;
    v_WorldPos = worldPos.xyz;
    v_Normal = normalize(mat3(u_NormalMatrix) * a_Normal);
    v_UV = a_UV;
    v_Color = a_Color;
    gl_Position = u_ProjMatrix * u_ViewMatrix * worldPos;
  }
`;

var FSHADER_SOURCE = `
  precision mediump float;

  varying vec3 v_Normal;
  varying vec3 v_WorldPos;
  varying vec2 v_UV;
  varying vec3 v_Color;

  uniform bool u_UseLighting;
  uniform bool u_ShowNormals;
  uniform bool u_UseTexture;
  uniform sampler2D u_Sampler;

  // Point light
  uniform bool u_PointLightOn;
  uniform vec3 u_LightPos;
  uniform vec3 u_LightColor;

  // Spot light
  uniform bool u_SpotLightOn;
  uniform vec3 u_SpotPos;
  uniform vec3 u_SpotDir;
  uniform float u_SpotCutoff;

  uniform vec3 u_CameraPos;
  uniform vec3 u_AmbientColor;

  void main() {
    vec3 normal = normalize(v_Normal);

    // Show normals mode
    if (u_ShowNormals) {
      gl_FragColor = vec4(normal * 0.5 + 0.5, 1.0);
      return;
    }

    // Base color
    vec3 baseColor;
    if (u_UseTexture) {
      baseColor = texture2D(u_Sampler, v_UV).rgb;
    } else {
      baseColor = v_Color;
    }

    if (!u_UseLighting) {
      gl_FragColor = vec4(baseColor, 1.0);
      return;
    }

    // Phong lighting
    vec3 ambient = u_AmbientColor * baseColor;
    vec3 totalDiffuse = vec3(0.0);
    vec3 totalSpecular = vec3(0.0);

    vec3 viewDir = normalize(u_CameraPos - v_WorldPos);

    // Point light contribution
    if (u_PointLightOn) {
      vec3 lightDir = normalize(u_LightPos - v_WorldPos);
      float dist = length(u_LightPos - v_WorldPos);
      float attenuation = 1.0 / (1.0 + 0.009 * dist + 0.0032 * dist * dist);

      float diff = max(dot(normal, lightDir), 0.0);
      totalDiffuse += u_LightColor * diff * attenuation;

      vec3 reflectDir = reflect(-lightDir, normal);
      float spec = pow(max(dot(viewDir, reflectDir), 0.0), 32.0);
      totalSpecular += u_LightColor * spec * 0.5 * attenuation;
    }

    // Spot light contribution
    if (u_SpotLightOn) {
      vec3 spotLightDir = normalize(u_SpotPos - v_WorldPos);
      float dist = length(u_SpotPos - v_WorldPos);
      float attenuation = 1.0 / (1.0 + 0.009 * dist + 0.0032 * dist * dist);

      float theta = dot(spotLightDir, normalize(-u_SpotDir));
      float cutoff = cos(radians(u_SpotCutoff));
      float outerCutoff = cos(radians(u_SpotCutoff + 5.0));
      float epsilon = cutoff - outerCutoff;
      float intensity = clamp((theta - outerCutoff) / epsilon, 0.0, 1.0);

      if (theta > outerCutoff) {
        float diff = max(dot(normal, spotLightDir), 0.0);
        totalDiffuse += vec3(0.8, 0.9, 1.0) * diff * intensity * attenuation;

        vec3 reflectDir = reflect(-spotLightDir, normal);
        float spec = pow(max(dot(viewDir, reflectDir), 0.0), 32.0);
        totalSpecular += vec3(0.8, 0.9, 1.0) * spec * 0.5 * intensity * attenuation;
      }
    }

    vec3 result = ambient + totalDiffuse * baseColor + totalSpecular;
    gl_FragColor = vec4(clamp(result, 0.0, 1.0), 1.0);
  }
`;
