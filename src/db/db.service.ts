import { PrismaClient } from '@prisma/client';
import type { OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Injectable } from '@nestjs/common';

function extendClient(base: PrismaClient) {
  // Add as many as you'd like - no ugly types required!
  return base;
  //.$extends(existsExtension)
  // .$extends(findManyAndCountExtension);
}

class UntypedExtendedClient extends PrismaClient {
  constructor(options?: ConstructorParameters<typeof PrismaClient>[0]) {
    super(options);

    return extendClient(this) as this;
  }
}

const ExtendedPrismaClient = UntypedExtendedClient as unknown as new (
  options?: ConstructorParameters<typeof PrismaClient>[0],
) => ReturnType<typeof extendClient>;

@Injectable()
export class DbService
  extends ExtendedPrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  // constructor() {
  // 	super({
  // 		log: ["query"],
  // 	});
  // }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
