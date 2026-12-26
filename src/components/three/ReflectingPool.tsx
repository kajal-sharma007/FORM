"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { LinearFilter, PlaneGeometry } from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import type { Journey } from "@/config/scene";

const waterShader = {
  uniforms: { color: {value:null}, tDiffuse: {value:null}, textureMatrix: {value:null} },
  vertexShader: /* glsl */`
    uniform mat4 textureMatrix;
    varying vec4 reflectionUV;
    varying vec2 surfaceUV;

    void main() {
      reflectionUV = textureMatrix * vec4(position,1.0);
      surfaceUV = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
    }
  `,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse;
    uniform vec3 color;
    varying vec4 reflectionUV;
    varying vec2 surfaceUV;

    void main() {
      vec2 ripple = vec2(sin(surfaceUV.x*89.0+surfaceUV.y*34.0),
        cos(surfaceUV.y*74.0+surfaceUV.x*47.0)) * .0017;
      vec2 uv = reflectionUV.xy / reflectionUV.w + ripple;
      vec3 reflection = texture2D(tDiffuse,uv).rgb;
      vec3 water = mix(color,reflection*vec3(.86,.95,.89),.47);
      gl_FragColor = vec4(water,1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `,
};

export function ReflectingPool({ journey, bounds }: { journey: Journey; bounds: readonly [number, number, number, number] }) {
  const width = useThree((state) => state.size.width);
  const invalidate = useThree((state) => state.invalidate);
  const narrow = width < 800;
  const water = useMemo(() => {
    const [x0,z0,x1,z1] = bounds;
    const geometry = new PlaneGeometry(x1 - x0, z1 - z0);
    const surface = new Reflector(geometry, {
      color: "#536d62", textureWidth: narrow ? 240 : 560, textureHeight: narrow ? 160 : 350,
      clipBias: .006, multisample: 0, shader: waterShader,
    });
    surface.getRenderTarget().texture.magFilter = LinearFilter;
    surface.position.set((x0 + x1) / 2, -.065, (z0 + z1) / 2);
    surface.rotation.x = -Math.PI / 2;
    surface.visible = false;
    return surface;
  }, [narrow,bounds]);
  const surface = useRef<Reflector>(null);

  useLayoutEffect(() => {
    const reflector = surface.current;
    if (!reflector) return;
    const capture = reflector.onBeforeRender;
    let lastCapture = -Infinity;
    reflector.onBeforeRender = (...args) => {
      const now = performance.now();
      // Reuse the previous reflection between captures so scroll can render at display rate.
      if (now - lastCapture < 32) {
        invalidate();
        return;
      }
      lastCapture = now;
      capture.call(reflector, ...args);
    };
    return () => { reflector.onBeforeRender = capture; };
  }, [water, invalidate]);

  useEffect(() => () => {
    water.geometry.dispose();
    water.dispose();
  }, [water]);

  useFrame(() => {
    if (surface.current) surface.current.visible = journey.progress > .825 && journey.progress < .945;
  },-1);

  return <primitive object={water} ref={surface} dispose={null} />;
}
