import { Injectable } from "@nestjs/common";

@Injectable()
export class UserService {
  private nameList = new Map<string, number>();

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
}
