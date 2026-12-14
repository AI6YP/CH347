#!/usr/bin/env node
'use strict';

const fs = require('fs');

const browserify = require('browserify');

const runBrowserify = (files, opts) =>
  new Promise((resolve /* , reject */) => {
    opts = opts || {};
    const excludes = opts.excludes || [];
    const b = browserify(files, {
      detectGlobals: true,
      standalone: opts.standalone
    });
    excludes.map(file => {
      b.exclude(file);
    });
    b.bundle((err, buff) => {
      if (err) {
        throw new Error(err);
      }
      resolve(buff.toString());
    });
  });

const build = async () => {
  await fs.promises.mkdir('./app', {recursive: true});
  fs.promises.writeFile('./app/main.js', (await runBrowserify('./lib/main.js')));
  console.log('done'); // eslint-disable-line no-console
};

build();
