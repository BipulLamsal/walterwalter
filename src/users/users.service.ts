import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectDisk, serveFile, StorageDisk } from "@nestjs/storage";
import sharp from "sharp";

const SAFE_FILE_NAME = /^[A-Za-z0-9_-]{1,50}$/;

@Injectable()
export class UserService {
  private nameList = new Map<string, number>();

  constructor(@InjectDisk('avatars') private readonly avatars: StorageDisk) {}

  addName(name: string): number {
    const count = (this.nameList.get(name) ?? 0) + 1;
    this.nameList.set(name, count);
    return count;
  }

  getCount(name: string): number | undefined {
    return this.nameList.get(name);
  }

  getAll(): { name: string; count: number }[] {
    return [...this.nameList].map(([name, count]) => ({ name, count }));
  }

  async saveAvatar(name: string, image: Buffer): Promise<void> {
    const key = this.avatarKey(name);

    // The user must be in the name list
    if (!this.nameList.has(name)) {
      throw new NotFoundException(`User "${name}" not found`);
    }

    // Shrink to 256x256 (sharp fails if the file isn't an image)
    let small: Buffer;
    try {
      small = await sharp(image).rotate().resize(256, 256).webp().toBuffer();
    } catch {
      throw new BadRequestException('That file is not an image');
    }

    // Save as "<name>.webp" (a new upload replaces the old one)
    await this.avatars.put(key, small);
  }

  // Streams "<name>.webp" back as the response (404 if there is none).
  // It doesn't check the name list: that is lost on restart, but the images stay.
  serveAvatar(name: string, req: unknown, res: unknown) {
    return serveFile(this.avatars, this.avatarKey(name), {
      req,
      res,
      disposition: 'inline', // show it in the browser instead of downloading it
      cacheControl: 'no-cache', // browsers keep it but re-check, so a new upload shows up
    });
  }

  // The name becomes the file name, so allow only safe characters.
  // This blocks names like "../../app" that would reach outside the avatars folder.
  private avatarKey(name: string): string {
    if (!SAFE_FILE_NAME.test(name)) {
      throw new BadRequestException('Names with avatars may only use letters, numbers, "-" and "_"');
    }
    return `${name}.webp`;
  }
}
