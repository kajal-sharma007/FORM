import plan from "@/config/floor-plan.json";
import type { PlanWall, Study, StudyPlan } from "@/config/studies";

import { RoomPins } from "./PlanMap";

const scale = 24;
const x = (value: number) => 335 + value * scale;
const y = (value: number) => 233 + value * scale;

const doorArc = (ax: number, az: number, bx: number, bz: number) => {
  const radius = Math.hypot(bx - ax, bz - az) * scale;
  return `M ${x(bx)} ${y(bz)} A ${radius} ${radius} 0 0 0 ${x(ax) + (bz - az) * scale} ${y(az) - (bx - ax) * scale}`;
};

function PlanWalls({ walls }: { walls: readonly PlanWall[] }) {
  return (
    <>
      {walls.map(({ from, to, openings }, index) => {
        const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
        const point = (t: number) => [x(from[0] + (to[0] - from[0]) * t / length), y(from[1] + (to[1] - from[1]) * t / length)];
        const cuts = [0, ...openings.flatMap(([start, end]) => [Number(start), Number(end)]), length];
        return (
          <g key={index} className="drawing__wall-run">
            {cuts.slice(0, -1).map((cut, i) => {
              const [a, b] = point(cut);
              const [c, d] = point(cuts[i + 1]);
              return <path key={i} pathLength="1" d={`M${a} ${b}L${c} ${d}`} stroke={i % 2 ? "#847d6b" : "#34352c"} strokeWidth={i % 2 ? 1.2 : 5} fill="none" />;
            })}
            {openings.map(([a, b, , , kind], i) => {
              if (kind !== "entry" && kind !== "opening") return null;
              const [px, py] = point(Number(a));
              const [qx, qy] = point(Number(b));
              const ax = (px - 335) / scale;
              const az = (py - 233) / scale;
              const bx = (qx - 335) / scale;
              const bz = (qy - 233) / scale;
              return <g key={i} fill="none" stroke="#706452" strokeWidth=".7">
                <path d={doorArc(ax, az, bx, bz)} />
                <path d={`M${px} ${py}l${qy-py} ${px-qx}`} />
              </g>;
            })}
          </g>
        );
      })}
    </>
  );
}

function CourtyardDrawing() {
  return (
    <>
      <rect x="55" y="58" width="570" height="405" fill="url(#drafting-grid)" opacity=".56" />
      <g stroke="#9b9380" strokeWidth=".45" strokeDasharray="3 5" fill="none">
        {[x(-8.6), x(-0.8), x(4.5), x(9.1)].map((value) => <path key={value} d={`M${value} 70v364`} />)}
        {[y(-5.2), y(-2.55), y(4.2), y(8.1)].map((value) => <path key={value} d={`M85 ${value}H604`} />)}
        <rect x="95" y="86" width="482" height="354" />
      </g>
      <rect x={x(-9.6)} y={y(-5.7)} width={19.7 * scale} height={14.6 * scale} fill="#e9e1cc" stroke="#a99e84" strokeWidth=".65" />
      <rect x={x(-0.8)} y={y(-2.55)} width={5.3 * scale} height={6.75 * scale} fill="url(#paving)" />
      <rect x={x(-9.6)} y={y(4.2)} width={19.7 * scale} height={4.7 * scale} fill="url(#paving)" />
      {plan.areas.map((area) => (
        <rect key={area.name} x={x(area.bounds[0])} y={y(area.bounds[1])}
          width={(area.bounds[2] - area.bounds[0]) * scale} height={(area.bounds[3] - area.bounds[1]) * scale}
          fill={area.surface === "oak" ? "url(#decking)" : "#ece5d2"} />
      ))}
      <PlanWalls walls={plan.walls} />
      <g fill="none" stroke="#706755" strokeWidth="1">
        <rect x={x(-7.9)} y={y(-4.9)} width={126} height={14} />
        <path d={`M${x(-7.2)} ${y(-4.9)}v14m18-14v14m18-14v14m18-14v14m18-14v14m18-14v14`} />
        <rect x={x(-4.15)} y={y(-3.28)} width={48} height={22} rx="3" />
        {[0, 1, 2].map((i) => <g key={i}><rect x={x(-4) + i * 14} y={y(-3.7)} width="10" height="9" rx="2" /><rect x={x(-4) + i * 14} y={y(-2.18)} width="10" height="9" rx="2" /></g>)}
        <rect x={x(-6.5)} y={y(-0.7)} width="58" height="21" rx="3" /><path d={`M${x(-6.5)} ${y(-0.4)}h58m-39 0v13m19-13v13`} />
        <rect x={x(-6.05)} y={y(0.58)} width="33" height="16" rx="2" />
        <rect x={x(-7.02)} y={y(-0.86)} width="84" height="70" strokeDasharray="2 2" />
        <rect x={x(6.5)} y={y(-1.45)} width="51" height="43" rx="2" />
        <rect x={x(8.12)} y={y(-1.26)} width="9" height="17" rx="2" />
        <rect x={x(8.12)} y={y(-0.48)} width="9" height="17" rx="2" />
        <rect x={x(8.13)} y={y(-4.88)} width="18" height="22" />
        <ellipse cx={x(6.1)} cy={y(-4.73)} rx="9" ry="6" />
        <rect x={x(plan.pool[0])} y={y(plan.pool[1])} width={(plan.pool[2]-plan.pool[0])*scale} height={(plan.pool[3]-plan.pool[1])*scale} fill="#c6d0c0" />
        <rect x={x(plan.pool[0]) + 4} y={y(plan.pool[1]) + 4} width="261" height="47" strokeWidth=".5" />
        <path d={`M${x(-2.1)} ${y(6.7)}h260m-260 9h260m-260 9h260`} opacity=".32" />
        <circle cx={x(2)} cy={y(1.55)} r="28" strokeDasharray="2 2" />
        <path d={`M${x(2)-33} ${y(1.55)}h66m-33-33v66`} strokeWidth=".5" />
        <circle cx={x(2)} cy={y(1.55)} r="6" fill="#a49874" />
      </g>
      <g className="drawing__labels">
        {plan.areas.map(({ name, label, size }) => <g key={name}>
          <text x={x(label[0])} y={y(label[1])} textAnchor="middle">{name.toUpperCase()}</text>
          <text className="drawing__measure" x={x(label[0])} y={y(label[1])+11} textAnchor="middle">{size}</text>
        </g>)}
        <text x={x(1.85)} y={y(-0.55)} textAnchor="middle">COURTYARD</text>
        <text x={x(3.2)} y={y(7.1)} textAnchor="middle">REFLECTING POOL</text>
        <text x={x(-6.9)} y={y(5.38)} textAnchor="middle">ENTRY</text>
      </g>
      <g stroke="#625c4e" fill="none" strokeWidth=".55">
        <path d={`M${x(-8.6)} 79H${x(9.1)}m-425-4v8m425-8v8M106 ${y(-5.2)}v${9.4*scale}m-4 0h8m-8-${9.4*scale}h8`} />
        <path d="M599 111v-25l-6 12m6-12 6 12" strokeWidth="1" />
        <path d="M145 447h48m-48-3v6m24-6v6m24-6v6" />
      </g>
      <g className="drawing__measure">
        <text x="342" y="74" textAnchor="middle">17 700</text>
        <text x="100" y="221" transform="rotate(-90 100 221)">9 400</text>
        <text x="599" y="81" textAnchor="middle">N</text>
        <text x="200" y="450">2 m</text>
        <text x="562" y="450">1 : 100</text>
      </g>
    </>
  );
}

function areaSize(bounds: readonly number[]) {
  return ((bounds[2] - bounds[0]) * (bounds[3] - bounds[1])).toFixed(1);
}

function roomBox(bounds: readonly number[]) {
  return { x: x(bounds[0]), y: y(bounds[1]), width: (bounds[2]-bounds[0])*scale, height: (bounds[3]-bounds[1])*scale };
}

function StudioDrawing({ plan }: { plan: StudyPlan }) {
  return (
    <>
      <rect x="55" y="58" width="570" height="405" fill="url(#drafting-grid)" opacity=".56" />
      <rect {...roomBox(plan.site)} fill="#e8dfca" stroke="#a99e84" strokeWidth=".65" />
      {plan.yards.map(({name,bounds}) => (
        <rect key={name} {...roomBox(bounds)} fill="url(#paving)" stroke="#a49b83" strokeWidth=".5" />
      ))}
      {plan.areas.map(({name,bounds,surface}) => (
        <rect key={name} {...roomBox(bounds)} fill={surface === "oak" ? "url(#decking)" : "#ece5d2"} />
      ))}
      <g stroke="#9b9380" strokeDasharray="3 4" fill="none" strokeWidth=".5">
        <rect x={x(plan.site[0]) - 11} y={y(plan.site[1]) - 9}
          width={(plan.site[2]-plan.site[0])*scale + 22} height={(plan.site[3]-plan.site[1])*scale + 18} />
        <path d={`M88 ${y(0)}h510M335 79v343`} />
      </g>
      <PlanWalls walls={plan.walls} />
      <g fill="none" stroke="#6d6451" strokeWidth=".85">
        {plan.symbols.map(({ kind,bounds },index) => {
          const box = roomBox(bounds);
          if (kind === "tree") {
            const cx = box.x + box.width / 2;
            const cy = box.y + box.height / 2;
            return <g key={index}><ellipse cx={cx} cy={cy} rx={box.width/2} ry={box.height/2} strokeDasharray="2 2" />
              <circle cx={cx} cy={cy} r="3.5" fill="#a49874" /></g>;
          }
          return <g key={index}>
            <rect {...box} rx={kind==="table" || kind==="sofa" ? 3 : .7} />
            {kind==="sofa" && <path d={`M${box.x} ${box.y+5}h${box.width}m-${box.width/2} 0v${box.height-5}`} />}
            {kind==="bed" && <>
              <rect x={box.x+box.width-12} y={box.y+2} width="9" height={box.height/2-3} rx="2" />
              <rect x={box.x+box.width-12} y={box.y+box.height/2+1} width="9" height={box.height/2-3} rx="2" />
            </>}
            {kind==="joinery" && <path d={`M${box.x + box.width/2} ${box.y}v${box.height}`} />}
          </g>;
        })}
      </g>
      <g className="drawing__labels" textAnchor="middle">
        {plan.areas.map(({ name, label, bounds }) => <g key={name}>
          <text x={x(label[0])} y={y(label[1])}>{name.toUpperCase()}</text>
          <text className="drawing__measure" x={x(label[0])} y={y(label[1])+10}>{`${areaSize(bounds)} m²`}</text>
        </g>)}
        {plan.yards.map(({name,label}) => <text key={name} x={x(label[0])} y={y(label[1])}>{name}</text>)}
      </g>
      <g fill="none" stroke="#625c4e" strokeWidth=".55">
        <path d={`M${x(plan.site[0])} 101H${x(plan.site[2])}M${x(plan.site[0])} 97v8M${x(plan.site[2])} 97v8`} />
        <path d="M595 125v-25l-6 12m6-12 6 12" strokeWidth="1" />
        <path d="M145 421h48m-48-3v6m24-6v6m24-6v6" />
      </g>
      <g className="drawing__measure">
        <text x="335" y="96" textAnchor="middle">{`${Math.round((plan.site[2]-plan.site[0])*1000)} mm`}</text>
        <text x="595" y="95" textAnchor="middle">N</text>
        <text x="201" y="424">2 m</text>
        <text x="557" y="424">1 : 100</text>
      </g>
    </>
  );
}

export function DrawingSheet({ study, replaced }: { study: Study; replaced: boolean }) {
  return (
    <figure className="drawing-sheet" data-replaced={replaced}>
      <div className="drawing-sheet__edge">
        <div className="drawing-sheet__masthead">
          <span>FORM. / DESIGN STUDY</span><span>DRAWING {study.sheet}</span>
        </div>
        <div className="plan-interactive">
          <svg viewBox="55 58 570 405" role="img" aria-labelledby="drawing-title drawing-description" className="drawing">
            <title id="drawing-title">{`${study.name} ground floor plan`}</title>
            <desc id="drawing-description">{study.note}</desc>
            <defs>
              <pattern id="drafting-grid" width="12" height="12" patternUnits="userSpaceOnUse">
                <path d="M12 0H0V12" fill="none" stroke="#8a8574" strokeWidth=".32" />
              </pattern>
              <pattern id="paving" width="14" height="14" patternUnits="userSpaceOnUse">
                <path d="M14 0H0V14" fill="none" stroke="#817b68" strokeWidth=".42" />
              </pattern>
              <pattern id="decking" width="9" height="9" patternUnits="userSpaceOnUse">
                <path d="M0 0V9M0 4H9" fill="none" stroke="#928672" strokeWidth=".33" />
              </pattern>
            </defs>
            {study.plan ? <StudioDrawing plan={study.plan} /> : <CourtyardDrawing />}
          </svg>
          <RoomPins study={study} />
        </div>
        <figcaption className="drawing-sheet__caption">
          <div><span>SELECT A STOP TO EXPLORE</span><strong>{study.name}</strong></div>
          <div className="drawing-sheet__scale"><span>GROUND FLOOR PLAN</span><strong>{study.sheet}</strong></div>
        </figcaption>
      </div>
    </figure>
  );
}
