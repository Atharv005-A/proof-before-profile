import { describe, expect, it } from 'vitest';
import { mediaPermissionError, screenSurfaceAllowed } from '../lib/proctor/media-permissions';

describe('media permission recovery', () => {
 it('explains denied permission and embedded preview recovery', () => {
  expect(mediaPermissionError(new DOMException('', 'NotAllowedError'), 'camera')).toContain('own browser tab');
 });
 it('explains a missing microphone', () => {
  expect(mediaPermissionError(new DOMException('', 'NotFoundError'), 'microphone')).toContain('No microphone was found');
 });
 it('explains a device in use', () => {
  expect(mediaPermissionError(new DOMException('', 'NotReadableError'), 'camera')).toContain('Close other apps');
 });
 it('only accepts verified whole-screen sharing', () => {
  expect(screenSurfaceAllowed('monitor')).toBe(true);
  expect(screenSurfaceAllowed('window')).toBe(false);
  expect(screenSurfaceAllowed('browser')).toBe(false);
  expect(screenSurfaceAllowed(undefined)).toBe(false);
 });
});