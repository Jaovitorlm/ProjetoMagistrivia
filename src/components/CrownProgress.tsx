import "./CrownProgress.css";

export default function CrownProgress({ progress }: { progress: number }) {
  return (
    <div className="crown-progress" aria-label={`${progress} de 3 coroas`}>
      {[0, 1, 2].map((i) => (
        <svg
          key={i}
          viewBox="0 0 24 20"
          width="18"
          height="16"
          className={i < progress ? "crown-filled" : "crown-empty"}
        >
          <path d="M2 6l4 3 6-7 6 7 4-3-2 11H4Z" />
        </svg>
      ))}
    </div>
  );
}
