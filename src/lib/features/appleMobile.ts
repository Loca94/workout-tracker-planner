// iPadOS asks for desktop sites by default and reports itself as a Mac; only its touch screen gives it away.
export function isAppleMobile(userAgent: string, maxTouchPoints: number): boolean {
	if (/iPhone|iPad|iPod/.test(userAgent)) return true;
	return userAgent.includes('Macintosh') && maxTouchPoints > 1;
}
