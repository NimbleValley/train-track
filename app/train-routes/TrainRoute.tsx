import { NavLink } from "react-router";
import { TRAIN_ROUTES } from "./train-routes";
import { useScrolledPast } from "~/utils/ScrollHook";

const homeButton =
  "rounded-xl border border-gray-200 bg-white px-4 py-2 font-semibold text-black transition hover:border-gray-400 hover:shadow-md";

export function TrainRouteOverview({ lineId }: { lineId: string }) {
  // Hooks must run on every render, so this goes before any early return
  const hasScrolled = useScrolledPast(50);
  const route = TRAIN_ROUTES.find((r) => r.id === lineId);

  if (!route) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-yellow-50 px-6 text-center md:px-24">
        <h1 className="max-w-2xl text-5xl font-bold leading-tight tracking-tight text-black">
          That route isn’t on the map.
        </h1>
        <p className="max-w-md text-lg font-light text-gray-600">
          Check that the URL ends with a valid route. If something’s broken, let me know on{" "}
          <a
            href="https://github.com/NimbleValley/train-track/issues/new"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline"
          >
            GitHub
          </a>
          .
        </p>
        <NavLink to="/" className={homeButton}>
          Back home
        </NavLink>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-yellow-50 text-black">

      <header
        className={`fixed inset-x-0 top-0 z-30 flex h-24 items-center justify-center border-b px-4 transition duration-500 md:px-24 ${
          hasScrolled ? "border-gray-200 bg-yellow-50/95 backdrop-blur" : "border-transparent"
        }`}
      >
        <NavLink to="/" className={`absolute left-4 md:left-24 ${homeButton}`}>
          Back home
        </NavLink>
        <span
          className={`hidden text-2xl font-bold tracking-tight transition duration-500 sm:block ${
            hasScrolled ? "opacity-100" : "opacity-0"
          }`}
        >
          {route.name}
        </span>
      </header>

      <main className="px-4 pt-24 md:px-24">{route.element()}</main>

      <footer className="flex justify-center gap-4 py-4">
        <span>Built by Mason McManus</span>
        <span aria-hidden="true">||</span>
        <a
          href="https://github.com/NimbleValley/train-track"
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:underline"
        >
          GitHub
        </a>
      </footer>
    </div>
  );
}