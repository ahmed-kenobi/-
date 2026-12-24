/** موجات خفيفة متحركة خلف كل الصفحات. تتوقف لمن يفضّل تقليل الحركة. */
function wave(y: number, a: number) {
  let d = `M0 ${y}`;
  for (let i = 0; i < 4; i++) d += ` q 180 ${-a} 360 0 t 360 0`;
  return `${d} V600 H0 Z`;
}

export function Waves() {
  return (
    <div className="waves" aria-hidden="true">
      <svg viewBox="0 0 2880 600" preserveAspectRatio="none"><path d={wave(220, 140)} fill="#1d4f91" /></svg>
      <svg viewBox="0 0 2880 600" preserveAspectRatio="none"><path d={wave(330, 110)} fill="#8f1d24" /></svg>
    </div>
  );
}
