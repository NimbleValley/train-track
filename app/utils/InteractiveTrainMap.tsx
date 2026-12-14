import { useRef, useEffect, useState } from 'react';
import type { MouseEvent, PointerEvent } from 'react';

const clampPan = (
    pan: { x: number; y: number },
    zoom: number,
    width: number,
    height: number,
) => {
    const maxX = (width * (zoom - 1)) / 2;
    const maxY = (height * (zoom - 1)) / 2;

    return {
        x: Math.max(-maxX, Math.min(maxX, pan.x)),
        y: Math.max(-maxY, Math.min(maxY, pan.y)),
    };
};

export default function InteractiveTrainMap({
    svgMarkup,
    crossings,
    onSelectCrossing,
}: {
    svgMarkup: string;
    crossings: CrossingType[];
    onSelectCrossing: (crossing: CrossingType) => void;
}) {
    const containerRef = useRef<HTMLDivElement>(null);
    const viewportRef = useRef<HTMLDivElement>(null);
    const panStartRef = useRef<{
        pointerId: number;
        x: number;
        y: number;
        pan: { x: number; y: number };
    } | null>(null);

    const crossingCoordinatesRef = useRef<{ x: number; y: number; crossing: CrossingType }[]>([]);

    const [hoveringCrossing, setHoveringCrossing] = useState<CrossingType | null>(null);
    const [mousePosition, setMousePosition] = useState<{ x: number; y: number } | null>(null);
    const [zoom, setZoom] = useState(1);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const [isPanning, setIsPanning] = useState(false);

    const getCrossingAtPointer = (clientX: number, clientY: number) => {
        const svgElement = containerRef.current?.querySelector("svg");
        const screenMatrix = svgElement?.getScreenCTM();
        if (!svgElement || !screenMatrix) return null;

        const pointer = svgElement.createSVGPoint();
        pointer.x = clientX;
        pointer.y = clientY;
        const svgPointer = pointer.matrixTransform(screenMatrix.inverse());

        return crossingCoordinatesRef.current.find(({ x, y }) =>
            Math.hypot(svgPointer.x - x, svgPointer.y - y) < 6,
        )?.crossing ?? null;
    };

    const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
        const panStart = panStartRef.current;
        if (panStart?.pointerId === e.pointerId) {
            const viewport = viewportRef.current;
            if (!viewport) return;

            setPan(clampPan({
                x: panStart.pan.x + e.clientX - panStart.x,
                y: panStart.pan.y + e.clientY - panStart.y,
            }, zoom, viewport.clientWidth, viewport.clientHeight));
            return;
        }

        setMousePosition({
            x: e.clientX + 12,
            y: e.clientY + 12,
        });

        setHoveringCrossing(getCrossingAtPointer(e.clientX, e.clientY));
    };

    const handleClick = (e: MouseEvent<HTMLDivElement>) => {
        if (e.target instanceof Element && e.target.closest("button")) return;
        const crossing = getCrossingAtPointer(e.clientX, e.clientY);
        if (crossing) onSelectCrossing(crossing);
    };

    const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
        if (zoom <= 1 || (e.target instanceof Element && e.target.closest("button"))) return;

        panStartRef.current = {
            pointerId: e.pointerId,
            x: e.clientX,
            y: e.clientY,
            pan,
        };
        e.currentTarget.setPointerCapture(e.pointerId);
        setIsPanning(true);
        setHoveringCrossing(null);
        setMousePosition(null);
    };

    const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
        if (panStartRef.current?.pointerId !== e.pointerId) return;

        panStartRef.current = null;
        setIsPanning(false);
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
        }
    };

    useEffect(() => {
        const viewport = viewportRef.current;
        if (!viewport) return;

        setPan((currentPan) =>
            clampPan(currentPan, zoom, viewport.clientWidth, viewport.clientHeight),
        );
    }, [zoom]);

    useEffect(() => {
        crossingCoordinatesRef.current = [];

        const svgElement = containerRef.current?.querySelector("svg");
        console.log(svgElement);
        const path = svgElement?.querySelector<SVGPathElement>("path");
        console.log(path);

        if (!svgElement || !path) return;

        const overlay = svgElement.ownerDocument.createElementNS(
            "http://www.w3.org/2000/svg",
            "g",
        );

        const totalLength = path.getTotalLength();
        console.log("Total length of path:", totalLength);
        const crossingCoordinates: { x: number; y: number; crossing: CrossingType }[] = [];

        crossings.forEach((crossing) => {
            const percent = crossing["track-percent"]; // Expected to be between 0 and 1
            const point = path.getPointAtLength(totalLength * percent);

            const circle = svgElement.ownerDocument.createElementNS(
                "http://www.w3.org/2000/svg",
                "circle",
            );

            crossingCoordinates.push({ x: point.x, y: point.y, crossing });

            circle.setAttribute("cx", String(point.x));
            circle.setAttribute("cy", String(point.y));
            circle.setAttribute("r", "2.0");
            circle.setAttribute("fill", "#eb3c25");
            overlay.appendChild(circle);
        });

        crossingCoordinatesRef.current = crossingCoordinates;
        svgElement.appendChild(overlay);
        return () => overlay.remove();
    }, [crossings, svgMarkup]);

    return (
        <div
            className={`relative h-full w-full touch-none select-none overflow-hidden ${hoveringCrossing != null ? 'cursor-pointer' : ''} ${zoom > 1 ? (isPanning ? "cursor-grabbing" : "cursor-grab") : ""}`}
            onClick={handleClick}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onPointerLeave={() => {
                if (panStartRef.current) return;
                setHoveringCrossing(null);
                setMousePosition(null);
            }}
            ref={viewportRef}
        >
            <div className="absolute right-3 top-3 z-10 flex flex-col gap-2">
                <button
                    type="button"
                    aria-label="Zoom in"
                    onClick={() => setZoom((currentZoom) => Math.min(currentZoom + 0.5, 4))}
                    disabled={zoom >= 4}
                    className="cursor-pointer rounded bg-white px-3 py-2 text-lg font-bold text-gray-900 shadow hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    +
                </button>
                <button
                    type="button"
                    aria-label="Zoom out"
                    onClick={() => setZoom((currentZoom) => Math.max(currentZoom - 0.5, 1))}
                    disabled={zoom <= 1}
                    className="cursor-pointer rounded bg-white px-3 py-2 text-lg font-bold text-gray-900 shadow hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    −
                </button>
                <button
                    type="button"
                    aria-label="Zoom to fit"
                    onClick={() => setZoom(1)}
                    className="cursor-pointer rounded bg-white px-3 py-2 text-lg font-bold text-gray-900 shadow hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    ⌂
                </button>
            </div>
            <div
                className="h-full w-full [&>svg]:block [&>svg]:h-full [&>svg]:w-full"
                ref={containerRef}
                style={{
                    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                    transformOrigin: "center",
                    transition: isPanning ? "none" : "transform 200ms ease-out",
                }}
                dangerouslySetInnerHTML={{ __html: svgMarkup }}
            />
            {hoveringCrossing != null && mousePosition != null && (
                <div
                    className="pointer-events-none fixed z-10 rounded bg-white px-2 py-1 text-sm text-gray-900 shadow"
                    style={{ left: mousePosition.x, top: mousePosition.y }}
                >
                    {hoveringCrossing.name}
                </div>
            )}
        </div>
    );
}