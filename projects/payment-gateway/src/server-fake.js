'use strict';

// Cross-platform way to start the app in fake-gateway mode (works on Windows too).
process.env.FAKE_GATEWAY = '1';
require('./server');
