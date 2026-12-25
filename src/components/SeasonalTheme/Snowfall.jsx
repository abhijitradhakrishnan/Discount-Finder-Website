
const snowflakes = Array.from({ length: 100 }, (_, index) => ({
  id: index,
  left: `${(index * 37) % 100}%`,
  delay: `${-((index * 7) % 25)}s`,
  duration: `${9 + ((index * 13) % 17)}s`,
  size: `${5 + ((index * 11) % 13)}px`,
  opacity: 0.35 + ((index * 7) % 60) / 100,
  drift: `${((index * 17) % 100) - 50}px`,
}));

function Snowfall() {
  return (
    <div className="snowfall" aria-hidden="true">
      {snowflakes.map((flake) => (
        <span
          key={flake.id}
          className="snowflake"
          style={{
            left: flake.left,
            animationDelay: flake.delay,
            animationDuration: flake.duration,
            fontSize: flake.size,
            opacity: flake.opacity,
            "--snow-drift": flake.drift,
          }}
        >
          ❄
        </span>
      ))}
    </div>
  );
}

export default Snowfall;
