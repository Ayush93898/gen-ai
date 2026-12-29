export default function PrismLighting({ lightMode = false }) {
  return (
    <>
      <ambientLight intensity={lightMode ? 0.95 : 0.45} color={lightMode ? "#f8fafc" : "#cbd5e1"} />
      <directionalLight
        position={[4.5, 5.5, 4.0]}
        intensity={lightMode ? 1.15 : 1.6}
        color="#f8fafc"
      />
      <pointLight
        position={[-4.5, 1.5, 3.0]}
        intensity={lightMode ? 0.6 : 1.35}
        distance={14}
        color="#5b7cfa"
      />
      <pointLight
        position={[3.8, -2.5, 2.2]}
        intensity={lightMode ? 0.35 : 0.75}
        distance={12}
        color="#f0b464"
      />
    </>
  );
}
