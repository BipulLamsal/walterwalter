import { INestApplication } from '@nestjs/common';
import { InMemoryDisk, StorageModule } from '@nestjs/storage';
import { Test } from '@nestjs/testing';
import sharp from 'sharp';
import request from 'supertest';
import { UsersModule } from './users.module.js';

// Runs the real HTTP routes, with the avatars kept in memory instead of S3.
describe('GET /users/:name/avatar', () => {
  let app: INestApplication;
  let avatars: InMemoryDisk;

  beforeEach(async () => {
    avatars = new InMemoryDisk();
    const module = await Test.createTestingModule({
      imports: [StorageModule.forRoot({ disks: { avatars } }), UsersModule],
    }).compile();

    app = module.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('shows the uploaded avatar as a webp image', async () => {
    const photo = await sharp({ create: { width: 800, height: 600, channels: 3, background: 'red' } })
      .jpeg()
      .toBuffer();
    await request(app.getHttpServer()).post('/users/create').send({ name: 'Ram' }).expect(201);
    await request(app.getHttpServer()).post('/users/Ram/avatar').attach('avatar', photo, 'photo.jpg').expect(201);

    const res = await request(app.getHttpServer()).get('/users/Ram/avatar').expect(200);

    expect(res.headers['content-type']).toBe('image/webp');
    expect(res.headers['content-disposition']).toMatch(/^inline/);
    expect(await sharp(res.body).metadata()).toMatchObject({ format: 'webp', width: 256, height: 256 });
  });

  it('returns 404 when the user has no avatar', async () => {
    await request(app.getHttpServer()).get('/users/Hari/avatar').expect(404);
  });

  it('returns 400 for a name that is unsafe as a file name', async () => {
    await request(app.getHttpServer()).get('/users/a..b/avatar').expect(400);
  });
});
