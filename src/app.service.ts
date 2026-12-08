import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
    counter: number;

    constructor() {
        this.counter = 0;
    }

    increaseCounter() {
        this.counter += 1;
    }
    getCounter(): number {
        return this.counter;
    }
    
    getHello(): string {
        return 'Hello World!';
    }
}
