type Cue = 'arrive' | 'launch' | 'stamp' | 'beacon' | 'bloom' | 'harbour' | 'flash' | 'hop';

const notes: Record<Cue, readonly number[]> = {
	flash: [783.99],
	hop: [392, 523.25],
	arrive: [440, 659.25],
	launch: [392, 493.88, 587.33],
	stamp: [523.25, 659.25, 783.99, 1046.5],
	beacon: [329.63, 392, 493.88, 659.25, 783.99],
	bloom: [349.23, 440, 523.25, 698.46, 880],
	harbour: [293.66, 440, 587.33, 739.99, 587.33]
};

export function createAtlasSound() {
	let context: AudioContext | undefined;
	return {
		async play(cue: Cue) {
			try {
				if (typeof AudioContext === 'undefined') return;
				const audio = (context ??= new AudioContext());
				if (audio.state === 'suspended') await audio.resume();
				if (audio.state !== 'running') return;
				const start = audio.currentTime;
				notes[cue].forEach((frequency, index) => {
					const time = start + index * 0.085;
					const tone = audio.createOscillator();
					const envelope = audio.createGain();
					tone.type = 'sine';
					tone.frequency.value = frequency;
					envelope.gain.setValueAtTime(0.0001, time);
					envelope.gain.exponentialRampToValueAtTime(0.06, time + 0.014);
					envelope.gain.exponentialRampToValueAtTime(0.0001, time + 0.25);
					tone.connect(envelope);
					envelope.connect(audio.destination);
					tone.onended = () => {
						tone.disconnect();
						envelope.disconnect();
					};
					tone.start(time);
					tone.stop(time + 0.26);
				});
			} catch {
				// Browsers can suspend audio when the tab loses its active output device.
			}
		},
		close() {
			if (context && context.state !== 'closed') void context.close().catch(() => {});
			context = undefined;
		}
	};
}
