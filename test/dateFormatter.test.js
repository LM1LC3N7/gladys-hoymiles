// -----------------------------------------------------------------------------
// Date formatters are created once and reused: a new Intl.DateTimeFormat at
// every call keeps native memory, freed too late for a small container.
// -----------------------------------------------------------------------------

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { solarWidget } from '../src/widget.js';
import { livedataOf, readingOf } from '../src/opendtu/model.js';
import { fixture } from './helpers/fakeOpenDtu.js';

const [inverter] = livedataOf(fixture('livedata.json')).inverters;

const START = Date.parse('2026-10-14T12:05:00.000Z');
const HOUR = 3_600_000;

/** How many formatters `run` creates over 200 calls, one hour apart. */
function created(run) {
  const Original = Intl.DateTimeFormat;
  let count = 0;
  Intl.DateTimeFormat = class extends Original {
    constructor(...args) {
      super(...args);
      count += 1;
    }
  };
  try {
    for (let i = 0; i < 200; i += 1) run(START + i * HOUR);
  } finally {
    Intl.DateTimeFormat = Original;
  }
  return count;
}

test('the reading time of the widget', () => {
  const count = created((at) =>
    solarWidget({
      entries: [
        { deviceId: 'ext:hoymiles:inverter:1', name: 'Balcony', reading: readingOf(inverter, at) },
      ],
      language: 'fr',
    }),
  );
  assert.ok(count <= 1, `${count} formatters created`);
});
