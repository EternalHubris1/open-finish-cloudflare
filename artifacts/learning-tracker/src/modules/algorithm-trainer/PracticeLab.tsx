import { lazy, Suspense } from "react";
import { useRoute, useSearch } from "wouter";
import Study from "../learning-sprints/Study";
import "./trainer.css";

const Trainer = lazy(() => import("./Trainer"));

const tracks = ["path", "data", "math", "due"] as const;
export type PracticeTrack = (typeof tracks)[number];

export default function PracticeLab() {
  const search = new URLSearchParams(useSearch());
  const [, params] = useRoute("/algorithms/:track");
  const track = tracks.find((id) => id === params?.track);
  const task = search.get("task");
  // The study home owns the track links.
  if (track || task) {
    return (
      <Suspense
        fallback={
          <p className="algorithm-room" role="status">
            Открываем практику…
          </p>
        }
      >
        <Trainer key={track ?? "task"} initialTrack={track} />
      </Suspense>
    );
  }

  return <Study />;
}
