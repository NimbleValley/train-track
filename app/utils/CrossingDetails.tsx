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

const trains = [
    { id: "53", label: "LBU53" },
    { id: "COAL", label: "Coal" },
];

const card = "rounded-xl border border-gray-200 bg-white p-4";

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
    // Round first so 7:59.6 becomes 8:00, not 7:60
    const total = Math.round(minutes) % 1440;
    const hour = Math.floor(total / 60);
    const minute = total % 60;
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

    useEffect(() => {
        if (!crossing) return;
        const handleKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [crossing, onClose]);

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
            className="fixed inset-0 z-[1000] flex justify-end bg-black/30 backdrop-blur-sm"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
            role="presentation"
        >
            <section
                aria-labelledby="crossing-details-title"
                aria-modal="true"
                className="h-full max-h-dvh w-[calc(100vw-1.5rem)] max-w-[440px] overflow-y-auto bg-yellow-50 text-black shadow-2xl sm:w-[440px]"
                role="dialog"
            >
                <header className="flex items-start justify-between gap-4 px-6 pb-2 pt-7">
                    <div>
                        <h2 id="crossing-details-title" className="text-3xl font-bold leading-tight tracking-tight">
                            {crossing.name}
                        </h2>
                        <p className="mt-1 font-light text-gray-600">
                            {crossing.city}, milepost {crossing.milepost}
                        </p>
                    </div>
                    <button
                        aria-label="Close crossing details"
                        className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-gray-200 bg-white text-2xl leading-none transition hover:border-gray-400 hover:shadow-md"
                        onClick={onClose}
                        type="button"
                    >
                        ×
                    </button>
                </header>

                <div className="space-y-4 px-6 pb-7 pt-4">
                    {trains.map((train) => (
                        <section key={train.id} aria-label={`${train.label} average arrival times`} className={card}>
                            <h3 className="font-bold">{train.label} average arrival</h3>
                            <div className="mt-3 grid grid-cols-2 divide-x divide-gray-200">
                                {directions.map(({ code, label }) => {
                                    const matches = arrivals.filter(
                                        (entry) =>
                                            entry.direction?.toUpperCase() === code &&
                                            String(entry.train).toUpperCase() === train.id,
                                    );
                                    return (
                                        <div key={code} className="flex flex-col gap-1 pl-4 first:pl-0">
                                            <span className="text-sm font-light text-gray-600">{label}</span>
                                            <strong className="text-2xl font-bold tracking-tight">
                                                {formatTime(averageTime(matches))}
                                            </strong>
                                            <span className="text-xs text-gray-500">
                                                {matches.length} recorded {matches.length === 1 ? "train" : "trains"}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    ))}

                    <section aria-label="Train arrivals by hour" className={card}>
                        <h3 className="font-bold">Activity by hour</h3>
                        <div className="ml-5 mt-3">
                            {counts.map((hourlyCounts, directionIndex) => (
                                <div
                                    key={directions[directionIndex].code}
                                    className="relative mb-2 grid h-[17px] grid-cols-[repeat(24,minmax(0,1fr))] gap-[3px]"
                                >
                                    <span className="absolute -left-5 top-0 text-xs font-bold leading-[17px]">
                                        {directions[directionIndex].shortLabel}
                                    </span>
                                    {hourlyCounts.map((count, hour) => (
                                        <span
                                            aria-label={`${directions[directionIndex].label}, ${hour}:00, ${count} arrivals`}
                                            className={`block rounded-[3px] bg-black ${getBarOpacity(count, maxCount)}`}
                                            key={hour}
                                            title={`${directions[directionIndex].label}, ${hour}:00, ${count} arrivals`}
                                        />
                                    ))}
                                </div>
                            ))}
                            <div aria-hidden="true" className="grid grid-cols-4 text-[10px] text-gray-500">
                                <span>12 AM</span>
                                <span>6 AM</span>
                                <span>12 PM</span>
                                <span>6 PM</span>
                            </div>
                        </div>
                    </section>

                    <section aria-label="Crossing activity logs" className={card}>
                        <div className="flex items-center justify-between gap-2">
                            <h3 className="font-bold">Recent logs</h3>
                            <span className="text-xs text-gray-500">
                                {crossingActivity.length} {crossingActivity.length === 1 ? "entry" : "entries"}
                            </span>
                        </div>
                        {crossingActivity.length ? (
                            <ul className="mt-3 list-none divide-y divide-gray-200 p-0">
                                {crossingActivity.map((entry, index) => (
                                    <li className="py-3 last:pb-0" key={`${entry.date}-${entry.time}-${entry.train}-${index}`}>
                                        <p className="text-sm font-semibold">
                                            Train {entry.train}, {entry.direction ?? "direction unknown"}
                                        </p>
                                        <time className="mt-1 block text-xs font-light text-gray-600">
                                            {entry.date} at {entry.time}
                                        </time>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="mt-3 text-sm font-light text-gray-600">No recorded activity at this crossing.</p>
                        )}
                    </section>
                </div>
            </section>
        </div>
    );
}