import { NavLink } from "react-router";
import { UP_LBU53 } from "./UP_LBU53";
import { TRAIN_ROUTES } from "./train-routes";

export function TrainRouteOverview({ lineId }: { lineId: string }) {
  if (!TRAIN_ROUTES.find((route) => route.id === lineId)) {
    return (
      <main className="relative flex flex-col gap-10 min-h-screen items-center justify-center overflow-hidden pt-16 pb-4">

        <h1 className="text-5xl font-semibold text-center">That's a unique train route! It does not exist on my website.</h1>
        <h3 className="text-lg text-center">Make sure the url ends with a valid route. If this happened by mistake, let me know on <a href="https://github.com/NimbleValley/train-track/issues/new" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">GitHub</a>.</h3>
        <NavLink to="/" className=" transition hover:scale-x-105 cursor-pointer bg-gray-500/10 border-2 border-gray-500 hover:bg-gray-500 text-black hover:text-white font-bold py-2 px-4 rounded">
          Back Home
        </NavLink>


        <div className="select-none fixed select-none left-0 top-0 bottom-0 w-16 overflow-hidden flex items-center justify-center">
        <div
          className=" whitespace-nowrap text-4xl font-light text-center text-black"
          style={{ writingMode: 'sideways-lr' }}
        >
          <h1 className="[word-spacing:0.5rem]">ERROR || UNKNOWN TRAIN ROUTE || ERROR || UNKNOWN TRAIN ROUTE || ERROR || UNKNOWN TRAIN ROUTE || ERROR || UNKNOWN TRAIN ROUTE || ERROR || UNKNOWN TRAIN ROUTE ||</h1>
        </div>
      </div>

      <div className="fixed right-0 top-0 bottom-0 w-16 overflow-hidden flex items-center justify-center select-none">
        <div
          className=" whitespace-nowrap text-4xl font-light text-center text-black"
          style={{ writingMode: 'vertical-rl' }}
        >
          <h1 className="[word-spacing:0.5rem]">ERROR || UNKNOWN TRAIN ROUTE || ERROR || UNKNOWN TRAIN ROUTE || ERROR || UNKNOWN TRAIN ROUTE || ERROR || UNKNOWN TRAIN ROUTE || ERROR || UNKNOWN TRAIN ROUTE ||</h1>
        </div>
      </div>


      </main>
    );
  }

  return (
    <main className="relative flex flex-col min-h-screen items-center justify-center overflow-hidden pt-16 pb-4">

      <NavLink to="/" className="fixed z-1000 top-10 left-10 transition hover:scale-x-105 cursor-pointer bg-gray-500/10 border-2 border-gray-500 hover:bg-gray-500 text-black hover:text-white font-bold py-2 px-4 rounded">
        Back Home
      </NavLink>

      {TRAIN_ROUTES.find((route) => route.id === lineId)?.element()}
    </main>
  );
}