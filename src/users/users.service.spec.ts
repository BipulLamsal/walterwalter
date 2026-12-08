import { UserService } from './users.service.js';

describe('UserService', () => {
  let service: UserService;

  beforeEach(() => {
    // A fresh service per test, so counts never leak between tests.
    service = new UserService();
  });

  describe('addName', () => {
    it('returns 1 the first time a name is added', () => {
      expect(service.addName('Ram')).toBe(1);
    });

    it('counts up each time the same name is added', () => {
      service.addName('Ram');
      service.addName('Ram');

      expect(service.addName('Ram')).toBe(3);
    });

    it('counts different names separately', () => {
      service.addName('Ram');
      service.addName('Ram');
      service.addName('Sita');

      expect(service.getCount('Ram')).toBe(2);
      expect(service.getCount('Sita')).toBe(1);
    });

    it('treats names as case-sensitive', () => {
      service.addName('Ram');
      service.addName('ram');

      expect(service.getCount('Ram')).toBe(1);
      expect(service.getCount('ram')).toBe(1);
    });

    // Plain objects inherit keys like "constructor" and "toString",
    // so names that match them must still start counting from 1.
    it.each(['constructor', 'toString', 'hasOwnProperty'])(
      'counts a name that matches a built-in object key (%s)',
      (name) => {
        expect(service.addName(name)).toBe(1);
        expect(service.getCount(name)).toBe(1);
      },
    );
  });

  describe('getCount', () => {
    it('returns undefined for a name that was never added', () => {
      expect(service.getCount('Hari')).toBeUndefined();
    });

    it('returns undefined for a built-in object key that was never added', () => {
      expect(service.getCount('toString')).toBeUndefined();
    });
  });

  describe('getAll', () => {
    it('returns an empty list when no names were added', () => {
      expect(service.getAll()).toEqual([]);
    });

    it('returns every name with its count, in the order first added', () => {
      service.addName('Ram');
      service.addName('Sita');
      service.addName('Ram');

      expect(service.getAll()).toEqual([
        { name: 'Ram', count: 2 },
        { name: 'Sita', count: 1 },
      ]);
    });
  });
});
