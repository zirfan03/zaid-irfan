uniform sampler2D tDiffuse;
uniform float uInvert;
uniform float uBrightness;
uniform float uContrast;
uniform float uSaturation;
uniform float uHue;
uniform vec3 uTint;
uniform float uTintStrength;

varying vec2 vUv;

vec3 hueShift(vec3 color, float angle)
{
    const vec3 k = vec3(0.57735);
    float c = cos(angle);
    float s = sin(angle);
    return color * c + cross(k, color) * s + k * dot(k, color) * (1.0 - c);
}

void main()
{
    vec4 texel = texture2D(tDiffuse, vUv);
    vec3 color = texel.rgb;

    color = hueShift(color, uHue);

    float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
    color = mix(vec3(luma), color, uSaturation);

    color = (color - 0.5) * uContrast + 0.5;
    color += uBrightness;

    color = mix(color, color * uTint, uTintStrength);

    color = clamp(color, 0.0, 1.0);
    color = mix(color, 1.0 - color, uInvert);

    gl_FragColor = vec4(color, texel.a);
}