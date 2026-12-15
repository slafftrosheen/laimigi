import type { TrialOptions } from '#lib/types';
export const spinPattern = /^s[0-7]{1,16}$/;
export function wheels(options: TrialOptions) {
	return { size: options.spins ?? 8, suns: [options.sunsA ?? 2, options.sunsB ?? 6] };
}
export function spinSummary(value: unknown, sunCount: number) {
	const sectors =
		typeof value === 'string' && spinPattern.test(value) ? Array.from(value.slice(1), Number) : [];
	const hits = sectors.filter((n) => n < sunCount).length;
	return { sectors, hits, count: sectors.length };
}
// Each of the eight equal slices corresponds to exactly 32 byte values.
export function spin(value: string | null, size: number, all: boolean) {
	const history = value ?? 's';
	const remaining = size + 1 - history.length;
	if (remaining <= 0) return history;
	const bytes = crypto.getRandomValues(new Uint8Array(all ? remaining : 1));
	return history + Array.from(bytes, (b) => b % 8).join('');
}
