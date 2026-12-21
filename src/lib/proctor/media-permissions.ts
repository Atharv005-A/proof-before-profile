import type { ProctorCheck } from '../proctoring';

export function mediaPermissionError(error: unknown, check: ProctorCheck): string {
 const name = typeof error === 'object' && error !== null && 'name' in error && typeof error.name === 'string' ? error.name : '';
 const device = check === 'microphone' ? 'microphone' : check === 'screen' ? 'screen sharing' : 'camera';
 if (name === 'NotAllowedError' || name === 'SecurityError') return `${device} permission was not granted. Allow it in your browser's site permissions and try again. If you are inside the editor preview, open the preview in its own browser tab. For screen sharing, choose Entire Screen and press Share.`;
 if (name === 'NotFoundError' || name === 'DevicesNotFoundError') return `No ${device} was found. Connect a device and try again.`;
 if (name === 'NotReadableError' || name === 'TrackStartError') return `Your ${device} could not be opened. Close other apps using it, check your computer's privacy settings, and try again.`;
 if (name === 'OverconstrainedError') return `Your ${device} does not support the requested settings. Try another device.`;
 if (name === 'InvalidStateError') return 'Keep this browser tab focused, then click Enable again.';
 return `Could not enable ${device}. Check browser and computer permissions, then try again.`;
}

export function screenSurfaceAllowed(surface: string | undefined) {
 return surface === 'monitor';
}