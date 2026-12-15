export const balancePattern = /^[0-6]x[1-5]$/;
export function factors(value: string | null) {
	const [mass, arm] = (value ?? '0x1').split('x').map(Number);
	return { mass, arm };
}
export function moment(value: string) {
	const { mass, arm } = factors(value);
	return mass * arm;
}
export function tipping(left: string | null, right: string | null) {
	if (!left || !right) return null;
	return Math.sign(moment(right) - moment(left));
}
