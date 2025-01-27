import { Injectable } from '@nestjs/common';
import { DbService } from './db/db.service';

@Injectable()
export class AppService {
  constructor(private dbService: DbService) {}
  getHello(): string {
    return 'Hello World!';
  }

  getCategories() {
    return this.dbService.category.findMany();
  }
}
