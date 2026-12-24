import { sanitizeReturnTo } from './return-to';

describe('sanitizeReturnTo', () => {
    it.each([
        ['/', '/'],
        ['/posts/1?x=1#a', '/posts/1?x=1#a'],
        ['//evil.com', '/'],
        ['/\\evil.com', '/'],
        ['/\t/evil.com', '/'],
        ['https://evil.com', '/'],
        ['relative', '/'],
        [undefined, '/'],
        [['a'], '/'],
    ])('%j -> %s', (input, expected) => {
        expect(sanitizeReturnTo(input)).toBe(expected);
    });
});
