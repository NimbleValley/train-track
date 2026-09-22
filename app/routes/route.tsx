import { TrainRouteOverview } from "~/train-route/train-route";
import type { Route } from "./+types/home";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Train Track" },
    { name: "description", content: "Let's track some trains." },
  ];
}

export async function loader({ params }: Route.LoaderArgs) {
    console.log("Loader called with params:", params.lineId);
}

export default function TrainRoute({
  params,
}: Route.ComponentProps) {
  return <TrainRouteOverview lineId={params.lineId} />;
}
