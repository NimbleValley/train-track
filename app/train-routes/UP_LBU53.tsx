import InteractiveTrainMap from "~/utils/InteractiveTrainMap";
import CrossingDetails from "~/utils/CrossingDetails";
import map from "./UP_Shoreline/UP Shoreline 53.svg?raw";
import data from "./UP_Shoreline/train_movements.json";
import { useEffect, useState } from "react";
import { crossings } from "./UP_Shoreline/UP_Crossings";

export function UP_LBU53() {
    const [selectedCrossing, setSelectedCrossing] = useState<CrossingType | null>(null);

    useEffect(() => {
        console.log(data);
    }, [data]);

    return (
        <>
            <section className="mx-auto flex max-w-6xl flex-col items-center gap-12 py-12 lg:flex-row lg:items-center">
                <div className="w-full lg:w-2/5">
                    <h1 className="text-5xl font-bold leading-tight tracking-tight">UP Shoreline Subdivision</h1>
                    <p className="mt-2 text-lg font-light text-gray-600">Home of the LBU53</p>
                    <p className="mt-6 rounded-xl border border-gray-200 bg-white p-5 leading-relaxed text-gray-700">
                        This line is a part of Union Pacific’s rail network. It runs along the shore of Lake Michigan for a stretch, hence its name. It originates in Butler and terminates in Sheboygan. Generally, this line is active most nights with the local train (LBU53, or ’53’) passing through at night and heading back early in the morning. Coal also periodically runs through this line, although its schedule is sporadic and it can be weeks between loads.
                    </p>
                </div>

                {/* Same taped-photo frame as the home page, kept level so the map stays easy to use */}
                <figure className="relative w-full bg-white p-3 shadow-xl lg:w-3/5">
                    <div aria-hidden="true" className="pointer-events-none absolute -top-4 left-1/2 z-10 h-8 w-28 -translate-x-1/2 rotate-1 bg-amber-300/70" />
                    <div className="h-[70vh] max-h-[600px] min-h-[360px] w-full overflow-hidden">
                        <InteractiveTrainMap
                            svgMarkup={map}
                            crossings={crossings}
                            onSelectCrossing={setSelectedCrossing}
                        />
                    </div>
                    <figcaption className="pt-3 text-center text-2xl" style={{ fontFamily: '"Comic Sans MS", "Comic Neue", cursive' }}>
                        UP LBU53 route map
                    </figcaption>
                </figure>
            </section>
            <CrossingDetails
                crossing={selectedCrossing}
                activity={data}
                onClose={() => setSelectedCrossing(null)}
            />
        </>
    );
}