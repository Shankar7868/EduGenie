import { useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Stars, Float, Sphere, MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';

function InteractiveScene({ isChatMode, scrollYProgress }) {
  const group = useRef();
  const { mouse } = useThree();
  
  useFrame((state) => {
    if (!group.current) return;
    
    // Smoothly interpolate the entire 3D group's rotation towards the mouse position for a stunning parallax effect
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, (mouse.y * Math.PI) / 8, 0.05);
    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, (mouse.x * Math.PI) / 8, 0.05);

    // If scrollYProgress is provided, link the camera's Z position to the scroll wheel (fly-through effect)
    if (scrollYProgress) {
      const scrollZ = 10 - scrollYProgress.get() * 25; // Fly dramatically from z=10 to z=-15
      state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, scrollZ, 0.08);
    }
  });

  return (
    <group ref={group}>
      {/* Dense, slowly drifting starfield */}
      <Stars 
        radius={50} 
        depth={50} 
        count={isChatMode ? 1500 : 4000} 
        factor={isChatMode ? 2 : 4} 
        saturation={0} 
        fade 
        speed={0.5} 
      />
      
      {/* Floating 3D Orbs (Only on Home Page) */}
      {!isChatMode && (
        <>
          <Float speed={2} rotationIntensity={1.5} floatIntensity={2} position={[5, 2, -5]}>
            <Sphere args={[1.2, 64, 64]}>
              <MeshDistortMaterial color="#6366f1" distort={0.5} speed={2} roughness={0.2} metalness={0.8} opacity={0.6} transparent />
            </Sphere>
          </Float>
          
          <Float speed={1.5} rotationIntensity={2} floatIntensity={1.5} position={[-6, -3, -8]}>
            <Sphere args={[1.8, 64, 64]}>
              <MeshDistortMaterial color="#10b981" distort={0.4} speed={1.5} roughness={0.1} metalness={0.9} opacity={0.5} transparent />
            </Sphere>
          </Float>
          
          <Float speed={3} rotationIntensity={1} floatIntensity={3} position={[3, -5, -4]}>
            <Sphere args={[0.8, 64, 64]}>
              <MeshDistortMaterial color="#ec4899" distort={0.6} speed={3} roughness={0.3} metalness={0.7} opacity={0.4} transparent />
            </Sphere>
          </Float>
        </>
      )}
    </group>
  );
}

export default function ThreeBackground({ isChatMode = false, scrollYProgress }) {
  return (
    <div className="fixed inset-0 z-[-1] pointer-events-none w-full h-screen opacity-60 dark:opacity-40">
      <Canvas 
        camera={{ position: [0, 0, 10], fov: 45 }} 
        style={{ pointerEvents: 'none' }}
        eventSource={document.body}
        eventPrefix="client"
      >
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1.5} />
        <directionalLight position={[-10, -10, -5]} intensity={1} color="#6366f1" />
        <InteractiveScene isChatMode={isChatMode} scrollYProgress={scrollYProgress} />
      </Canvas>
    </div>
  );
}
