/* r128 → r187 uyum katmanı: oyunun bütün ışık ve renk ayarı r128'in eski ışık birimleriyle yapıldı.
   Aynı görünüm için: tuval dokuları sRGB, ışıklar eski birim (×π), nokta/spot ışıkta eski sönüm formülü. */
(function(){const T=window.THREE;
 const C=T.ShaderChunk,lp=C.lights_pars_begin;
 C.lights_pars_begin=lp
  .replace(/float getDistanceAttenuation\([^)]*\)\s*\{[\s\S]*?return distanceFalloff;\s*\}/,'float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {\n if ( cutoffDistance > 0.0 && decayExponent > 0.0 ) return pow( saturate( - lightDistance / cutoffDistance + 1.0 ), decayExponent );\n return 1.0;\n}')
  .replace('light.color = sunLight.color;','light.color = sunLight.color * PI;')
  .replace('light.color = directionalLight.color;','light.color = directionalLight.color * PI;')
  .replace('light.color = pointLight.color;','light.color = pointLight.color * PI;')
  .replace('light.color = spotLight.color * spotAttenuation;','light.color = spotLight.color * spotAttenuation * PI;')
  .replace(/(vec3 getAmbientLightIrradiance\( const in vec3 ambientLightColor \) \{\s*vec3 irradiance = ambientLightColor;)/,'$1 irradiance *= PI;');
 C.lights_pars_begin=C.lights_pars_begin.replace(/(vec3 getHemisphereLightIrradiance\([^)]*\) \{[\s\S]*?vec3 irradiance = mix\( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight \);)/,'$1 irradiance *= PI;');
 if(C.lights_pars_begin===lp)console.warn('three-uyum: ışık parçası değişmedi');
 class CanvasTexture extends T.CanvasTexture{constructor(...a){super(...a);this.colorSpace=T.SRGBColorSpace}}
 class PointLight extends T.PointLight{constructor(c,i,d,y){super(c,i,d,y===undefined?1:y)}}
 class SpotLight extends T.SpotLight{constructor(c,i,d,a,p,y){super(c,i,d,a,p,y===undefined?1:y)}}
 window.THREE=Object.assign({},T,{CanvasTexture,PointLight,SpotLight,PCFSoftShadowMap:T.PCFShadowMap})})();
