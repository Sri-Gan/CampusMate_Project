import test from 'node:test';
import assert from 'node:assert/strict';
import { extractiveSummary, findRelevantNotes, normalizeTags, offlineAnswer, offlineConversationalAnswer, tokenize } from '../src/utils/textTools.js';

const notes = [
  { _id: '1', title: 'Nyquist Sampling Theorem', subject: 'DSP', tags: ['sampling'], content: 'The sampling frequency must be greater than twice the maximum signal frequency. If the sampling frequency is too low, aliasing occurs. An anti-aliasing filter limits the signal bandwidth.', updatedAt: new Date('2026-01-01') },
  { _id: '2', title: 'OSI Network Model', subject: 'Networks', tags: ['layers'], content: 'The OSI model contains seven layers. The network layer handles routing. The transport layer provides end-to-end delivery.', updatedAt: new Date('2026-01-02') }
];

test('tokenize removes common stop words and normalizes case', () => {
  assert.deepEqual(tokenize('The NYQUIST theorem is useful!'), ['nyquist', 'theorem', 'useful']);
});

test('extractiveSummary returns useful source sentences', () => {
  const result = extractiveSummary(notes[0].content, 2);
  assert.match(result, /sampling frequency/i);
  assert.ok(result.length > 30);
});

test('findRelevantNotes ranks a matching subject note', () => {
  const result = findRelevantNotes(notes, 'explain sampling frequency and aliasing', 2);
  assert.equal(result[0]._id, '1');
});

test('offlineAnswer cites matching saved-note information', () => {
  const result = offlineAnswer('What causes aliasing?', notes);
  assert.match(result, /aliasing occurs/i);
  assert.match(result, /offline mode/i);
});

test('offlineAnswer is honest when no note matches', () => {
  const result = offlineAnswer('What is compiler optimization?', notes);
  assert.match(result, /could not find/i);
});

test('normalizeTags trims, lowercases, deduplicates and caps tags', () => {
  assert.deepEqual(normalizeTags(' DSP, dsp, Signals,  ,Nyquist, a,b,c,d,e,f,g,h,i '), ['dsp', 'signals', 'nyquist', 'a', 'b', 'c', 'd', 'e']);
});

test('offlineAnswer gives cautious general admission guidance without inventing college policies', () => {
  const result = offlineAnswer('What documents are generally needed for college admission?', []);
  assert.match(result, /mark sheets/i);
  assert.match(result, /vary by institution/i);
  assert.match(result, /cannot verify/i);
});

test('offlineAnswer handles a matching but very short note without returning an empty answer', () => {
  const shortNotes = [{ title: 'Tiny topic', subject: 'General', tags: [], content: 'Tiny topic', updatedAt: new Date() }];
  const result = offlineAnswer('Explain tiny topic', shortNotes);
  assert.match(result, /too short/i);
  assert.match(result, /Tiny topic/);
});


test('offline assistant answers its name without requiring a matching note', () => {
  assert.match(offlineConversationalAnswer('what is ur name?'), /I’m CampusMate/i);
  assert.match(offlineAnswer('what is ur name?', []), /I’m CampusMate/i);
});

test('offline assistant summarises the important points across saved notes', () => {
  const result = offlineAnswer('Explain the most important points in my notes', notes);
  assert.match(result, /Nyquist Sampling Theorem/);
  assert.match(result, /OSI Network Model/);
  assert.match(result, /offline, extractive overview/i);
});

test('offline assistant asks the student to add notes when an overview is requested but none exist', () => {
  const result = offlineAnswer('Explain the important points in my notes', []);
  assert.match(result, /could not find any saved notes/i);
});
