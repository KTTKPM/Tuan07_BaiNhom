const test = require('node:test');
const assert = require('node:assert/strict');

const repositoryPath = require.resolve('../repository/booking.repository');
const publisherPath = require.resolve('../event/booking.publisher');
const servicePath = require.resolve('../service/booking.service');

let calls = [];
require.cache[repositoryPath] = {
    id: repositoryPath,
    filename: repositoryPath,
    loaded: true,
    exports: {
        updateStatus: async (...args) => {
            calls.push(args);
            return { id: args[0], status: args[1] };
        }
    }
};

delete require.cache[servicePath];
require.cache[publisherPath] = {
    id: publisherPath,
    filename: publisherPath,
    loaded: true,
    exports: {
        publishBookingCreated: () => {}
    }
};
const bookingService = require('../service/booking.service');

test('markBookingCompleted updates status', async () => {
    calls = [];
    await bookingService.markBookingCompleted(123);
    assert.deepEqual(calls[0], [123, 'COMPLETED']);
});

test('markBookingFailed updates status', async () => {
    calls = [];
    await bookingService.markBookingFailed(123, 'CARD_DECLINED');
    assert.deepEqual(calls[0], [123, 'FAILED', 'CARD_DECLINED']);
});
