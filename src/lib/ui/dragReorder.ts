/*
 * `sizes` are the heights of the rows, each with the gap below it, and `from` is the row being
 * dragged `distance` pixels down (negative is up).
 */

/** Where the dragged row lands: it passes a neighbour once it is past that neighbour's middle. */
export function dropIndex(sizes: number[], from: number, distance: number): number {
	const step = distance > 0 ? 1 : -1;
	let to = from;
	let passed = 0;

	for (let index = from + step; index >= 0 && index < sizes.length; index += step) {
		if (Math.abs(distance) <= passed + sizes[index]! / 2) break;
		passed += sizes[index]!;
		to = index;
	}

	return to;
}

/** Keeps the dragged row inside the list. */
export function clampDistance(sizes: number[], from: number, distance: number): number {
	let above = 0;
	let below = 0;

	for (let index = 0; index < sizes.length; index++) {
		if (index < from) above += sizes[index]!;
		if (index > from) below += sizes[index]!;
	}

	return Math.min(Math.max(distance, -above), below);
}

/** How far another row moves out of the way. */
export function rowShift(sizes: number[], from: number, to: number, index: number): number {
	if (index > from && index <= to) return -sizes[from]!;
	if (index < from && index >= to) return sizes[from]!;
	return 0;
}

export function moveItem<Item>(items: Item[], from: number, to: number): void {
	const [item] = items.splice(from, 1);
	items.splice(to, 0, item!);
}
