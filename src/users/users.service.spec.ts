import { InMemoryDisk } from '@nestjs/storage';
import sharp from 'sharp';
import { UserService } from './users.service.js';

describe('UserService', () => {
  let service: UserService;
  let avatars: InMemoryDisk;

  beforeEach(() => {
    // A fresh service per test, so counts never leak between tests.
    avatars = new InMemoryDisk();
    service = new UserService(avatars);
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

  describe('saveAvatar', () => {
    const photo = () =>
      sharp({ create: { width: 800, height: 600, channels: 3, background: 'blue' } }).jpeg().toBuffer();

    it('saves a 256x256 image as <name>.webp', async () => {
      service.addName('Ram');
      await service.saveAvatar('Ram', await photo());

      const saved = await sharp(await avatars.getBuffer('Ram.webp')).metadata();
      expect(saved).toMatchObject({ format: 'webp', width: 256, height: 256 });
    });

    it('refuses a name that is not in the list', async () => {
      await expect(service.saveAvatar('Hari', await photo())).rejects.toThrow('User "Hari" not found');
      expect(avatars.keys()).toEqual([]);
    });

    it.each(['../../app', '..', 'a/b', 'a\\b', 'Ram.webp', ''])(
      'refuses a name that is unsafe as a file name (%s)',
      async (name) => {
        service.addName(name);
        await expect(service.saveAvatar(name, await photo())).rejects.toThrow('only use letters');
        expect(avatars.keys()).toEqual([]);
      },
    );

    it('refuses a file that is not an image', async () => {
      service.addName('Ram');
      await expect(service.saveAvatar('Ram', Buffer.from('hello'))).rejects.toThrow('not an image');
    });
  });
});
