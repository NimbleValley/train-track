import { NavLink } from "react-router";
import { UP_LBU53 } from "./UP_LBU53";

export function TrainRouteOverview({lineId}: {lineId: string}) {
  if (lineId !== "UP_LBU53") {
    return (
      <main className="relative flex flex-col gap-10 min-h-screen items-center justify-center overflow-hidden pt-16 pb-4">

      <NavLink to="/" className="fixed top-10 left-10 transition hover:scale-x-105 cursor-pointer bg-gray-500/10 border-2 border-gray-500 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded">
        Back Home
      </NavLink>
      
      <h1 className="text-5xl font-semibold text-center">That's a unique train route! It does not exist on our website.</h1>
      <h3 className="text-lg text-center">Make sure the url ends with a valid route. If this happened by mistake, let us know on GitHub.</h3>

    </main>
    );
  }

  return (
    <main className="relative flex flex-col min-h-screen items-center justify-center overflow-hidden pt-16 pb-4">

      <NavLink to="/" className="fixed top-10 left-10 transition hover:scale-x-105 cursor-pointer bg-gray-500/10 border-2 border-gray-500 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded">
        Back Home
      </NavLink>
      
      {lineId === "UP_LBU53" && <UP_LBU53 />}

    </main>
  );
}