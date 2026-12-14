import { useEffect } from "react";

export type TrainActivity = {
    time: string;
    date: string;
    train: string;
    location: string | null;
    city: string | null;
    direction: string | null;
};

type Crossing = {
    road: string;
    name: string;
    city: string;
    milepost: string | number;
};

type CrossingDetailsProps = {
    crossing: Crossing | null;
    activity: TrainActivity[];
    onClose: () => void;
};

const directions = [
    { code: "NB", label: "Northbound", shortLabel: "N" },
    { code: "SB", label: "Southbound", shortLabel: "S" },
];

function getMinutes(value: string): number | null {
    const match = value.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
    if (!match) return null;

    let hour = Number(match[1]);
    const minute = Number(match[2]);
    if (match[3]) {
        if (hour === 12) hour = 0;
        if (match[3].toUpperCase() === "PM") hour += 12;
    }

    return hour < 24 && minute < 60 ? hour * 60 + minute : null;
}

function formatTime(minutes: number | null): string {
    if (minutes === null) return "—";
    const hour = Math.floor(minutes / 60) % 24;
    const minute = Math.round(minutes % 60);
    return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
}

function averageTime(activities: TrainActivity[]): number | null {
    const values = activities
        .map(({ time }) => getMinutes(time))
        .filter((value): value is number => value !== null);
    if (!values.length) return null;

    const angles = values.map((value) => (value / 1440) * Math.PI * 2);
    const sin = angles.reduce((sum, angle) => sum + Math.sin(angle), 0) / angles.length;
    const cos = angles.reduce((sum, angle) => sum + Math.cos(angle), 0) / angles.length;
    return ((Math.atan2(sin, cos) / (Math.PI * 2) * 1440 + 1440) % 1440);
}

function getBarOpacity(count: number, maxCount: number): string {
    if (!count) return "opacity-10";
    const ratio = count / maxCount;
    if (ratio > 0.66) return "opacity-100";
    if (ratio > 0.33) return "opacity-70";
    return "opacity-40";
}

/** A dismissible details overlay for a selected railroad crossing. */
export default function CrossingDetails({ crossing, activity, onClose }: CrossingDetailsProps) {
    useEffect(() => {
        if (!crossing) return;

        const bodyWasLocked = document.body.classList.contains("overflow-hidden");
        const htmlWasLocked = document.documentElement.classList.contains("overflow-hidden");
        document.body.classList.add("overflow-hidden");
        document.documentElement.classList.add("overflow-hidden");

        return () => {
            if (!bodyWasLocked) document.body.classList.remove("overflow-hidden");
            if (!htmlWasLocked) document.documentElement.classList.remove("overflow-hidden");
        };
    }, [crossing]);

    if (!crossing) return null;

    const crossingActivity = activity.filter(
        (entry) => entry.location?.trim().toLowerCase() === crossing.name?.trim().toLowerCase(),
    );
    const arrivals = crossingActivity.filter((entry) =>
        directions.some(({ code }) => code === entry.direction?.toUpperCase()),
    );
    const counts = directions.map(({ code }) =>
        Array.from({ length: 24 }, (_, hour) =>
            arrivals.filter((arrival) => {
                const minute = getMinutes(arrival.time);
                return arrival.direction?.toUpperCase() === code && minute !== null && Math.floor(minute / 60) === hour;
            }).length,
        ),
    );
    const maxCount = Math.max(1, ...counts.flat());

    return (
        <div
            className="fixed inset-0 z-[1000] flex justify-end bg-slate-950/50 backdrop-blur-sm"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
            role="presentation"
        >
            <section
                aria-labelledby="crossing-details-title"
                aria-modal="true"
                className="h-full max-h-dvh w-[calc(100vw-1.5rem)] max-w-[440px] overflow-y-auto bg-white text-slate-900 shadow-2xl sm:w-[440px]"
                role="dialog"
            >
                <header className="flex items-start justify-between gap-4 border-b border-slate-200 px-7 pb-5 pt-7">
                    <div>
                        <p className="mb-2 text-[11px] font-bold tracking-[0.12em] text-slate-500">
                            RAILROAD CROSSING
                        </p>
                        <h2 id="crossing-details-title" className="text-[23px] font-semibold leading-tight tracking-tight">
                            {crossing.name}
                        </h2>
                        <p className="mt-2 text-sm text-slate-500">
                            {crossing.city} <span aria-hidden="true">·</span> Milepost {crossing.milepost}
                        </p>
                    </div>
                    <button
                        aria-label="Close crossing details"
                        className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-lg bg-slate-100 text-2xl leading-none text-slate-600 hover:bg-slate-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
                        onClick={onClose}
                        type="button"
                    >
                        ×
                    </button>
                </header>

                <div className="px-7 pb-7">
                    <section aria-label="Average train arrival times" className="border-b border-slate-100 py-5">
                        <h3 className="text-sm font-semibold"><span className="font-bold text-lg">53 - </span> Average arrival time</h3>
                        <div className="mt-3 grid grid-cols-2 gap-3">
                            {directions.map(({ code, label }) => {
                                const directionArrivals = arrivals.filter(
                                    (arrival) => arrival.direction?.toUpperCase() === code,
                                );
                                return (
                                    <div key={code} className="flex flex-col gap-1 rounded-xl bg-slate-50 p-3.5">
                                        <span className="text-xs font-semibold text-slate-600">{label}</span>
                                        <strong className="text-[23px] font-semibold tracking-tight">
                                            {formatTime(averageTime(directionArrivals.filter((entry) => entry.train == '53')))}
                                        </strong>
                                        <span className="text-[11px] text-slate-400">
                                            {directionArrivals.length} recorded {directionArrivals.length === 1 ? "train" : "trains"}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                    
                    <section aria-label="Average train arrival times" className="border-b border-slate-100 py-5">
                        <h3 className="text-sm font-semibold"><span className="font-bold text-lg">Coal - </span> Average arrival time</h3>
                        <div className="mt-3 grid grid-cols-2 gap-3">
                            {directions.map(({ code, label }) => {
                                const directionArrivals = arrivals.filter(
                                    (arrival) => arrival.direction?.toUpperCase() === code,
                                );
                                return (
                                    <div key={code} className="flex flex-col gap-1 rounded-xl bg-slate-50 p-3.5">
                                        <span className="text-xs font-semibold text-slate-600">{label}</span>
                                        <strong className="text-[23px] font-semibold tracking-tight">
                                            {formatTime(averageTime(directionArrivals.filter((entry) => entry.train == 'COAL')))}
                                        </strong>
                                        <span className="text-[11px] text-slate-400">
                                            {directionArrivals.length} recorded {directionArrivals.length === 1 ? "train" : "trains"}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </section>

                    <section aria-label="Train arrivals by hour" className="border-b border-slate-100 py-5">
                        <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-bold">Train activity by hour</h3>
                            <span className="text-[11px] text-slate-400">Recorded arrivals</span>
                        </div>
                        <div className="relative mb-3 ml-5 mt-[18px]">
                            {counts.map((hourlyCounts, directionIndex) => (
                                <div
                                    key={directions[directionIndex].code}
                                    className="relative mb-2 grid h-[17px] grid-cols-[repeat(24,minmax(0,1fr))] gap-[3px]"
                                >
                                    <span className="absolute -left-5 top-0 text-[10px] font-bold leading-[17px] text-slate-500">
                                        {directions[directionIndex].shortLabel}
                                    </span>
                                    {hourlyCounts.map((count, hour) => (
                                        <span
                                            aria-label={`${directions[directionIndex].label}, ${hour}:00, ${count} arrivals`}
                                            className={`block rounded-[3px] bg-blue-600 ${getBarOpacity(count, maxCount)}`}
                                            key={hour}
                                            title={`${directions[directionIndex].label} · ${hour}:00 · ${count} arrivals`}
                                        />
                                    ))}
                                </div>
                            ))}
                            <div
                                aria-hidden="true"
                                className="mt-2 grid grid-cols-6 text-[9px] text-slate-400"
                            >
                                
                            </div>
                        </div>
                    </section>

                    <section aria-label="Crossing activity logs" className="py-5">
                        <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-bold">Recent logs</h3>
                            <span className="text-[11px] text-slate-400">
                                {crossingActivity.length} {crossingActivity.length === 1 ? "entry" : "entries"}
                            </span>
                        </div>
                        {crossingActivity.length ? (
                            <ul className="mt-3 list-none p-0">
                                {crossingActivity.map((entry, index) => (
                                    <li
                                        className="flex gap-3 border-t border-slate-100 py-3"
                                        key={`${entry.date}-${entry.time}-${entry.train}-${index}`}
                                    >
                                        <span aria-hidden="true" className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-500" />
                                        <div>
                                            <p className="m-0 text-[13px] leading-relaxed">
                                                Train {entry.train} · {entry.direction} at {entry.location}
                                            </p>
                                            <time className="mt-1 block text-[11px] text-slate-400">
                                                {entry.date} · {entry.time}
                                            </time>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="mt-3 text-[13px] text-slate-400">No recorded activity at this crossing.</p>
                        )}
                    </section>
                </div>
            </section>
        </div>
    );
}
