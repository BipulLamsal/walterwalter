import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectDisk, StorageDisk } from "@nestjs/storage";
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
    // The name becomes the file name, so allow only safe characters.
    // This blocks names like "../../app" that would write outside the avatars folder.
    if (!SAFE_FILE_NAME.test(name)) {
      throw new BadRequestException('Names with avatars may only use letters, numbers, "-" and "_"');
    }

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
    await this.avatars.put(`${name}.webp`, small);
  }
}
