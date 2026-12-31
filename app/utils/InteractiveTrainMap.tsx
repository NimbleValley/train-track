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

const controlButton =
    "flex h-10 w-10 cursor-pointer items-center justify-center text-xl text-black transition hover:bg-yellow-50 focus-visible:bg-amber-100 disabled:cursor-not-allowed disabled:text-gray-300 disabled:hover:bg-white";

const DOT = { r: "2.2", fill: "#000000" };
const ACTIVE_DOT = { r: "3.5", fill: "#fbbf24" };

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

    const crossingCoordinatesRef = useRef<{ x: number; y: number; crossing: CrossingType; circle: SVGCircleElement }[]>([]);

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
        const path = svgElement?.querySelector<SVGPathElement>("path");

        if (!svgElement || !path) return;

        const overlay = svgElement.ownerDocument.createElementNS(
            "http://www.w3.org/2000/svg",
            "g",
        );

        const totalLength = path.getTotalLength();

        crossingCoordinatesRef.current = crossings.map((crossing) => {
            const percent = crossing["track-percent"]; // Expected to be between 0 and 1
            const point = path.getPointAtLength(totalLength * percent);

            const circle = svgElement.ownerDocument.createElementNS(
                "http://www.w3.org/2000/svg",
                "circle",
            );

            circle.setAttribute("cx", String(point.x));
            circle.setAttribute("cy", String(point.y));
            circle.setAttribute("r", DOT.r);
            circle.setAttribute("fill", DOT.fill);
            circle.setAttribute("stroke", "#ffffff");
            circle.setAttribute("stroke-width", "0.8");
            overlay.appendChild(circle);

            return { x: point.x, y: point.y, crossing, circle };
        });

        svgElement.appendChild(overlay);
        return () => overlay.remove();
    }, [crossings, svgMarkup]);

    // Highlight the hovered crossing in the same amber as the photo tape
    useEffect(() => {
        crossingCoordinatesRef.current.forEach(({ crossing, circle }) => {
            const style = crossing === hoveringCrossing ? ACTIVE_DOT : DOT;
            circle.setAttribute("r", style.r);
            circle.setAttribute("fill", style.fill);
        });
    }, [hoveringCrossing, crossings, svgMarkup]);

    return (
        <div
            className={`relative h-full w-full touch-none select-none overflow-hidden ${zoom > 1 ? (isPanning ? "cursor-grabbing" : "cursor-grab") : ""} ${hoveringCrossing != null ? '!cursor-pointer' : ''}`}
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
            <div className="absolute right-3 top-3 z-10 flex flex-col divide-y divide-gray-200 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-md">
                <button
                    type="button"
                    aria-label="Zoom in"
                    onClick={() => setZoom((currentZoom) => Math.min(currentZoom + 0.5, 4))}
                    disabled={zoom >= 4}
                    className={controlButton}
                >
                    +
                </button>
                <button
                    type="button"
                    aria-label="Zoom out"
                    onClick={() => setZoom((currentZoom) => Math.max(currentZoom - 0.5, 1))}
                    disabled={zoom <= 1}
                    className={controlButton}
                >
                    −
                </button>
                <button
                    type="button"
                    aria-label="Zoom to fit"
                    onClick={() => setZoom(1)}
                    className={controlButton}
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
                    className="pointer-events-none fixed z-50 rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-sm font-semibold text-black shadow-md"
                    style={{ left: mousePosition.x, top: mousePosition.y }}
                >
                    {hoveringCrossing.name}
                </div>
            )}
        </div>
    );
}