import map from "./UP Shoreline 53.svg";

export function UP_LBU53() {   
    return (
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden pt-16 pb-4">
            <div className="relative z-10 flex flex-1 flex-col lg:flex-row items-center gap-16 min-h-0">
                <div className="max-w-[900px] w-full space-y-6 px-4 flex flex-col items-center text-center">
                    <h1 className="text-3xl text-center"><span className="font-bold">UP LBU53</span></h1>
                    <p className="text-lg text-center">This line is a part of Union Pacific's rail network. It runs along the shore of Lake Michigan for a stretch, hence its name. It originates in Butler and terminates in Sheboygan. Generally, this line is active most nights with the local train passing through late and heading back early in the morning. Coal also periodically runs through this line, although its schedule is sporadic and it can be weeks between loads.</p>
                </div>
                <img src={map} alt="UP LBU53 Route Map" className="w-full max-h-[600px] h-auto" />
            </div>
        </main>
    );
}