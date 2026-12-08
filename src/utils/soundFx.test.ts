import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getLevelMusicTrack,
  playQuizCorrectFx,
  playQuizWrongFx,
  TRACKS,
  type MusicTrackId,
} from './soundFx';

test('all 9 polyphonic background music tracks exist with 16-step sequences', () => {
  const expectedTracks: Exclude<MusicTrackId, 'none'>[] = [
    'home',
    'materi',
    'quiz',
    'game-menu',
    'game-level-1',
    'game-level-2',
    'game-level-3',
    'game-level-4',
    'game-level-5',
  ];

  for (const id of expectedTracks) {
    const track = TRACKS[id];
    assert.ok(track, `Track ${id} must be defined`);
    assert.equal(track.leadNotes.length, 16);
    assert.equal(track.bassNotes.length, 16);
    assert.equal(track.beats.length, 16);
    assert.equal(track.padChords.length, 4);
    assert.ok(track.leadGain >= 0.1, `Track ${id} leadGain should be clearly audible`);
  }
});

test('getLevelMusicTrack maps and clamps levels 1..5', () => {
  assert.equal(getLevelMusicTrack(0), 'game-level-1');
  assert.equal(getLevelMusicTrack(1), 'game-level-1');
  assert.equal(getLevelMusicTrack(3), 'game-level-3');
  assert.equal(getLevelMusicTrack(5), 'game-level-5');
  assert.equal(getLevelMusicTrack(99), 'game-level-5');
});

test('quiz correct and wrong audio effects handle disabled and SSR states safely', () => {
  assert.doesNotThrow(() => playQuizCorrectFx(false));
  assert.doesNotThrow(() => playQuizCorrectFx(true));
  assert.doesNotThrow(() => playQuizWrongFx(false));
  assert.doesNotThrow(() => playQuizWrongFx(true));
});
