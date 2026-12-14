type SparkProps = {
  values: number[];
  tone: string;
  className?: string;
  marks?: { index: number; label: string }[];
};

const WIDTH = 140;
const HEIGHT = 40;
const PAD = 5;

export function Spark({ values, tone, className, marks = [] }: SparkProps) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const step = WIDTH / (values.length - 1);
  const points = values.map((value, index) => ({
    x: index * step,
    y: HEIGHT - PAD - ((value - min) / span) * (HEIGHT - PAD * 2),
  }));
  const d = points.map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(' ');

  return (
    <div className={`spark-box ${tone}${className ? ` ${className}` : ''}`}>
      <svg className="spark" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d={d} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" pathLength={1} />
      </svg>
      {marks.map((mark) => {
        const point = points[mark.index];
        const others = marks.filter((other) => other.index !== mark.index).map((other) => points[other.index].y);
        const above = others.every((y) => point.y < y || (point.y === y && mark.index > 0 && mark.index === values.length - 1));
        return (
          <span
            key={mark.index}
            className={`spark-dot${mark.index === values.length - 1 ? ' is-now' : ''}${above ? ' tag-up' : ' tag-down'}`}
            style={{ left: `${(point.x / WIDTH) * 100}%`, top: `${(point.y / HEIGHT) * 100}%` }}
            aria-hidden="true"
          >
            <span className="spark-tag fig">{mark.label}</span>
          </span>
        );
      })}
    </div>
  );
}
