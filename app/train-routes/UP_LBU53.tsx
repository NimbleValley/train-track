import InteractiveTrainMap from "~/utils/InteractiveTrainMap";
import CrossingDetails from "~/utils/CrossingDetails";
import map from "./UP_Shoreline/UP Shoreline 53.svg?raw";
import data from "./UP_Shoreline/train_movements.json";
import { useEffect, useState } from "react";
import { crossings } from "./UP_Shoreline/UP_Crossings";

const cities = [
    'Mequon',
    'Grafton',
    'Sheboygan',
]

export function UP_LBU53() {
    const [selectedCrossing, setSelectedCrossing] = useState<CrossingType | null>(null);
    const currentCity = useState<(typeof cities)[number]>('Mequon');

    useEffect(() => {
        console.log(data);
    }, [data]);

    return (
        <>
            <main className="relative flex min-h-screen items-center justify-center overflow-hidden pt-16 pb-4">
                <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center gap-16 lg:flex-row">
                    <div className="flex w-full max-w-[900px] flex-col items-center space-y-6 px-4 text-center">
                        <h1 className="text-center text-3xl"><span className="font-bold">UP LBU53</span></h1>
                        <p className="text-center text-lg">This line is a part of Union Pacific's rail network. It runs along the shore of Lake Michigan for a stretch, hence its name. It originates in Butler and terminates in Sheboygan. Generally, this line is active most nights with the local train (LBU53, or '53') passing through at night and heading back early in the morning. Coal also periodically runs through this line, although its schedule is sporadic and it can be weeks between loads.</p>
                    </div>
                    {/*}
                    <img src={map} alt="UP LBU53 Route Map" className="w-full max-h-[600px] h-auto" />
                    */}
                    <div className="h-[80vh] max-h-[600px] min-h-[360px] w-full">
                        <InteractiveTrainMap
                            svgMarkup={map}
                            crossings={crossings}
                            onSelectCrossing={setSelectedCrossing}
                        />
                    </div>
                </div>
            </main>
            <CrossingDetails
                crossing={selectedCrossing}
                activity={data}
                onClose={() => setSelectedCrossing(null)}
            />
        </>
    );
}